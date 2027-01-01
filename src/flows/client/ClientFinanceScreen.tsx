import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Chip,
  DangerButton,
  EmptyState,
  LoadingView,
  MetricCard,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { billingApi, taskManagementApi } from '../../services/api/modules';
import { payMilestoneWithRazorpay } from '../../services/payments/razorpayService';
import { showSnackbar, useAppDispatch } from '../../store';
import { Milestone, Quest, WalletTransaction } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatCurrency, formatDate, formatINR, generateIdempotencyKey, getErrorMessage } from '../../utils';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'escrow', label: 'Escrow' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'methods', label: 'Payment Methods' },
  { id: 'tax', label: 'Tax Docs' },
] as const;

interface EscrowRow {
  questId: string;
  questTitle: string;
  milestone: Milestone;
}

export const ClientFinanceScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [tab, setTab] = useState<string>(route?.params?.initialTab || 'overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [escrowRows, setEscrowRows] = useState<EscrowRow[]>([]);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refundTarget, setRefundTarget] = useState<EscrowRow | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [paymentInfo, setPaymentInfo] = useState<{ title: string; details: string } | null>(null);
  const keyMapRef = useRef<Record<string, string>>({});

  const getKey = (tag: string) => {
    if (!keyMapRef.current[tag]) {
      keyMapRef.current[tag] = generateIdempotencyKey(tag);
    }
    return keyMapRef.current[tag];
  };

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const [qRes, txRes] = await Promise.allSettled([
      taskManagementApi.getClientActiveQuests(),
      billingApi.listWalletTransactions({ limit: 25, offset: 0 }),
    ]);
    if (txRes.status === 'fulfilled') {
      setTransactions(txRes.value);
    }
    if (qRes.status === 'fulfilled') {
      const val = qRes.value;
      const root = (val && typeof val === 'object' ? val : {}) as Record<string, unknown>;
      const quests: Quest[] = Array.isArray(val)
        ? (val as Quest[])
        : Array.isArray(root.quests)
        ? (root.quests as Quest[])
        : Array.isArray(root.data)
        ? (root.data as Quest[])
        : [];
      const settled = await Promise.allSettled(
        quests.map(async (q) => {
          const msRes = await taskManagementApi.getClientQuestMilestones(q.id);
          const msRoot = (msRes && typeof msRes === 'object' ? msRes : {}) as Record<string, unknown>;
          const list: Milestone[] = Array.isArray(msRes)
            ? (msRes as Milestone[])
            : Array.isArray(msRoot.milestones)
            ? (msRoot.milestones as Milestone[])
            : Array.isArray(msRoot.data)
            ? (msRoot.data as Milestone[])
            : [];
          return list.map((m) => ({ questId: q.id, questTitle: q.title, milestone: m }));
        }),
      );
      const rows: EscrowRow[] = [];
      settled.forEach((s) => {
        if (s.status === 'fulfilled') {
          rows.push(...s.value);
        }
      });
      setEscrowRows(rows);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // REAL server-verified Razorpay escrow payment (fixes dead code from web Payments.jsx)
  const handleFund = async (row: EscrowRow) => {
    const tag = `fund-${row.milestone.id}`;
    setBusyId(row.milestone.id);
    try {
      const result = await payMilestoneWithRazorpay({
        questId: row.questId,
        milestoneId: row.milestone.id,
        idempotencyKey: getKey(tag),
        description: `${row.questTitle} — ${row.milestone.title}`,
        prefill: {
          name: user?.name || undefined,
          email: user?.email || undefined,
        },
      });
      if (result.status === 'confirmed') {
        delete keyMapRef.current[tag];
        dispatch(showSnackbar({ message: result.message, type: 'success' }));
        load(true);
      } else {
        dispatch(showSnackbar({ message: result.message, type: result.status === 'cancelled' ? 'info' : 'error' }));
      }
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Payment could not be completed.'), type: 'error' }));
    } finally {
      setBusyId(null);
    }
  };

  const handleRelease = async (row: EscrowRow) => {
    const tag = `release-${row.milestone.id}`;
    setBusyId(row.milestone.id);
    try {
      await billingApi.releaseMilestone(row.questId, row.milestone.id, {
        idempotency_key: getKey(tag),
      });
      delete keyMapRef.current[tag];
      dispatch(showSnackbar({ message: 'Milestone funds released!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not release funds.'), type: 'error' }));
    } finally {
      setBusyId(null);
    }
  };

  const handleRefund = async () => {
    if (!refundTarget || refundReason.trim().length < 5) {
      dispatch(showSnackbar({ message: 'Enter a refund reason (min 5 chars).', type: 'warning' }));
      return;
    }
    const tag = `refund-${refundTarget.milestone.id}`;
    setBusyId(refundTarget.milestone.id);
    try {
      await billingApi.requestMilestoneRefund(refundTarget.questId, refundTarget.milestone.id, {
        reason: refundReason.trim(),
        idempotency_key: getKey(tag),
      });
      delete keyMapRef.current[tag];
      setRefundTarget(null);
      setRefundReason('');
      dispatch(showSnackbar({ message: 'Refund request submitted.', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Refund request failed.'), type: 'error' }));
    } finally {
      setBusyId(null);
    }
  };

  const handleInspectPayment = async (row: EscrowRow) => {
    try {
      const [payRes, refRes] = await Promise.allSettled([
        billingApi.getMilestonePayment(row.questId, row.milestone.id),
        billingApi.getMilestoneRefund(row.questId, row.milestone.id),
      ]);
      const lines: string[] = [];
      if (payRes.status === 'fulfilled' && payRes.value) {
        lines.push(`Payment: ${JSON.stringify(payRes.value, null, 2)}`);
      }
      if (refRes.status === 'fulfilled' && refRes.value) {
        lines.push(`Refund: ${JSON.stringify(refRes.value, null, 2)}`);
      }
      setPaymentInfo({
        title: row.milestone.title,
        details: lines.length > 0 ? lines.join('\n\n') : 'No payment/refund records found yet.',
      });
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not fetch payment details.'), type: 'error' }));
    }
  };

  const totalEscrowed = escrowRows
    .filter((r) => Boolean(r.milestone.is_funded || (r.milestone.payment_status || '').toLowerCase() === 'payment_captured'))
    .reduce((sum, r) => sum + Number(r.milestone.amount ?? (r.milestone.amount_minor ? r.milestone.amount_minor / 100 : 0)), 0);
  const totalUnfunded = escrowRows
    .filter((r) => !(r.milestone.is_funded || (r.milestone.payment_status || '').toLowerCase() === 'payment_captured'))
    .reduce((sum, r) => sum + Number(r.milestone.amount ?? (r.milestone.amount_minor ? r.milestone.amount_minor / 100 : 0)), 0);
  const totalReleased = escrowRows
    .filter((r) => ['released', 'settled', 'completed'].includes((r.milestone.status || '').toLowerCase()))
    .reduce((sum, r) => sum + Number(r.milestone.amount ?? (r.milestone.amount_minor ? r.milestone.amount_minor / 100 : 0)), 0);

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader title="Finance & Escrow" onBack={() => navigation.goBack()} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
        {TABS.map((t) => (
          <Chip key={t.id} label={t.label} selected={tab === t.id} onPress={() => setTab(t.id)} />
        ))}
      </ScrollView>

      {loading ? (
        <LoadingView text="Loading finance data..." />
      ) : (
        <View style={styles.body}>
          {tab === 'overview' ? (
            <>
              <View style={styles.btnRow}>
                <MetricCard label="Escrowed" value={formatINR(totalEscrowed)} />
                <MetricCard label="Unfunded" value={formatINR(totalUnfunded)} />
              </View>
              <View style={styles.btnRow}>
                <MetricCard label="Released" value={formatINR(totalReleased)} />
                <MetricCard label="Transactions" value={transactions.length} onPress={() => setTab('transactions')} />
              </View>
              <AppCard style={{ gap: SPACING.md }}>
                <Text style={styles.heading}>Escrow Summary</Text>
                <Text style={styles.meta}>Active milestone records: {escrowRows.length}</Text>
                <PrimaryButton title="View Escrow Milestones" onPress={() => setTab('escrow')} />
                <SecondaryButton
                  title="Manage Payment Methods"
                  onPress={() => navigation.navigate('BillingPayments', { scope: 'client' })}
                />
              </AppCard>
            </>
          ) : null}

          {tab === 'escrow' ? (
            escrowRows.length === 0 ? (
              <EmptyState title="No escrow milestones yet" message="Once quests have milestones, fund and release them securely via Razorpay here." />
            ) : (
              escrowRows.map((row) => {
                const m = row.milestone;
                const funded = Boolean(m.is_funded || (m.payment_status || '').toLowerCase() === 'payment_captured');
                const amt = Number(m.amount ?? (m.amount_minor ? m.amount_minor / 100 : 0));
                const handleInspectPayment = async (row: EscrowRow) => {
    try {
      const [payRes, refRes] = await Promise.allSettled([
        billingApi.getMilestonePayment(row.questId, row.milestone.id),
        billingApi.getMilestoneRefund(row.questId, row.milestone.id),
      ]);
      const lines: string[] = [];
      if (payRes.status === 'fulfilled' && payRes.value) {
        lines.push(`Payment: ${JSON.stringify(payRes.value, null, 2)}`);
      }
      if (refRes.status === 'fulfilled' && refRes.value) {
        lines.push(`Refund: ${JSON.stringify(refRes.value, null, 2)}`);
      }
      setPaymentInfo({
        title: row.milestone.title,
        details: lines.length > 0 ? lines.join('\n\n') : 'No payment/refund records found yet.',
      });
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not fetch payment details.'), type: 'error' }));
    }
  };

  const totalEscrowed = escrowRows
    .filter((r) => Boolean(r.milestone.is_funded || (r.milestone.payment_status || '').toLowerCase() === 'payment_captured'))
    .reduce((sum, r) => sum + Number(r.milestone.amount ?? (r.milestone.amount_minor ? r.milestone.amount_minor / 100 : 0)), 0);
  const totalUnfunded = escrowRows
    .filter((r) => !(r.milestone.is_funded || (r.milestone.payment_status || '').toLowerCase() === 'payment_captured'))
    .reduce((sum, r) => sum + Number(r.milestone.amount ?? (r.milestone.amount_minor ? r.milestone.amount_minor / 100 : 0)), 0);
  const totalReleased = escrowRows
    .filter((r) => ['released', 'settled', 'completed'].includes((r.milestone.status || '').toLowerCase()))
    .reduce((sum, r) => sum + Number(r.milestone.amount ?? (r.milestone.amount_minor ? r.milestone.amount_minor / 100 : 0)), 0);

  return (
                  <AppCard key={`${row.questId}-${m.id}`} style={{ gap: SPACING.sm }}>
                    <View style={styles.topRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.txTitle}>{m.title}</Text>
                        <Text style={styles.meta}>{row.questTitle}</Text>
                      </View>
                      <StatusBadge label={m.payment_status || m.status || 'unfunded'} tone={toneForStatus(m.payment_status || m.status)} />
                    </View>
                    <Text style={styles.amt}>{formatINR(amt)}</Text>
                    <View style={styles.btnRow}>
                      {!funded ? (
                        <PrimaryButton
                          title="Fund via Razorpay"
                          size="sm"
                          fullWidth={false}
                          style={{ flex: 1 }}
                          loading={busyId === m.id}
                          onPress={() => handleFund(row)}
                        />
                      ) : (
                        <>
                          <DangerButton
                            title="Refund"
                            size="sm"
                            fullWidth={false}
                            style={{ flex: 1 }}
                            onPress={() => setRefundTarget(row)}
                          />
                          <PrimaryButton
                            title="Release"
                            size="sm"
                            fullWidth={false}
                            style={{ flex: 1 }}
                            loading={busyId === m.id}
                            onPress={() => handleRelease(row)}
                          />
                        </>
                      )}
                    </View>
                    <SecondaryButton
                      title="Check Payment / Refund Status"
                      size="sm"
                      onPress={() => handleInspectPayment(row)}
                    />
                  </AppCard>
                );
              })
            )
          ) : null}

          {tab === 'transactions' ? (
            transactions.length === 0 ? (
              <EmptyState title="No transactions yet" message="Escrow funding and refunds will appear here." />
            ) : (
              transactions.map((tx) => (
                <AppCard
                  key={tx.id}
                  style={styles.txRow}
                  onPress={() =>
                    navigation.navigate('TransactionDetail', { transaction: tx, kind: 'customer' })
                  }
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.meta}>{formatDate(tx.createdAt)}</Text>
                  </View>
                  <Text style={styles.amt}>{formatCurrency(tx.amount, tx.currency)}</Text>
                </AppCard>
              ))
            )
          ) : null}

          {tab === 'methods' ? (
            <PrimaryButton
              title="Manage Payment Methods"
              onPress={() => navigation.navigate('BillingPayments', { scope: 'client' })}
            />
          ) : null}

          {tab === 'tax' ? (
            <NoticeBanner
              tone="info"
              title="Tax Documents"
              message="Automated GST Invoice and Form 16A endpoints are not yet exposed by the backend. Download receipts from individual transactions."
            />
          ) : null}
        </View>
      )}

      <AppModal visible={Boolean(paymentInfo)} title={paymentInfo?.title || 'Payment Status'} onClose={() => setPaymentInfo(null)}>
        <Text style={styles.meta}>{paymentInfo?.details}</Text>
      </AppModal>

      <AppModal visible={Boolean(refundTarget)} title="Request Milestone Refund" onClose={() => setRefundTarget(null)}>
        <AppTextInput
          label="Refund Reason"
          placeholder="Describe why you are requesting a refund..."
          value={refundReason}
          onChangeText={setRefundReason}
          multiline
          required
        />
        <DangerButton title="Submit Refund Request" onPress={handleRefund} loading={busyId !== null} />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  tabRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.xsMd },
  body: { padding: SPACING.lg, gap: SPACING.md },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm },
  txTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  amt: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  btnRow: { flexDirection: 'row', gap: SPACING.sm },
});

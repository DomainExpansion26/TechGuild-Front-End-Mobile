import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { IndianRupee, ArrowUpRight, Clock } from 'lucide-react-native';
import {
  AppCard,
  AppTextInput,
  Chip,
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
import { billingApi } from '../../services/api/modules/billingApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { BillingMethod, WalletTransaction } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatCurrency, formatDate, formatINR, generateIdempotencyKey, getErrorMessage } from '../../utils';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'withdraw', label: 'Withdraw' },
  { id: 'history', label: 'Withdrawals' },
  { id: 'escrow', label: 'Escrow' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'methods', label: 'Methods' },
  { id: 'tax', label: 'Tax Docs' },
] as const;

export const IndividualFinanceScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const [tab, setTab] = useState<string>(route?.params?.initialTab || 'overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [wallet, setWallet] = useState({ available: 0, pending: 0, earned: 0, withdrawn: 0 });
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<Array<{ id: string; amount?: number; status?: string; created_at?: string }>>([]);
  const [methods, setMethods] = useState<BillingMethod[]>([]);

  const [wdAmount, setWdAmount] = useState('');
  const [selectedMethodId, setSelectedMethodId] = useState('');
  const [wdBusy, setWdBusy] = useState(false);
  const idempKeyRef = useRef<string>(generateIdempotencyKey('wd'));

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const [wRes, tRes, wdRes, mRes] = await Promise.allSettled([
      billingApi.getWallet(),
      billingApi.listWalletTransactions({ limit: 25, offset: 0 }),
      billingApi.listWithdrawals(),
      billingApi.listPayoutMethods(),
    ]);
    if (wRes.status === 'fulfilled' && wRes.value) {
      const w = wRes.value;
      setWallet({
        available: Number(w.available_balance ?? w.balance ?? 0),
        pending: Number(w.pending_balance ?? 0),
        earned: Number(w.total_earned ?? 0),
        withdrawn: Number(w.total_withdrawn ?? 0),
      });
    }
    if (tRes.status === 'fulfilled') {
      setTransactions(tRes.value);
    }
    if (wdRes.status === 'fulfilled' && wdRes.value) {
      const v = wdRes.value as { withdrawals?: unknown[]; data?: unknown[] } | unknown[];
      const list = Array.isArray(v) ? v : v.withdrawals || v.data || [];
      setWithdrawals(list as Array<{ id: string; amount?: number; status?: string; created_at?: string }>);
    }
    if (mRes.status === 'fulfilled') {
      setMethods(mRes.value);
      const primary = mRes.value.find((m) => m.primary) || mRes.value[0];
      if (primary && !selectedMethodId) {
        setSelectedMethodId(primary.id);
      }
    }
    setLoading(false);
    setRefreshing(false);
  }, [selectedMethodId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleWithdraw = async () => {
    const amountNum = Number(wdAmount);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      dispatch(showSnackbar({ message: 'Enter a valid withdrawal amount.', type: 'warning' }));
      return;
    }
    if (!selectedMethodId) {
      dispatch(showSnackbar({ message: 'Select a payout method first.', type: 'warning' }));
      return;
    }
    setWdBusy(true);
    try {
      await billingApi.requestWithdrawal({
        amount: amountNum,
        payout_method_id: selectedMethodId,
        idempotency_key: idempKeyRef.current,
      });
      // Rotate key ONLY after confirmed success
      idempKeyRef.current = generateIdempotencyKey('wd');
      setWdAmount('');
      dispatch(showSnackbar({ message: 'Withdrawal request submitted!', type: 'success' }));
      setTab('history');
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Withdrawal failed.'), type: 'error' }));
    } finally {
      setWdBusy(false);
    }
  };

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader title="Finance & Wallet" onBack={() => navigation.goBack()} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
        {TABS.map((t) => (
          <Chip key={t.id} label={t.label} selected={tab === t.id} onPress={() => setTab(t.id)} />
        ))}
      </ScrollView>

      {loading ? (
        <LoadingView text="Loading wallet..." />
      ) : (
        <View style={styles.body}>
          {tab === 'overview' ? (
            <>
              <View style={styles.gridRow}>
                <MetricCard label="Available" value={formatINR(wallet.available)} icon={<IndianRupee size={16} color={COLORS.success} />} accentColor={COLORS.success} />
                <MetricCard label="Pending" value={formatINR(wallet.pending)} icon={<Clock size={16} color={COLORS.warning} />} accentColor={COLORS.warning} />
              </View>
              <View style={styles.gridRow}>
                <MetricCard label="Total Earned" value={formatINR(wallet.earned)} icon={<ArrowUpRight size={16} color={COLORS.brandBlue} />} />
                <MetricCard label="Withdrawn" value={formatINR(wallet.withdrawn)} icon={<IndianRupee size={16} color={COLORS.slate600} />} />
              </View>
              <PrimaryButton title="Withdraw Funds" onPress={() => setTab('withdraw')} />
              <SecondaryButton title="Manage Payout Methods" onPress={() => navigation.navigate('BillingPayments', { scope: 'individual' })} />
            </>
          ) : null}

          {tab === 'withdraw' ? (
            <AppCard style={{ gap: SPACING.md }}>
              <Text style={styles.heading}>Withdraw Funds</Text>
              <Text style={styles.meta}>Available balance: {formatINR(wallet.available)}</Text>
              <AppTextInput label="Amount (INR)" placeholder="e.g. 5000" value={wdAmount} onChangeText={setWdAmount} keyboardType="numeric" required />
              <View style={styles.chipRow}>
                {[0.25, 0.5, 1].map((pct) => (
                  <Chip
                    key={pct}
                    label={pct === 1 ? 'Full' : `${pct * 100}%`}
                    onPress={() => setWdAmount(String(Math.floor(wallet.available * pct)))}
                  />
                ))}
              </View>
              <Text style={styles.label}>Select Payout Method</Text>
              {methods.length === 0 ? (
                <SecondaryButton
                  title="Add Payout Method"
                  onPress={() => navigation.navigate('BillingPayments', { scope: 'individual' })}
                />
              ) : (
                methods.map((m) => (
                  <Chip
                    key={m.id}
                    label={`${m.title} (${m.displayValue})`}
                    selected={selectedMethodId === m.id}
                    onPress={() => setSelectedMethodId(m.id)}
                  />
                ))
              )}
              <PrimaryButton title="Request Withdrawal" onPress={handleWithdraw} loading={wdBusy} />
            </AppCard>
          ) : null}

          {tab === 'history' ? (
            withdrawals.length === 0 ? (
              <EmptyState title="No withdrawals yet" message="Submitted payout requests will appear here." />
            ) : (
              withdrawals.map((wd) => (
                <AppCard key={wd.id} style={styles.txRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>{formatINR(wd.amount ?? 0)}</Text>
                    <Text style={styles.meta}>{wd.id} · {formatDate(wd.created_at)}</Text>
                  </View>
                  <StatusBadge label={wd.status || 'processing'} tone={toneForStatus(wd.status)} />
                </AppCard>
              ))
            )
          ) : null}

          {tab === 'escrow' ? (
            <NoticeBanner
              tone="info"
              message="Active milestone escrow balances are tracked per quest under Task Management. Once approved by the client, funds move to your available wallet balance."
            />
          ) : null}

          {tab === 'transactions' ? (
            transactions.length === 0 ? (
              <EmptyState title="No transactions yet" message="Your earnings and payouts ledger will appear here." />
            ) : (
              transactions.map((tx) => (
                <AppCard
                  key={tx.id}
                  style={styles.txRow}
                  onPress={() =>
                    navigation.navigate('TransactionDetail', { transaction: tx, kind: 'seller' })
                  }
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.meta}>{formatDate(tx.createdAt)}</Text>
                  </View>
                  <Text style={styles.txAmt}>{formatCurrency(tx.amount, tx.currency)}</Text>
                </AppCard>
              ))
            )
          ) : null}

          {tab === 'methods' ? (
            <AppCard style={{ gap: SPACING.md }}>
              <Text style={styles.heading}>Saved Payout Methods ({methods.length})</Text>
              <PrimaryButton
                title="Manage Payout Methods"
                onPress={() => navigation.navigate('BillingPayments', { scope: 'individual' })}
              />
            </AppCard>
          ) : null}

          {tab === 'tax' ? (
            <NoticeBanner
              tone="info"
              title="Tax Documents"
              message="Automated Form 16A & GST invoice download endpoints are not yet exposed by the backend API. Download individual seller statements from any transaction."
            />
          ) : null}
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  tabRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.xsMd },
  body: { padding: SPACING.lg, gap: SPACING.md },
  gridRow: { flexDirection: 'row', gap: SPACING.md },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  label: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  chipRow: { flexDirection: 'row', gap: SPACING.sm },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm },
  txTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  txAmt: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
});

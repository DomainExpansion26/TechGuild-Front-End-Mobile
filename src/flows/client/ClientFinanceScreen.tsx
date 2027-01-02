import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Briefcase, Clock, IndianRupee, TrendingUp } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Chip,
  DangerButton,
  EmptyState,
  FigmaMetricCard,
  LoadingView,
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
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import { formatCurrency, formatDate, formatINR, generateIdempotencyKey, getErrorMessage } from '../../utils';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'activeQuests', label: 'Active Quests' },
  { id: 'escrow', label: 'Escrow' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'methods', label: 'Payment Methods' },
  { id: 'tax', label: 'Tax Docs' },
] as const;

const PLATFORM_FEE_RATE = 0.05;

interface EscrowRow {
  questId: string;
  questTitle: string;
  milestone: Milestone;
}

interface QuestFinanceGroup {
  quest: Quest;
  questId: string;
  milestones: Milestone[];
  projectValue: number;
  platformFee: number;
  totalAmount: number;
  paidSoFar: number;
  remainingToPay: number;
  progressPct: number;
}

function getMilestoneAmount(m: Milestone): number {
  return Number(m.amount ?? (m.amount_minor ? m.amount_minor / 100 : 0));
}

function isMilestoneFunded(m: Milestone): boolean {
  return Boolean(m.is_funded || (m.payment_status || '').toLowerCase() === 'payment_captured');
}

/**
 * Client Finance aligned to Figma Section 8 node `2003:21015` ("Client · Active Quests (30% Advance & Completion)"),
 * plus fixes the duplicate shadowed paste bug that existed inside `escrowRows.map`.
 */
export const ClientFinanceScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [tab, setTab] = useState<string>(route?.params?.initialTab || 'overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [quests, setQuests] = useState<Quest[]>([]);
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
      const listQuests: Quest[] = Array.isArray(val)
        ? (val as Quest[])
        : Array.isArray(root.quests)
        ? (root.quests as Quest[])
        : Array.isArray(root.active_quests)
        ? (root.active_quests as Quest[])
        : Array.isArray(root.data)
        ? (root.data as Quest[])
        : [];
      setQuests(listQuests);

      const settled = await Promise.allSettled(
        listQuests.map(async (q) => {
          const qId = String(q.id || q.quest_id || '');
          const msRes = await taskManagementApi.getClientQuestMilestones(qId);
          const msRoot = (msRes && typeof msRes === 'object' ? msRes : {}) as Record<string, unknown>;
          const list: Milestone[] = Array.isArray(msRes)
            ? (msRes as Milestone[])
            : Array.isArray(msRoot.milestones)
            ? (msRoot.milestones as Milestone[])
            : Array.isArray(msRoot.data)
            ? (msRoot.data as Milestone[])
            : [];
          return list.map((m) => ({ questId: qId, questTitle: q.title, milestone: m }));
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
        dispatch(
          showSnackbar({
            message: result.message,
            type: result.status === 'cancelled' ? 'info' : 'error',
          }),
        );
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

  const { totalEscrowed, totalUnfunded, totalReleased } = useMemo(() => {
    const escrowed = escrowRows
      .filter((r) => isMilestoneFunded(r.milestone))
      .reduce((sum, r) => sum + getMilestoneAmount(r.milestone), 0);
    const unfunded = escrowRows
      .filter((r) => !isMilestoneFunded(r.milestone))
      .reduce((sum, r) => sum + getMilestoneAmount(r.milestone), 0);
    const released = escrowRows
      .filter((r) => ['released', 'settled', 'completed'].includes((r.milestone.status || '').toLowerCase()))
      .reduce((sum, r) => sum + getMilestoneAmount(r.milestone), 0);
    return { totalEscrowed: escrowed, totalUnfunded: unfunded, totalReleased: released };
  }, [escrowRows]);

  const questGroups = useMemo<QuestFinanceGroup[]>(() => {
    return quests.map((q) => {
      const questId = String(q.id || q.quest_id || '');
      const milestones = escrowRows.filter((r) => r.questId === questId).map((r) => r.milestone);
      const msSum = milestones.reduce((sum, m) => sum + getMilestoneAmount(m), 0);
      const budgetFallback = Number(
        q.budget_inr ?? q.budget ?? (q.budget_minor ? q.budget_minor / 100 : q.max_budget ?? 0),
      );
      const projectValue = msSum > 0 ? msSum : budgetFallback;
      const platformFee = Math.round(projectValue * PLATFORM_FEE_RATE);
      const totalAmount = projectValue + platformFee;
      const paidRaw = milestones
        .filter((m) => isMilestoneFunded(m))
        .reduce((sum, m) => sum + getMilestoneAmount(m), 0);
      const paidSoFar = paidRaw > 0 ? paidRaw + Math.round(paidRaw * PLATFORM_FEE_RATE) : 0;
      const remainingToPay = Math.max(0, totalAmount - paidSoFar);
      const progressPct = totalAmount > 0 ? Math.min(100, Math.round((paidSoFar / totalAmount) * 100)) : 0;
      return { quest: q, questId, milestones, projectValue, platformFee, totalAmount, paidSoFar, remainingToPay, progressPct };
    });
  }, [quests, escrowRows]);

  const totalQuestValue = questGroups.reduce((s, g) => s + g.projectValue, 0);
  const totalPaidGroups = questGroups.reduce((s, g) => s + g.paidSoFar, 0);
  const totalRemainingGroups = questGroups.reduce((s, g) => s + g.remainingToPay, 0);

  return (
    <ScreenContainer
      scroll
      style={{ backgroundColor: COLORS.figmaBg }}
      contentStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title="Finance & Escrow"
        subtitle="Track 30%/70% advance schedules & milestone payments."
        onBack={() => navigation.goBack()}
      />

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
                <FigmaMetricCard
                  label="Escrowed"
                  value={formatINR(totalEscrowed)}
                  subtitle="Funded in Razorpay escrow"
                  icon={<IndianRupee size={17} color={COLORS.brandBlue} />}
                />
                <FigmaMetricCard
                  label="Unfunded"
                  value={formatINR(totalUnfunded)}
                  subtitle="Awaiting client funding"
                  icon={<Clock size={17} color={COLORS.figmaWarning} />}
                />
              </View>
              <View style={styles.btnRow}>
                <FigmaMetricCard
                  label="Released"
                  value={formatINR(totalReleased)}
                  subtitle="Settled to freelancers"
                  icon={<TrendingUp size={17} color={COLORS.figmaSuccess} />}
                />
                <FigmaMetricCard
                  label="Active Quests"
                  value={quests.length}
                  subtitle="View payment schedules"
                  icon={<Briefcase size={17} color={COLORS.blue} />}
                  onPress={() => setTab('activeQuests')}
                />
              </View>
              <AppCard style={{ gap: SPACING.md, borderColor: COLORS.figmaBorderSubtle }}>
                <Text style={styles.heading}>Escrow & Payment Schedules</Text>
                <Text style={styles.meta}>Active milestone records: {escrowRows.length}</Text>
                <PrimaryButton title="View Active Quests & 30/70 Schedule" onPress={() => setTab('activeQuests')} />
                <SecondaryButton title="View Escrow Milestones" onPress={() => setTab('escrow')} />
                <SecondaryButton
                  title="Manage Payment Methods"
                  onPress={() => navigation.navigate('BillingPayments', { scope: 'client' })}
                />
              </AppCard>
            </>
          ) : null}

          {tab === 'activeQuests' ? (
            <>
              <View style={styles.btnRow}>
                <FigmaMetricCard
                  label="Total Quest Value"
                  value={formatINR(totalQuestValue)}
                  subtitle={`across ${questGroups.length} active quest${questGroups.length === 1 ? '' : 's'}`}
                  icon={<Briefcase size={16} color={COLORS.blue} />}
                />
                <FigmaMetricCard
                  label="Total Paid"
                  value={formatINR(totalPaidGroups)}
                  subtitle="incl. 5% platform fee estimate"
                  icon={<TrendingUp size={16} color={COLORS.figmaSuccess} />}
                />
              </View>
              <FigmaMetricCard
                label="Remaining Due Ahead"
                value={formatINR(totalRemainingGroups)}
                subtitle="30% kickoff advance / 70% completion or remaining milestones"
                icon={<Clock size={16} color={COLORS.figmaWarning} />}
              />

              {questGroups.length === 0 ? (
                <EmptyState
                  title="No active quests yet"
                  message="Accepted quests will display their project value, platform fee, and stage payments here."
                />
              ) : (
                questGroups.map((g) => {
                  const stage1Amt = Math.round(g.projectValue * 0.3);
                  const stage2Amt = Math.max(0, g.projectValue - stage1Amt);
                  return (
                    <View key={g.questId} style={styles.questScheduleCard}>
                      <View style={styles.topRow}>
                        <View style={{ flex: 1, gap: 4 }}>
                          <Text style={styles.questHeading}>{g.quest.title}</Text>
                          <View style={styles.badgeLine}>
                            <StatusBadge
                              label={
                                g.milestones.length > 0
                                  ? `${g.milestones.length} Milestones`
                                  : '30% Advance + 70% Completion'
                              }
                              tone="primary"
                            />
                            <StatusBadge label={g.quest.status || 'Active'} tone={toneForStatus(g.quest.status || 'active')} />
                          </View>
                        </View>
                      </View>

                      <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, { width: `${g.progressPct}%` }]} />
                      </View>

                      {/* Summary strip matching Figma 2003:21015 */}
                      <View style={styles.summaryStrip}>
                        <View style={styles.summaryCell}>
                          <Text style={styles.sumLabel}>PROJECT VALUE</Text>
                          <Text style={styles.sumVal}>{formatINR(g.projectValue)}</Text>
                        </View>
                        <View style={styles.summaryCell}>
                          <Text style={styles.sumLabel}>PLATFORM FEE (5%)</Text>
                          <Text style={styles.sumVal}>{formatINR(g.platformFee)}</Text>
                        </View>
                        <View style={styles.summaryCell}>
                          <Text style={styles.sumLabel}>TOTAL AMOUNT</Text>
                          <Text style={styles.sumVal}>{formatINR(g.totalAmount)}</Text>
                        </View>
                        <View style={styles.summaryCell}>
                          <Text style={styles.sumLabel}>PAID SO FAR</Text>
                          <Text style={[styles.sumVal, { color: COLORS.greenDark }]}>
                            {formatINR(g.paidSoFar)}
                          </Text>
                        </View>
                        <View style={styles.summaryCell}>
                          <Text style={styles.sumLabel}>REMAINING</Text>
                          <Text style={[styles.sumVal, { color: COLORS.brandBlue }]}>
                            {formatINR(g.remainingToPay)}
                          </Text>
                        </View>
                      </View>

                      {g.milestones.length > 0 ? (
                        <View style={{ gap: SPACING.xsMd }}>
                          {g.milestones.map((m, idx) => {
                            const funded = isMilestoneFunded(m);
                            const amt = getMilestoneAmount(m);
                            const rowObj: EscrowRow = { questId: g.questId, questTitle: g.quest.title, milestone: m };
                            return (
                              <View key={m.id || idx} style={styles.stageRow}>
                                <View style={{ flex: 1 }}>
                                  <Text style={styles.stageTitle}>
                                    Stage {idx + 1} · {m.title}
                                  </Text>
                                  <Text style={styles.meta}>
                                    {formatINR(amt)} · {m.due_date ? formatDate(m.due_date) : m.status || 'Scheduled'}
                                  </Text>
                                </View>
                                <StatusBadge
                                  label={funded ? 'Paid' : m.status || 'Awaiting payment'}
                                  tone={funded ? 'success' : 'warning'}
                                />
                                {!funded ? (
                                  <PrimaryButton
                                    title="Pay Now"
                                    size="sm"
                                    fullWidth={false}
                                    loading={busyId === m.id}
                                    onPress={() => handleFund(rowObj)}
                                  />
                                ) : null}
                              </View>
                            );
                          })}
                        </View>
                      ) : (
                        <View style={{ gap: SPACING.xsMd }}>
                          <View style={styles.stageRow}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.stageTitle}>Stage 1 · 30% Kickoff Advance</Text>
                              <Text style={styles.meta}>Preview estimate · Create milestones to fund via Razorpay</Text>
                            </View>
                            <Text style={styles.sumVal}>{formatINR(stage1Amt)}</Text>
                            <StatusBadge label="Preview" tone="warning" />
                          </View>
                          <View style={styles.stageRow}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.stageTitle}>Stage 2 · 70% Final Completion</Text>
                              <Text style={styles.meta}>Due upon final project approval</Text>
                            </View>
                            <Text style={styles.sumVal}>{formatINR(stage2Amt)}</Text>
                            <StatusBadge label="Upcoming" tone="neutral" />
                          </View>
                        </View>
                      )}

                      <SecondaryButton
                        title="Go to Quest Board"
                        size="sm"
                        onPress={() =>
                          navigation.navigate('ClientQuestDashboard', {
                            questId: g.questId,
                            questTitle: g.quest.title,
                          })
                        }
                      />
                    </View>
                  );
                })
              )}
            </>
          ) : null}

          {tab === 'escrow' ? (
            escrowRows.length === 0 ? (
              <EmptyState
                title="No escrow milestones yet"
                message="Once quests have milestones, fund and release them securely via Razorpay here."
              />
            ) : (
              escrowRows.map((row) => {
                const m = row.milestone;
                const funded = isMilestoneFunded(m);
                const amt = getMilestoneAmount(m);
                return (
                  <AppCard key={`${row.questId}-${m.id}`} style={{ gap: SPACING.sm, borderColor: COLORS.figmaBorderSubtle }}>
                    <View style={styles.topRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.txTitle}>{m.title}</Text>
                        <Text style={styles.meta}>{row.questTitle}</Text>
                      </View>
                      <StatusBadge
                        label={m.payment_status || m.status || 'unfunded'}
                        tone={toneForStatus(m.payment_status || m.status)}
                      />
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

      <AppModal
        visible={Boolean(paymentInfo)}
        title={paymentInfo?.title || 'Payment Status'}
        onClose={() => setPaymentInfo(null)}
      >
        <Text style={styles.meta}>{paymentInfo?.details}</Text>
      </AppModal>

      <AppModal
        visible={Boolean(refundTarget)}
        title="Request Milestone Refund"
        onClose={() => setRefundTarget(null)}
      >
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
  scrollContent: { padding: 0, paddingBottom: SPACING.xxl },
  tabRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.xsMd },
  body: { paddingHorizontal: SPACING.lg, gap: SPACING.md },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
    borderColor: COLORS.figmaBorderSubtle,
  },
  txTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  amt: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  btnRow: { flexDirection: 'row', gap: SPACING.smMd },
  questScheduleCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: SPACING.lg,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    ...SHADOWS.sm,
  },
  questHeading: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary },
  badgeLine: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.slate200,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3, backgroundColor: COLORS.brandBlue },
  summaryStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.smMd,
    backgroundColor: COLORS.slate50,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  summaryCell: { minWidth: '29%' },
  sumLabel: { fontSize: 9, fontWeight: FONT_WEIGHT.bold, color: COLORS.textSecondary, letterSpacing: 0.4 },
  sumVal: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary, marginTop: 2 },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.borderSoft,
  },
  stageTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textPrimary },
});

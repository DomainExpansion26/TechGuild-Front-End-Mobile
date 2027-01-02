import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Landmark,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react-native';
import {
  AppCard,
  AppTextInput,
  Chip,
  EmptyState,
  FigmaMetricCard,
  LoadingView,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { billingApi } from '../../services/api/modules/billingApi';
import { taskManagementApi } from '../../services/api/modules/taskManagementApi';
import { verificationApi } from '../../services/api/modules/verificationApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { BillingMethod, Milestone, Quest, WalletTransaction } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import { formatCurrency, formatDate, formatINR, generateIdempotencyKey, getErrorMessage } from '../../utils';

const PLATFORM_FEE_RATE = 0.05;

interface FreelancerQuestFinance {
  quest: Quest;
  questId: string;
  milestones: Milestone[];
  projectValue: number;
  platformFee: number;
  totalAmount: number;
  receivedSoFar: number;
  remainingUpcoming: number;
  progressPct: number;
}

function getMsAmount(m: Milestone): number {
  return Number(m.amount ?? (m.amount_minor ? m.amount_minor / 100 : 0));
}

function isMsReleased(m: Milestone): boolean {
  const s = (m.status || '').toLowerCase();
  return ['released', 'settled', 'completed', 'paid'].includes(s);
}

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'activeQuests', label: 'Active Quests' },
  { id: 'withdraw', label: 'Withdraw' },
  { id: 'history', label: 'Withdrawals' },
  { id: 'escrow', label: 'Escrow' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'methods', label: 'Payout Accounts' },
  { id: 'tax', label: 'Tax Docs' },
] as const;

/**
 * Freelancer Finance aligned to Figma Section 8 node `2003:20020` ("Freelancer · Finance Overview"),
 * preserving all live wallet, withdrawal, payout method, and transaction API flows.
 */
export const IndividualFinanceScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [tab, setTab] = useState<string>(route?.params?.initialTab || 'overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [wallet, setWallet] = useState({ available: 0, pending: 0, earned: 0, withdrawn: 0 });
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<
    Array<{ id: string; amount?: number; status?: string; created_at?: string }>
  >([]);
  const [methods, setMethods] = useState<BillingMethod[]>([]);
  const [kycVerified, setKycVerified] = useState(false);
  const [questSchedules, setQuestSchedules] = useState<FreelancerQuestFinance[]>([]);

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
    const [wRes, tRes, wdRes, mRes, vRes, workRes] = await Promise.allSettled([
      billingApi.getWallet(),
      billingApi.listWalletTransactions({ limit: 25, offset: 0 }),
      billingApi.listWithdrawals(),
      billingApi.listPayoutMethods(),
      verificationApi.getStatus(),
      taskManagementApi.getMyWork(),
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
    if (vRes.status === 'fulfilled' && vRes.value) {
      const st = String(vRes.value.status ?? vRes.value.verification_status ?? '').toLowerCase();
      setKycVerified(Boolean(vRes.value.is_verified || vRes.value.verified || st === 'verified' || st === 'approved'));
    }
    if (workRes.status === 'fulfilled' && workRes.value) {
      const wVal = workRes.value as { quests?: Quest[]; data?: Quest[] } | Quest[];
      const quests: Quest[] = Array.isArray(wVal)
        ? wVal
        : Array.isArray(wVal.quests)
        ? wVal.quests
        : Array.isArray(wVal.data)
        ? wVal.data
        : [];
      const enriched = await Promise.all(
        quests.map(async (q) => {
          const questId = String(q.quest_id || q.id || '');
          let milestones: Milestone[] = [];
          if (questId) {
            try {
              const msRes = await taskManagementApi.getQuestMilestones(questId);
              const root = (msRes && typeof msRes === 'object' ? msRes : {}) as Record<string, unknown>;
              milestones = Array.isArray(msRes)
                ? (msRes as Milestone[])
                : Array.isArray(root.milestones)
                ? (root.milestones as Milestone[])
                : Array.isArray(root.data)
                ? (root.data as Milestone[])
                : [];
            } catch {
              milestones = [];
            }
          }
          const msSum = milestones.reduce((s, m) => s + getMsAmount(m), 0);
          const budgetFallback = Number(
            q.budget_inr ?? q.budget ?? (q.budget_minor ? q.budget_minor / 100 : q.max_budget ?? 0),
          );
          const projectValue = msSum > 0 ? msSum : budgetFallback;
          const platformFee = Math.round(projectValue * PLATFORM_FEE_RATE);
          const totalAmount = projectValue;
          const receivedSoFar = milestones
            .filter((m) => isMsReleased(m))
            .reduce((s, m) => s + getMsAmount(m), 0);
          const remainingUpcoming = Math.max(0, projectValue - receivedSoFar);
          const progressPct = projectValue > 0 ? Math.min(100, Math.round((receivedSoFar / projectValue) * 100)) : 0;
          return {
            quest: q,
            questId,
            milestones,
            projectValue,
            platformFee,
            totalAmount,
            receivedSoFar,
            remainingUpcoming,
            progressPct,
          };
        }),
      );
      setQuestSchedules(enriched);
    }
    setLoading(false);
    setRefreshing(false);
  }, [selectedMethodId]);

  useEffect(() => {
    load();
  }, [load]);

  const primaryMethod = useMemo(
    () => methods.find((m) => m.primary) || methods[0] || null,
    [methods],
  );

  const overviewStats = useMemo(() => {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();

    const receivedThisMonth = transactions
      .filter((tx) => {
        const amt = Number(tx.amount ?? 0);
        if (amt <= 0) return false;
        const dt = tx.createdAt ? new Date(tx.createdAt) : null;
        return dt && !Number.isNaN(dt.getTime()) && dt.getMonth() === curMonth && dt.getFullYear() === curYear;
      })
      .reduce((sum, tx) => sum + Number(tx.amount ?? 0), 0);

    const successfulCount = transactions.filter((tx) =>
      /(success|completed|settled|captured|paid|released)/i.test(String(tx.status || '')),
    ).length;

    const pendingWithdrawals = withdrawals.filter((wd) =>
      /(pending|processing|queued)/i.test(String(wd.status || '')),
    );
    const pendingAmount = pendingWithdrawals.reduce((s, w) => s + Number(w.amount ?? 0), 0);

    return {
      receivedThisMonth,
      successfulCount,
      pendingCount: pendingWithdrawals.length,
      pendingAmount: pendingAmount || wallet.pending,
    };
  }, [transactions, withdrawals, wallet.pending]);

  const handleDownloadStatement = async () => {
    const lines = [
      'TECHGUILD FINANCE STATEMENT',
      `Account: ${user?.name || user?.email || 'Freelancer'}`,
      `Generated: ${new Date().toISOString()}`,
      `Total Received: ${formatINR(wallet.earned)}`,
      `Available Balance: ${formatINR(wallet.available)}`,
      `Pending Balance: ${formatINR(wallet.pending)}`,
      `Total Withdrawn: ${formatINR(wallet.withdrawn)}`,
      '',
      'RECENT TRANSACTIONS:',
      ...transactions.slice(0, 15).map(
        (tx) => `- ${formatDate(tx.createdAt)} | ${tx.title} | ${formatCurrency(tx.amount, tx.currency)} | ${tx.status || 'completed'}`,
      ),
    ];
    try {
      await Share.share({
        title: 'TechGuild Finance Statement',
        message: lines.join('\n'),
      });
    } catch {
      dispatch(showSnackbar({ message: 'Unable to export statement right now.', type: 'error' }));
    }
  };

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
      style={{ backgroundColor: COLORS.figmaBg }}
      contentStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title="Finance Overview"
        subtitle="Track direct payments received into your bank account."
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
              <SecondaryButton
                title="Download Statement"
                icon={<Download size={16} color={COLORS.brandBlue} />}
                size="sm"
                onPress={handleDownloadStatement}
              />

              {/* Payout Account & Verification Banner matching Figma 2003:20020 */}
              <View style={styles.payoutBanner}>
                <View style={styles.payoutBannerHead}>
                  <View style={styles.bankIconBox}>
                    <Landmark size={18} color={COLORS.brandBlue} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.payoutTitle}>Payout Account & Verification</Text>
                    <Text style={styles.payoutSub}>Required to receive direct payments from clients</Text>
                  </View>
                </View>

                <View style={styles.payoutMetaGrid}>
                  <View style={styles.metaCol}>
                    <Text style={styles.metaLabel}>Payout Account Status</Text>
                    <Text style={styles.metaVal}>{primaryMethod ? 'Added' : 'Not Added'}</Text>
                  </View>
                  <View style={styles.metaCol}>
                    <Text style={styles.metaLabel}>Verification Status</Text>
                    <StatusBadge
                      label={kycVerified ? 'Verified' : 'Pending'}
                      tone={kycVerified ? 'success' : 'warning'}
                      style={{ marginTop: 2 }}
                    />
                  </View>
                </View>

                <View style={styles.payoutMetaGrid}>
                  <View style={styles.metaCol}>
                    <Text style={styles.metaLabel}>Account Holder</Text>
                    <Text style={styles.metaVal} numberOfLines={1}>
                      {user?.name || user?.email?.split('@')[0] || '—'}
                    </Text>
                  </View>
                  <View style={styles.metaCol}>
                    <Text style={styles.metaLabel}>Masked Account</Text>
                    <Text style={styles.metaVal} numberOfLines={1}>
                      {primaryMethod ? `${primaryMethod.title} · ${primaryMethod.displayValue}` : 'None saved'}
                    </Text>
                  </View>
                </View>

                <SecondaryButton
                  title="Manage Payment Method"
                  size="sm"
                  onPress={() => navigation.navigate('BillingPayments', { scope: 'individual' })}
                />
              </View>

              {/* 4 KPI cards matching Figma 2003:20020 */}
              <View style={styles.gridRow}>
                <FigmaMetricCard
                  label="Total Amount Received"
                  value={formatINR(wallet.earned)}
                  subtitle="Settled directly to bank"
                  icon={<ArrowUpRight size={17} color={COLORS.figmaSuccess} />}
                />
                <FigmaMetricCard
                  label="Received This Month"
                  value={formatINR(overviewStats.receivedThisMonth)}
                  subtitle="Current calendar month"
                  icon={<Calendar size={17} color={COLORS.blue} />}
                />
              </View>

              <View style={styles.gridRow}>
                <FigmaMetricCard
                  label="Successful Payments"
                  value={String(overviewStats.successfulCount).padStart(2, '0')}
                  subtitle="Confirmed by payment provider"
                  icon={<CheckCircle2 size={17} color={COLORS.brandBlue} />}
                  onPress={() => setTab('transactions')}
                />
                <FigmaMetricCard
                  label="Pending Transactions"
                  value={String(overviewStats.pendingCount).padStart(2, '0')}
                  subtitle={`${formatINR(overviewStats.pendingAmount)} in processing`}
                  icon={<Clock size={17} color={COLORS.figmaWarning} />}
                  onPress={() => setTab('history')}
                />
              </View>

              <View style={styles.actionSplit}>
                <PrimaryButton
                  title="Withdraw Funds"
                  size="sm"
                  fullWidth={false}
                  style={{ flex: 1 }}
                  onPress={() => setTab('withdraw')}
                />
                <SecondaryButton
                  title="Verify KYC"
                  icon={<ShieldCheck size={15} color={COLORS.brandBlue} />}
                  size="sm"
                  fullWidth={false}
                  style={{ flex: 1 }}
                  onPress={() => navigation.navigate('IndividualVerification')}
                />
              </View>

              {/* Recent Payments Received matching Figma 2003:20020 */}
              <SectionHeader
                title="Recent Payments Received"
                actionLabel="View All"
                onAction={() => setTab('transactions')}
                style={{ marginTop: SPACING.xs }}
              />
              {transactions.length === 0 ? (
                <EmptyState
                  title="No payments received yet"
                  message="Completed milestone and direct client payments will appear here."
                />
              ) : (
                <View style={{ gap: SPACING.sm }}>
                  {transactions.slice(0, 5).map((tx) => (
                    <AppCard
                      key={tx.id}
                      style={styles.txRow}
                      onPress={() =>
                        navigation.navigate('TransactionDetail', { transaction: tx, kind: 'seller' })
                      }
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.txTitle} numberOfLines={1}>
                          {tx.title}
                        </Text>
                        <Text style={styles.meta}>{formatDate(tx.createdAt)}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 4 }}>
                        <Text style={styles.txAmtPositive}>
                          {formatCurrency(tx.amount, tx.currency)}
                        </Text>
                        <StatusBadge
                          label={tx.status || 'Successful'}
                          tone={toneForStatus(tx.status || 'successful')}
                        />
                      </View>
                    </AppCard>
                  ))}
                </View>
              )}
            </>
          ) : null}

          {tab === 'activeQuests' ? (
            <>
              <View style={styles.gridRow}>
                <FigmaMetricCard
                  label="Total Quest Value"
                  value={formatINR(questSchedules.reduce((s, g) => s + g.projectValue, 0))}
                  subtitle={`across ${questSchedules.length} active quest${questSchedules.length === 1 ? '' : 's'}`}
                  icon={<Briefcase size={16} color={COLORS.blue} />}
                />
                <FigmaMetricCard
                  label="Total Received"
                  value={formatINR(questSchedules.reduce((s, g) => s + g.receivedSoFar, 0))}
                  subtitle="Released to your bank / wallet"
                  icon={<TrendingUp size={16} color={COLORS.figmaSuccess} />}
                />
              </View>
              <FigmaMetricCard
                label="Remaining Upcoming"
                value={formatINR(questSchedules.reduce((s, g) => s + g.remainingUpcoming, 0))}
                subtitle="30% kickoff advance / 70% completion or remaining milestones"
                icon={<Clock size={16} color={COLORS.figmaWarning} />}
              />

              {questSchedules.length === 0 ? (
                <EmptyState
                  title="No active quests yet"
                  message="Once a client hires you, your 30%/70% advance or milestone schedule appears here."
                  actionLabel="Browse Quests"
                  onAction={() => navigation.navigate('QuestBoardTab')}
                />
              ) : (
                questSchedules.map((g) => {
                  const stage1Amt = Math.round(g.projectValue * 0.3);
                  const stage2Amt = Math.max(0, g.projectValue - stage1Amt);
                  return (
                    <View key={g.questId} style={styles.questScheduleCard}>
                      <View style={{ gap: 4 }}>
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
                          <StatusBadge
                            label={g.quest.status || 'Active'}
                            tone={toneForStatus(g.quest.status || 'active')}
                          />
                        </View>
                      </View>

                      <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, { width: `${g.progressPct}%` }]} />
                      </View>

                      <View style={styles.summaryStrip}>
                        <View style={styles.summaryCell}>
                          <Text style={styles.sumLabel}>QUEST VALUE</Text>
                          <Text style={styles.sumVal}>{formatINR(g.projectValue)}</Text>
                        </View>
                        <View style={styles.summaryCell}>
                          <Text style={styles.sumLabel}>EST. FEE (5%)</Text>
                          <Text style={styles.sumVal}>{formatINR(g.platformFee)}</Text>
                        </View>
                        <View style={styles.summaryCell}>
                          <Text style={styles.sumLabel}>RECEIVED</Text>
                          <Text style={[styles.sumVal, { color: COLORS.greenDark }]}>
                            {formatINR(g.receivedSoFar)}
                          </Text>
                        </View>
                        <View style={styles.summaryCell}>
                          <Text style={styles.sumLabel}>REMAINING</Text>
                          <Text style={[styles.sumVal, { color: COLORS.brandBlue }]}>
                            {formatINR(g.remainingUpcoming)}
                          </Text>
                        </View>
                      </View>

                      {g.milestones.length > 0 ? (
                        <View style={{ gap: SPACING.xsMd }}>
                          {g.milestones.map((m, idx) => {
                            const released = isMsReleased(m);
                            const funded = Boolean(
                              m.is_funded || (m.payment_status || '').toLowerCase() === 'payment_captured',
                            );
                            return (
                              <View key={m.id || idx} style={styles.stageRow}>
                                <View style={{ flex: 1 }}>
                                  <Text style={styles.stageTitle}>
                                    Stage {idx + 1} · {m.title}
                                  </Text>
                                  <Text style={styles.meta}>
                                    {formatINR(getMsAmount(m))}
                                    {m.due_date ? ` · Due ${formatDate(m.due_date)}` : ''}
                                  </Text>
                                </View>
                                <StatusBadge
                                  label={released ? 'Received' : funded ? 'In Escrow' : m.status || 'Awaiting'}
                                  tone={released ? 'success' : funded ? 'info' : 'warning'}
                                />
                              </View>
                            );
                          })}
                        </View>
                      ) : (
                        <View style={{ gap: SPACING.xsMd }}>
                          <View style={styles.stageRow}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.stageTitle}>Stage 1 · 30% Kickoff Advance</Text>
                              <Text style={styles.meta}>Preview estimate · Unlocks project kickoff</Text>
                            </View>
                            <Text style={styles.sumVal}>{formatINR(stage1Amt)}</Text>
                            <StatusBadge label="Preview" tone="warning" />
                          </View>
                          <View style={styles.stageRow}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.stageTitle}>Stage 2 · 70% Final Completion</Text>
                              <Text style={styles.meta}>Released after final deliverable approval</Text>
                            </View>
                            <Text style={styles.sumVal}>{formatINR(stage2Amt)}</Text>
                            <StatusBadge label="Upcoming" tone="neutral" />
                          </View>
                        </View>
                      )}

                      <SecondaryButton
                        title="Open Task Management"
                        size="sm"
                        onPress={() => navigation.navigate('TasksTab')}
                      />
                    </View>
                  );
                })
              )}
            </>
          ) : null}

          {tab === 'withdraw' ? (
            <AppCard style={{ gap: SPACING.md }}>
              <Text style={styles.heading}>Withdraw Funds</Text>
              <Text style={styles.meta}>Available balance: {formatINR(wallet.available)}</Text>
              <AppTextInput
                label="Amount (INR)"
                placeholder="e.g. 5000"
                value={wdAmount}
                onChangeText={setWdAmount}
                keyboardType="numeric"
                required
              />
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
                    <Text style={styles.meta}>
                      {wd.id} · {formatDate(wd.created_at)}
                    </Text>
                  </View>
                  <StatusBadge label={wd.status || 'processing'} tone={toneForStatus(wd.status)} />
                </AppCard>
              ))
            )
          ) : null}

          {tab === 'escrow' ? (
            <NoticeBanner
              tone="info"
              message="Active milestone escrow and 30%/70% advance schedules are tracked per quest under Task Management. Once approved by the client, funds move to your available wallet or linked bank account."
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
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text style={styles.txAmt}>{formatCurrency(tx.amount, tx.currency)}</Text>
                    <StatusBadge
                      label={tx.status || 'completed'}
                      tone={toneForStatus(tx.status || 'completed')}
                    />
                  </View>
                </AppCard>
              ))
            )
          ) : null}

          {tab === 'methods' ? (
            <AppCard style={{ gap: SPACING.md }}>
              <Text style={styles.heading}>Saved Payout Accounts ({methods.length})</Text>
              {methods.map((m) => (
                <View key={m.id} style={styles.savedRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>{m.title}</Text>
                    <Text style={styles.meta}>{m.displayValue}</Text>
                  </View>
                  <StatusBadge label={m.primary ? 'Primary' : m.status || 'Saved'} tone={m.primary ? 'primary' : 'neutral'} />
                </View>
              ))}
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
              message="Automated Form 16A & GST invoice download endpoints are not yet exposed by the backend API. Download individual seller statements from any transaction or export your summary above."
            />
          ) : null}
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: { padding: 0, paddingBottom: SPACING.xxl },
  tabRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.xsMd },
  body: { paddingHorizontal: SPACING.lg, gap: SPACING.md },
  gridRow: { flexDirection: 'row', gap: SPACING.smMd },
  actionSplit: { flexDirection: 'row', gap: SPACING.sm },
  payoutBanner: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: SPACING.lg,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    ...SHADOWS.sm,
  },
  payoutBannerHead: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  bankIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payoutTitle: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary },
  payoutSub: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 1 },
  payoutMetaGrid: { flexDirection: 'row', gap: SPACING.md },
  metaCol: { flex: 1, gap: 2 },
  metaLabel: { fontSize: 11, color: COLORS.textSecondary },
  metaVal: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  label: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  chipRow: { flexDirection: 'row', gap: SPACING.sm },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
    borderColor: COLORS.figmaBorderSubtle,
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.borderSoft,
  },
  txTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  txAmt: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  txAmtPositive: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.greenDark },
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
  summaryCell: { minWidth: '42%' },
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

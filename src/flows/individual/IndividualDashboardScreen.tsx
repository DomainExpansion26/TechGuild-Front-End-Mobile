import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Bell, Briefcase, FileText, IndianRupee, Star, ShieldCheck, Compass } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  EmptyState,
  IconButton,
  LoadingView,
  MetricCard,
  ScreenContainer,
  ScreenHeader,
  SectionHeader,
  StatusBadge,
  TipBanner,
  TrustCard,
  toneForStatus,
} from '../../components';
import { TRUST_MILESTONES_INFO } from '../../constants/ranks';
import { useAuth } from '../../context/AuthContext';
import { billingApi, profileApi, questsApi, taskManagementApi } from '../../services/api/modules';
import { IndividualProfile, Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { extractQuestBudget, formatINR } from '../../utils';

export const IndividualDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [points, setPoints] = useState(0);
  const [profile, setProfile] = useState<IndividualProfile | null>(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [activeQuestsCount, setActiveQuestsCount] = useState(0);
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [recommendedQuests, setRecommendedQuests] = useState<Quest[]>([]);
  const [myActiveQuests, setMyActiveQuests] = useState<Quest[]>([]);
  const [recentActivity, setRecentActivity] = useState<Array<{ title: string; subtitle?: string }>>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    const [ptsRes, profRes, summaryRes, walletRes, workRes] = await Promise.allSettled([
      profileApi.getPoints(),
      profileApi.getMyProfile(),
      questsApi.getBoardSummary(),
      billingApi.getWallet(),
      taskManagementApi.getMyWork(),
    ]);

    if (ptsRes.status === 'fulfilled') {
      const p = Number(ptsRes.value?.points ?? ptsRes.value?.trust_points ?? 0);
      setPoints(Number.isFinite(p) ? p : 0);
    }
    if (profRes.status === 'fulfilled') {
      setProfile(profRes.value.individual);
    }
    if (summaryRes.status === 'fulfilled' && summaryRes.value) {
      const s = summaryRes.value as Record<string, unknown>;
      setActiveQuestsCount(Number(s.active_quests_count ?? s.active_quests ?? 0));
      setApplicationsCount(Number(s.applied_count ?? s.applications_sent ?? 0));
      setReviewsCount(Number(s.reviews_count ?? 0));
      const rec = Array.isArray(s.recommended_quests) ? (s.recommended_quests as Quest[]) : [];
      setRecommendedQuests(rec.slice(0, 4));
      const acts = Array.isArray(s.recent_activity)
        ? (s.recent_activity as Array<{ title?: string; description?: string; message?: string }>)
            .slice(0, 4)
            .map((a) => ({
              title: String(a.title ?? a.message ?? 'Activity'),
              subtitle: typeof a.description === 'string' ? a.description : undefined,
            }))
        : [];
      setRecentActivity(acts);
    }
    if (walletRes.status === 'fulfilled' && walletRes.value) {
      const earned = Number(
        walletRes.value.total_earned ?? walletRes.value.available_balance ?? walletRes.value.balance ?? 0,
      );
      setWalletBalance(Number.isFinite(earned) ? earned : 0);
    }
    if (workRes.status === 'fulfilled' && workRes.value) {
      const w = workRes.value as { quests?: Quest[]; data?: Quest[] } | Quest[];
      const list = Array.isArray(w) ? w : w.quests || w.data || [];
      setMyActiveQuests(list.slice(0, 3));
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const profileStepsDone = [
    Boolean(profile?.bio || profile?.city),
    Boolean(profile?.headline),
    Boolean(profile?.skills && profile.skills.length > 0),
    Boolean(profile?.portfolio_url || profile?.resume_url),
  ].filter(Boolean).length;
  const completionPct = Math.round((profileStepsDone / 4) * 100);

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title={`Hi, ${user?.first_name || user?.name?.split(' ')[0] || 'Builder'}`}
        subtitle="Freelancer Dashboard"
        onMenu={() => navigation.getParent?.()?.openDrawer?.()}
        right={
          <IconButton
            icon={<Bell size={22} color={COLORS.textHeading} />}
            onPress={() => navigation.navigate('Notifications')}
            accessibilityLabel="Notifications"
          />
        }
      />

      {loading ? (
        <LoadingView text="Loading your dashboard..." />
      ) : (
        <View style={styles.body}>
          <TrustCard
            points={points}
            verified={Boolean(profile?.is_verified)}
            onPressHistory={() => setHistoryOpen(true)}
          />

          <View style={styles.gridRow}>
            <MetricCard
              label="Active Quests"
              value={activeQuestsCount}
              icon={<Briefcase size={16} color={COLORS.brandBlue} />}
              onPress={() => navigation.navigate('TasksTab')}
            />
            <MetricCard
              label="Applications Sent"
              value={applicationsCount}
              icon={<FileText size={16} color={COLORS.purpleAccent} />}
              accentColor={COLORS.purpleAccent}
              onPress={() => navigation.navigate('MyApplications')}
            />
          </View>

          <View style={styles.gridRow}>
            <MetricCard
              label="Total Earnings"
              value={formatINR(walletBalance)}
              icon={<IndianRupee size={16} color={COLORS.success} />}
              accentColor={COLORS.success}
              onPress={() => navigation.navigate('IndividualFinance')}
            />
            <MetricCard
              label="Total Reviews"
              value={reviewsCount}
              icon={<Star size={16} color={COLORS.warning} />}
              accentColor={COLORS.warning}
              onPress={() => navigation.navigate('Reviews')}
            />
          </View>

          {completionPct < 100 ? (
            <TipBanner
              title={`Profile ${completionPct}% complete`}
              message="Complete your Guild Card wizard to unlock +20 Trust Points and stronger quest matches."
              actionLabel="Complete Profile"
              onAction={() => navigation.navigate('IndividualProfileWizard')}
            />
          ) : null}

          {!profile?.is_verified ? (
            <AppCard
              style={styles.verifyCard}
              onPress={() => navigation.navigate('IndividualVerification')}
            >
              <View style={styles.verifyRow}>
                <ShieldCheck size={22} color={COLORS.brandBlue} />
                <View style={styles.flex}>
                  <Text style={styles.verifyTitle}>Verify Your Identity (KYC)</Text>
                  <Text style={styles.verifySub}>Earn +40 TP and enable instant trust badges.</Text>
                </View>
              </View>
            </AppCard>
          ) : null}

          <SectionHeader
            title="My Active Quests"
            actionLabel="Manage"
            onAction={() => navigation.navigate('TasksTab')}
          />
          {myActiveQuests.length === 0 ? (
            <EmptyState
              title="No active quests yet"
              message="Accepted quests will appear here so you can manage milestones."
              actionLabel="Browse Quests"
              onAction={() => navigation.navigate('QuestBoardTab')}
            />
          ) : (
            <View style={styles.stack}>
              {myActiveQuests.map((q) => (
                <AppCard key={q.quest_id || q.id} onPress={() => navigation.navigate('TasksTab')}>
                  <View style={styles.questTop}>
                    <Text style={styles.questTitle} numberOfLines={2}>
                      {q.title}
                    </Text>
                    <StatusBadge label={q.status || 'active'} tone={toneForStatus(q.status || 'active')} />
                  </View>
                  <Text style={styles.questBudget}>{extractQuestBudget(q)}</Text>
                </AppCard>
              ))}
            </View>
          )}

          <SectionHeader
            title="Recommended Quests"
            actionLabel="Explore All"
            onAction={() => navigation.navigate('QuestBoardTab')}
          />
          {recommendedQuests.length === 0 ? (
            <EmptyState
              title="No quest recommendations yet"
              message="Browse open quests to submit proposals and start building your reputation."
              actionLabel="Browse Quests"
              icon={<Compass size={26} color={COLORS.brandBlue} />}
              onAction={() => navigation.navigate('QuestBoardTab')}
            />
          ) : (
            <View style={styles.stack}>
              {recommendedQuests.map((q) => (
                <AppCard
                  key={q.id}
                  onPress={() => navigation.navigate('QuestDetail', { questId: q.id, quest: q })}
                >
                  <View style={styles.questTop}>
                    <Text style={styles.questTitle} numberOfLines={2}>
                      {q.title}
                    </Text>
                    <StatusBadge label={q.status || 'open'} tone={toneForStatus(q.status)} />
                  </View>
                  <Text style={styles.questBudget}>{extractQuestBudget(q)}</Text>
                </AppCard>
              ))}
            </View>
          )}

          <SectionHeader title="Recent Activity" />
          {recentActivity.length === 0 ? (
            <EmptyState
              title="No recent activity"
              message="Activity from quest applications, milestones, and payouts will appear here."
            />
          ) : (
            <AppCard style={styles.stackSm}>
              {recentActivity.map((act, idx) => (
                <View key={`${act.title}-${idx}`} style={styles.activityRow}>
                  <View style={styles.dot} />
                  <View style={styles.flex}>
                    <Text style={styles.actTitle}>{act.title}</Text>
                    {act.subtitle ? <Text style={styles.actSub}>{act.subtitle}</Text> : null}
                  </View>
                </View>
              ))}
            </AppCard>
          )}
        </View>
      )}

      <AppModal
        visible={historyOpen}
        title="Trust Points Breakdown"
        onClose={() => setHistoryOpen(false)}
      >
        <Text style={styles.modalIntro}>
          Current balance: <Text style={styles.bold}>{points} TP</Text>. Earn Trust Points across these milestones:
        </Text>
        <View style={styles.stackSm}>
          {TRUST_MILESTONES_INFO.map((m) => (
            <View key={m.label} style={styles.milestoneRow}>
              <View style={styles.flex}>
                <Text style={styles.msLabel}>{m.label}</Text>
                <Text style={styles.msDesc}>{m.description}</Text>
              </View>
              <Text style={styles.msPts}>+{m.points} TP</Text>
            </View>
          ))}
        </View>
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  flex: { flex: 1 },
  gridRow: { flexDirection: 'row', gap: SPACING.md },
  verifyCard: { backgroundColor: COLORS.iceBlue, borderColor: COLORS.borderBlue },
  verifyRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  verifyTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.deepNavy },
  verifySub: { fontSize: FONT_SIZE.xs, color: COLORS.textBody, marginTop: 2 },
  stack: { gap: SPACING.md },
  stackSm: { gap: SPACING.sm },
  questTop: { flexDirection: 'row', justifyContent: 'space-between', gap: SPACING.sm, alignItems: 'flex-start' },
  questTitle: { flex: 1, fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  questBudget: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.brandBlue, marginTop: SPACING.xs },
  activityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm, paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.brandBlue, marginTop: 6 },
  actTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium, color: COLORS.textHeading },
  actSub: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  modalIntro: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, marginBottom: SPACING.md },
  bold: { fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.borderSoft,
    gap: SPACING.md,
  },
  msLabel: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  msDesc: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  msPts: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.brandBlue,
    backgroundColor: COLORS.softBlue,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
});

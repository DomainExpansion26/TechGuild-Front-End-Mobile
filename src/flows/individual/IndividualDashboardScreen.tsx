import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import {
  Briefcase,
  ClipboardList,
  Clock,
  Compass,
  FileText,
  IndianRupee,
  Shield,
  Star,
  User,
  Zap,
} from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  DashboardHeroCard,
  FigmaMetricCard,
  FigmaTipBanner,
  FigmaTopBar,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
  StatusBadge,
  TrustPointsCard,
  toneForStatus,
} from '../../components';
import { TRUST_MILESTONES_INFO } from '../../constants/ranks';
import { useAuth } from '../../context/AuthContext';
import { billingApi, profileApi, questsApi, taskManagementApi } from '../../services/api/modules';
import { useAppSelector } from '../../store';
import { IndividualProfile, Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import { extractQuestBudget, formatINR } from '../../utils';

export const IndividualDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useAuth();
  const unreadCount = useAppSelector(
    (s) => s.notifications.items.filter((n) => !n.read).length,
  );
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

  const basicDone = Boolean(profile?.bio || profile?.city || profile?.headline);
  const skillsDone = Boolean(profile?.skills && profile.skills.length > 0);
  const portfolioDone = Boolean(profile?.portfolio_url || profile?.resume_url);
  const kycDone = Boolean(profile?.is_verified);
  const completedSteps = [basicDone, skillsDone, portfolioDone, kycDone].filter(Boolean).length;

  const firstName = user?.first_name || user?.name?.split(' ')[0] || 'Builder';
  const fullName =
    user?.name ||
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
    user?.email ||
    firstName;

  const heroSteps = [
    {
      label: 'Basic Info',
      icon: User,
      done: basicDone,
      onPress: () => navigation.navigate('IndividualProfileWizard'),
    },
    {
      label: 'Add Skills',
      icon: Zap,
      done: skillsDone,
      onPress: () => navigation.navigate('IndividualProfileWizard'),
    },
    {
      label: 'Add Portfolio',
      icon: Briefcase,
      done: portfolioDone,
      onPress: () => navigation.navigate('IndividualProfileWizard'),
    },
    {
      label: 'Verify Identity',
      icon: Shield,
      done: kycDone,
      onPress: () => navigation.navigate('IndividualVerification'),
    },
  ];

  return (
    <ScreenContainer
      scroll
      style={{ backgroundColor: COLORS.figmaBg }}
      contentStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <FigmaTopBar
        onMenu={() => navigation.getParent?.()?.openDrawer?.()}
        onNotifications={() => navigation.navigate('Notifications')}
        onMessages={() => navigation.navigate('MessagesTab')}
        onProfile={() => navigation.navigate('IndividualProfile')}
        unreadCount={unreadCount}
        userName={fullName}
        onSubmitSearch={(q) => navigation.navigate('QuestBoardTab', q ? { initialQuery: q } : undefined)}
      />

      {loading ? (
        <LoadingView text="Loading your dashboard..." />
      ) : (
        <View style={styles.body}>
          <DashboardHeroCard
            title={`Welcome to\nTechGuild, ${firstName}!`}
            completedCount={completedSteps}
            totalCount={4}
            steps={heroSteps}
            ctaLabel={completedSteps >= 4 ? 'View\nprofile' : 'Complete\nprofile'}
            onPressCta={() =>
              navigation.navigate(
                completedSteps >= 4 ? 'IndividualProfile' : 'IndividualProfileWizard',
              )
            }
          />

          <TrustPointsCard
            points={points}
            verified={kycDone}
            statusLabel={
              kycDone
                ? 'Identity Verified'
                : user?.email_verified === false
                ? 'Profile Active'
                : 'Email Verified'
            }
            onPressHistory={() => setHistoryOpen(true)}
          />

          <View style={styles.gridRow}>
            <FigmaMetricCard
              label="Active Quests"
              value={activeQuestsCount}
              subtitle={
                activeQuestsCount > 0
                  ? 'Projects currently in progress'
                  : "You don't have any active projects yet"
              }
              icon={<ClipboardList size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('TasksTab')}
            />
            <FigmaMetricCard
              label="Application Sent"
              value={applicationsCount}
              subtitle={
                applicationsCount > 0
                  ? 'View & track submitted proposals'
                  : "You haven't sent any proposals yet"
              }
              icon={<FileText size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('MyApplications')}
            />
          </View>

          <View style={styles.gridRow}>
            <FigmaMetricCard
              label="Total Earnings"
              value={formatINR(walletBalance)}
              subtitle={
                walletBalance > 0
                  ? 'Settled directly to bank account'
                  : 'Your earnings will appear here once you start working'
              }
              icon={<IndianRupee size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('IndividualFinance')}
            />
            <FigmaMetricCard
              label="Total Reviews"
              value={reviewsCount}
              subtitle={
                reviewsCount > 0
                  ? 'Verified ratings from clients'
                  : 'Reviews from clients will appear here'
              }
              icon={<Star size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('Reviews')}
            />
          </View>

          {/* Recent Activity + Active Quests / Browse Quests Card matching Figma 1:2032 */}
          <View style={styles.activityCard}>
            <Text style={styles.activityHeading}>Recent Activity</Text>

            {recentActivity.length === 0 ? (
              <View style={styles.activityEmpty}>
                <Clock size={30} color={COLORS.textMuted} />
                <Text style={styles.activityEmptyTitle}>No recent activity</Text>
                <Text style={styles.activityEmptySub}>Your activity will appear here.</Text>
              </View>
            ) : (
              <View style={styles.stackSm}>
                {recentActivity.map((act, idx) => (
                  <View key={`${act.title}-${idx}`} style={styles.activityRow}>
                    <View style={styles.dot} />
                    <View style={styles.flex}>
                      <Text style={styles.actTitle}>{act.title}</Text>
                      {act.subtitle ? <Text style={styles.actSub}>{act.subtitle}</Text> : null}
                    </View>
                  </View>
                ))}
              </View>
            )}

            {myActiveQuests.length === 0 ? (
              <View style={styles.nestedQuestEmpty}>
                <ClipboardList size={24} color={COLORS.textMuted} />
                <Text style={styles.nestedEmptyTitle}>No Quests yet</Text>
                <Text style={styles.nestedEmptySub}>
                  Browse projects that match your skills and send your first proposal.
                </Text>
                <PrimaryButton
                  title="Browse Quests"
                  onPress={() => navigation.navigate('QuestBoardTab')}
                  style={styles.browseBtn}
                />
              </View>
            ) : (
              <View style={styles.stackSm}>
                {myActiveQuests.map((q) => (
                  <AppCard
                    key={q.quest_id || q.id}
                    style={styles.activeQuestRow}
                    onPress={() => navigation.navigate('TasksTab')}
                  >
                    <View style={styles.questTop}>
                      <Text style={styles.questTitle} numberOfLines={2}>
                        {q.title}
                      </Text>
                      <StatusBadge
                        label={q.status || 'active'}
                        tone={toneForStatus(q.status || 'active')}
                      />
                    </View>
                    <Text style={styles.questBudget}>{extractQuestBudget(q)}</Text>
                  </AppCard>
                ))}
              </View>
            )}
          </View>

          {recommendedQuests.length > 0 ? (
            <>
              <SectionHeader
                title="Recommended Quests"
                actionLabel="Explore All"
                onAction={() => navigation.navigate('QuestBoardTab')}
                style={{ marginTop: SPACING.xs }}
              />
              <View style={styles.stack}>
                {recommendedQuests.map((q) => (
                  <AppCard
                    key={q.id}
                    onPress={() => navigation.navigate('QuestDetail', { questId: q.id, quest: q })}
                  >
                    <View style={styles.questTop}>
                      <View style={styles.recIcon}>
                        <Compass size={16} color={COLORS.blue} />
                      </View>
                      <Text style={styles.questTitle} numberOfLines={2}>
                        {q.title}
                      </Text>
                      <StatusBadge label={q.status || 'open'} tone={toneForStatus(q.status)} />
                    </View>
                    <Text style={styles.questBudget}>{extractQuestBudget(q)}</Text>
                  </AppCard>
                ))}
              </View>
            </>
          ) : null}

          <FigmaTipBanner
            message="Freelancers who complete their profiles and get verified are 5x more likely to get hired."
            actionLabel={completedSteps >= 4 ? 'View Rank' : 'Complete Your Profile'}
            onAction={() =>
              navigation.navigate(
                completedSteps >= 4 ? 'RankProgression' : 'IndividualProfileWizard',
              )
            }
          />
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
  scrollContent: {
    padding: 0,
    paddingBottom: SPACING.xxl,
  },
  body: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
    gap: SPACING.md,
  },
  flex: { flex: 1 },
  gridRow: {
    flexDirection: 'row',
    gap: SPACING.smMd,
  },
  activityCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: SPACING.lg,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    ...SHADOWS.sm,
  },
  activityHeading: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textPrimary,
  },
  activityEmpty: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    gap: 6,
  },
  activityEmptyTitle: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textPrimary,
  },
  activityEmptySub: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textPlaceholder,
  },
  nestedQuestEmpty: {
    borderWidth: 1.5,
    borderColor: COLORS.figmaBorderSubtle,
    borderRadius: RADIUS.xlMd,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  nestedEmptyTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textPrimary,
  },
  nestedEmptySub: {
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
    color: COLORS.textGrayMuted,
    textAlign: 'center',
  },
  browseBtn: {
    backgroundColor: COLORS.blue,
    borderRadius: RADIUS.xlMd,
    marginTop: 4,
    shadowOpacity: 0,
    elevation: 0,
  },
  activeQuestRow: {
    padding: SPACING.md,
    backgroundColor: COLORS.slate50,
    elevation: 0,
    shadowOpacity: 0,
  },
  stack: { gap: SPACING.md },
  stackSm: { gap: SPACING.sm },
  questTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    alignItems: 'flex-start',
  },
  recIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questTitle: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
  },
  questBudget: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.blue,
    marginTop: SPACING.xs,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    paddingVertical: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.blue,
    marginTop: 6,
  },
  actTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textHeading,
  },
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

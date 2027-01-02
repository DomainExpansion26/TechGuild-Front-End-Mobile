import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileText,
  HelpCircle,
  IndianRupee,
  PlusCircle,
  Shield,
  SlidersHorizontal,
} from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  Chip,
  DashboardHeroCard,
  FigmaMetricCard,
  FigmaTipBanner,
  FigmaTopBar,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  TrustPointsCard,
  toneForStatus,
} from '../../components';
import { SERVICE_CATEGORIES } from '../../constants/strings';
import { TRUST_MILESTONES_INFO } from '../../constants/ranks';
import { useAuth } from '../../context/AuthContext';
import { profileApi, taskManagementApi } from '../../services/api/modules';
import { useAppSelector } from '../../store';
import { ClientProfile, Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import { formatINR } from '../../utils';

export const ClientDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useAuth();
  const unreadCount = useAppSelector(
    (s) => s.notifications.items.filter((n) => !n.read).length,
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [points, setPoints] = useState(0);
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [metrics, setMetrics] = useState({ active: 0, applications: 0, spent: 0, completed: 0 });
  const [activeQuests, setActiveQuests] = useState<Quest[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [budgetGuideOpen, setBudgetGuideOpen] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const [ptsRes, profRes, mRes, aqRes] = await Promise.allSettled([
      profileApi.getPoints(),
      profileApi.getMyProfile(),
      taskManagementApi.getClientTaskManagementMetrics(),
      taskManagementApi.getClientActiveQuests(),
    ]);
    if (ptsRes.status === 'fulfilled') {
      setPoints(Number(ptsRes.value?.points ?? ptsRes.value?.trust_points ?? 0));
    }
    if (profRes.status === 'fulfilled') {
      setProfile(profRes.value.client);
    }
    if (mRes.status === 'fulfilled' && mRes.value && typeof mRes.value === 'object') {
      const m = mRes.value as Record<string, unknown>;
      setMetrics({
        active: Number(m.active_quests ?? m.ACTIVE_QUEST ?? 0),
        applications: Number(m.applications_received ?? m.pending_reviews ?? m.PENDING_REVIEWS ?? 0),
        spent: Number(m.total_spent ?? 0),
        completed: Number(m.completed_projects ?? m.completed_quests ?? 0),
      });
    }
    if (aqRes.status === 'fulfilled' && aqRes.value) {
      const v = aqRes.value as { quests?: Quest[]; active_quests?: Quest[]; data?: Quest[] } | Quest[];
      const list = Array.isArray(v) ? v : v.quests || v.active_quests || v.data || [];
      setActiveQuests(list.slice(0, 3));
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const companyDone = Boolean(profile?.company_name);
  const prefsDone = Boolean(profile?.budget_range || profile?.team_size || profile?.project_types);
  const questDone = metrics.active > 0 || metrics.completed > 0 || activeQuests.length > 0;
  const kycDone = Boolean(profile?.is_verified || profile?.identity_verified);
  const completedSteps = [companyDone, prefsDone, questDone, kycDone].filter(Boolean).length;
  const greetingName = profile?.company_name || user?.first_name || user?.name?.split(' ')[0] || 'Client';

  const heroSteps = [
    {
      label: 'Company Info',
      icon: Building2,
      done: companyDone,
      onPress: () => navigation.navigate('ClientProfileWizard'),
    },
    {
      label: 'Hiring Needs',
      icon: SlidersHorizontal,
      done: prefsDone,
      onPress: () => navigation.navigate('ClientProfileWizard'),
    },
    {
      label: 'Post Quest',
      icon: Briefcase,
      done: questDone,
      onPress: () => navigation.navigate('CreateQuestWizard'),
    },
    {
      label: 'Verify Business',
      icon: Shield,
      done: kycDone,
      onPress: () => navigation.navigate('VerificationHub'),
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
        onProfile={() => navigation.navigate('ClientProfile')}
        unreadCount={unreadCount}
        userName={greetingName}
        searchPlaceholder="Search quests, talent or applications..."
        onSubmitSearch={() => navigation.navigate('QuestBoardTab')}
      />

      {loading ? (
        <LoadingView text="Loading dashboard..." />
      ) : (
        <View style={styles.body}>
          <DashboardHeroCard
            title={`Welcome to\nTechGuild, ${greetingName}!`}
            subtitle="Set up your workspace to hire faster"
            description="Complete these steps to attract verified freelancers and parties."
            completedCount={completedSteps}
            totalCount={4}
            steps={heroSteps}
            ctaLabel={completedSteps >= 4 ? 'Post a\nQuest' : 'Complete\nprofile'}
            onPressCta={() =>
              navigation.navigate(
                completedSteps >= 4 ? 'CreateQuestWizard' : 'ClientProfileWizard',
              )
            }
          />

          <TrustPointsCard
            points={points}
            verified={kycDone}
            statusLabel={kycDone ? 'Business Verified' : 'Email Verified'}
            description="Trust Points rise as you verify your company, publish clear quests, and complete milestone payouts."
            onPressHistory={() => setHistoryOpen(true)}
          />

          <View style={styles.gridRow}>
            <FigmaMetricCard
              label="Active Quests"
              value={metrics.active}
              subtitle={metrics.active > 0 ? 'Ongoing quests in progress' : "You don't have any active quests yet"}
              icon={<ClipboardList size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('ClientActiveQuests')}
            />
            <FigmaMetricCard
              label="Applications"
              value={metrics.applications}
              subtitle={
                metrics.applications > 0
                  ? 'Proposals awaiting review'
                  : 'Incoming proposals will appear here'
              }
              icon={<FileText size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('ClientApplications')}
            />
          </View>
          <View style={styles.gridRow}>
            <FigmaMetricCard
              label="Total Spent"
              value={formatINR(metrics.spent)}
              subtitle={metrics.spent > 0 ? 'Paid across quest milestones' : 'Your spending summary appears here'}
              icon={<IndianRupee size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('ClientFinance')}
            />
            <FigmaMetricCard
              label="Completed"
              value={metrics.completed}
              subtitle={
                metrics.completed > 0
                  ? 'Successfully delivered quests'
                  : 'Completed quests appear here'
              }
              icon={<CheckCircle2 size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('ClientActiveQuests')}
            />
          </View>

          <View style={styles.ctaCard}>
            <Text style={styles.ctaTitle}>Post your next quest</Text>
            <Text style={styles.ctaSub}>
              Define scope, payment schedule (milestone or 30% advance + 70% completion), and timeline to hire verified talent.
            </Text>
            <PrimaryButton
              title="Create Quest"
              icon={<PlusCircle size={18} color={COLORS.white} />}
              onPress={() => navigation.navigate('CreateQuestWizard')}
              style={styles.ctaBtn}
            />
          </View>

          <SectionHeader
            title="Service Categories"
            actionLabel="View All"
            onAction={() => setCategoriesOpen(true)}
            style={{ marginTop: SPACING.xs }}
          />
          <View style={styles.chipWrap}>
            {SERVICE_CATEGORIES.slice(0, 6).map((cat) => (
              <Chip
                key={cat}
                label={cat}
                onPress={() => navigation.navigate('CreateQuestWizard', { category: cat })}
              />
            ))}
          </View>

          {activeQuests.length > 0 ? (
            <>
              <SectionHeader
                title="Active Quests"
                actionLabel="View All"
                onAction={() => navigation.navigate('ClientActiveQuests')}
                style={{ marginTop: SPACING.xs }}
              />
              <View style={styles.stackSm}>
                {activeQuests.map((q) => (
                  <AppCard
                    key={q.id}
                    onPress={() =>
                      navigation.navigate('ClientQuestDashboard', { questId: q.id, questTitle: q.title })
                    }
                  >
                    <View style={styles.modalRow}>
                      <Text style={[styles.modalLabel, { flex: 1, fontWeight: FONT_WEIGHT.bold }]} numberOfLines={1}>
                        {q.title}
                      </Text>
                      <StatusBadge label={q.status || 'active'} tone={toneForStatus(q.status || 'active')} />
                    </View>
                  </AppCard>
                ))}
              </View>
            </>
          ) : null}

          <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
            <SecondaryButton
              title="Budget Guide"
              icon={<IndianRupee size={15} color={COLORS.blue} />}
              onPress={() => setBudgetGuideOpen(true)}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
            <SecondaryButton
              title="Help & Support"
              icon={<HelpCircle size={15} color={COLORS.blue} />}
              onPress={() => navigation.navigate('HelpSupport', { role: 'client' })}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
          </View>

          <AppCard style={styles.howCard}>
            <Text style={styles.howTitle}>How It Works</Text>
            <Text style={styles.step}>1. Post a quest with clear deliverables and budget.</Text>
            <Text style={styles.step}>2. Review proposals and accept the best freelancer or party.</Text>
            <Text style={styles.step}>3. Fund milestones or 30% kickoff advance securely and approve completion.</Text>
          </AppCard>

          <FigmaTipBanner
            message="Verified companies receive higher-ranked proposals and faster quest starts."
            actionLabel={companyDone ? 'Verify Business' : 'Setup Profile'}
            onAction={() =>
              navigation.navigate(companyDone ? 'VerificationHub' : 'ClientProfileWizard')
            }
          />
        </View>
      )}

      <AppModal visible={historyOpen} title="Trust Points History" onClose={() => setHistoryOpen(false)}>
        {TRUST_MILESTONES_INFO.map((m) => (
          <View key={m.label} style={styles.modalRow}>
            <Text style={styles.modalLabel}>{m.label}</Text>
            <Text style={styles.modalPts}>+{m.points} TP</Text>
          </View>
        ))}
      </AppModal>

      <AppModal visible={categoriesOpen} title="All Service Categories" onClose={() => setCategoriesOpen(false)}>
        <View style={styles.chipWrap}>
          {SERVICE_CATEGORIES.map((c) => (
            <Chip
              key={c}
              label={c}
              onPress={() => {
                setCategoriesOpen(false);
                navigation.navigate('CreateQuestWizard', { category: c });
              }}
            />
          ))}
        </View>
      </AppModal>

      <AppModal visible={budgetGuideOpen} title="Quest Budget Guide" onClose={() => setBudgetGuideOpen(false)}>
        <View style={{ gap: SPACING.sm }}>
          <Text style={styles.step}>• Small Fixes / Landing Pages: ₹5,000 – ₹25,000</Text>
          <Text style={styles.step}>• Feature Builds / UI Kits: ₹25,000 – ₹1,00,000</Text>
          <Text style={styles.step}>• Full Web or Mobile Apps: ₹1,00,000 – ₹5,00,000+</Text>
          <Text style={styles.step}>• Multi-skill / Enterprise Quests: ₹5,00,000+</Text>
          <PrimaryButton
            title="Open Escrow & Finance"
            onPress={() => {
              setBudgetGuideOpen(false);
              navigation.navigate('ClientFinance');
            }}
            style={{ marginTop: SPACING.sm }}
          />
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
  gridRow: { flexDirection: 'row', gap: SPACING.smMd },
  stackSm: { gap: SPACING.sm },
  ctaCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    ...SHADOWS.sm,
  },
  ctaTitle: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary },
  ctaSub: { fontSize: FONT_SIZE.xs, color: COLORS.textGrayMuted, marginTop: 4, lineHeight: 18 },
  ctaBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.blue,
    borderRadius: RADIUS.xlMd,
    shadowOpacity: 0,
    elevation: 0,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  howCard: { gap: SPACING.xsMd, borderRadius: 18, borderColor: COLORS.figmaBorderSubtle },
  howTitle: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary, marginBottom: 2 },
  step: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: COLORS.borderSoft },
  modalLabel: { fontSize: FONT_SIZE.sm, color: COLORS.textHeading },
  modalPts: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
});

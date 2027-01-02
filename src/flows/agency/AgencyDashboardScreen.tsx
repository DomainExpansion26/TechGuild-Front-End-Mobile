import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import {
  Briefcase,
  Building2,
  ClipboardList,
  Clock,
  FileText,
  IndianRupee,
  Settings,
  Shield,
  Star,
  Zap,
} from 'lucide-react-native';
import {
  AppModal,
  DashboardHeroCard,
  FigmaMetricCard,
  FigmaTipBanner,
  FigmaTopBar,
  LoadingView,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  SecondaryButton,
  TrustPointsCard,
} from '../../components';
import { TRUST_MILESTONES_INFO } from '../../constants/ranks';
import { useAuth } from '../../context/AuthContext';
import { billingApi, profileApi, questsApi, verificationApi } from '../../services/api/modules';
import { useAppSelector } from '../../store';
import { AgencyProfile } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import { formatINR } from '../../utils';

/**
 * Agency Dashboard matching Figma node `1:24505` ("Dashboard (Agency)").
 * Hydrates live agency profile, trust points, verification status, quest summary, and wallet where available.
 */
export const AgencyDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, role } = useAuth();
  const unreadCount = useAppSelector(
    (s) => s.notifications.items.filter((n) => !n.read).length,
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState<AgencyProfile | null>(null);
  const [points, setPoints] = useState(0);
  const [kycVerified, setKycVerified] = useState(false);
  const [activeQuests, setActiveQuests] = useState(0);
  const [applicationsSent, setApplicationsSent] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [historyOpen, setHistoryOpen] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const [profRes, ptsRes, verRes, sumRes, walletRes] = await Promise.allSettled([
      profileApi.getMyProfile(),
      profileApi.getPoints(),
      verificationApi.getStatus(),
      questsApi.getBoardSummary(),
      billingApi.getWallet(),
    ]);
    if (profRes.status === 'fulfilled') {
      setProfile(profRes.value.agency);
    }
    if (ptsRes.status === 'fulfilled') {
      setPoints(Number(ptsRes.value?.points ?? ptsRes.value?.trust_points ?? 0));
    }
    if (verRes.status === 'fulfilled' && verRes.value) {
      const st = String(verRes.value.status ?? verRes.value.verification_status ?? '').toLowerCase();
      setKycVerified(Boolean(verRes.value.is_verified || verRes.value.verified || st === 'verified' || st === 'approved'));
    }
    if (sumRes.status === 'fulfilled' && sumRes.value) {
      const s = sumRes.value as Record<string, unknown>;
      setActiveQuests(Number(s.active_quests_count ?? s.active_quests ?? 0));
      setApplicationsSent(Number(s.applied_count ?? s.applications_sent ?? 0));
      setReviewsCount(Number(s.reviews_count ?? 0));
    }
    if (walletRes.status === 'fulfilled' && walletRes.value) {
      setTotalEarnings(Number(walletRes.value.total_earned ?? walletRes.value.available_balance ?? 0));
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const infoDone = Boolean(profile?.agency_name && profile?.description);
  const servicesDone = Boolean(profile?.services_offered && profile.services_offered.length > 0);
  const portfolioDone = Boolean(profile?.website_url || profile?.logo_url);
  const completedSteps = [infoDone, servicesDone, portfolioDone, kycVerified].filter(Boolean).length;

  const agencyName = profile?.agency_name || user?.name || user?.email?.split('@')[0] || 'Agency';

  const heroSteps = [
    { label: 'Agency Info', icon: Building2, done: infoDone, onPress: () => navigation.navigate('AgencyProfileWizard') },
    { label: 'Services', icon: Zap, done: servicesDone, onPress: () => navigation.navigate('AgencyProfileWizard') },
    { label: 'Logo & Web', icon: Briefcase, done: portfolioDone, onPress: () => navigation.navigate('AgencyProfile') },
    { label: 'Verify KYC', icon: Shield, done: kycVerified, onPress: () => navigation.navigate('AgencyVerification') },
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
        onMessages={() => navigation.navigate('Messages')}
        onProfile={() => navigation.navigate('AgencyProfile')}
        unreadCount={unreadCount}
        userName={agencyName}
        searchPlaceholder="Search for Clients, projects or freelancers.."
        onSubmitSearch={(q) => navigation.navigate('QuestBoardTab', q ? { initialQuery: q } : undefined)}
      />

      {loading ? (
        <LoadingView text="Loading agency dashboard..." />
      ) : (
        <View style={styles.body}>
          <DashboardHeroCard
            title={`Welcome\n${agencyName}!`}
            subtitle="Complete your profile to stand out"
            description="We're glad you're here. Complete a few steps to start getting hired."
            completedCount={completedSteps}
            totalCount={4}
            steps={heroSteps}
            ctaLabel={completedSteps >= 4 ? 'View\nprofile' : 'Complete\nprofile'}
            onPressCta={() =>
              navigation.navigate(completedSteps >= 4 ? 'AgencyProfile' : 'AgencyProfileWizard')
            }
          />

          <TrustPointsCard
            points={points}
            verified={kycVerified}
            statusLabel={kycVerified ? 'Business Verified' : 'Email Verified'}
            onPressHistory={() => setHistoryOpen(true)}
          />

          <View style={styles.gridRow}>
            <FigmaMetricCard
              label="Active Quests"
              value={activeQuests}
              subtitle={activeQuests > 0 ? 'Projects in progress' : "You don't have any active projects yet"}
              icon={<ClipboardList size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('QuestBoardTab')}
            />
            <FigmaMetricCard
              label="Application Sent"
              value={applicationsSent}
              subtitle={applicationsSent > 0 ? 'Track submitted proposals' : "You haven't sent any proposals yet"}
              icon={<FileText size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('MyApplications')}
            />
          </View>

          <View style={styles.gridRow}>
            <FigmaMetricCard
              label="Total Earnings"
              value={formatINR(totalEarnings)}
              subtitle={totalEarnings > 0 ? 'Settled agency earnings' : 'Your earnings will appear here once you start working'}
              icon={<IndianRupee size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('AgencyPayments')}
            />
            <FigmaMetricCard
              label="Total Reviews"
              value={reviewsCount}
              subtitle={reviewsCount > 0 ? 'Verified client ratings' : 'Reviews from clients will appear here'}
              icon={<Star size={18} color={COLORS.slate500} />}
              onPress={() => navigation.navigate('Reviews')}
            />
          </View>

          <View style={styles.activityCard}>
            <Text style={styles.activityHeading}>Recent Activity</Text>
            <View style={styles.activityEmpty}>
              <Clock size={30} color={COLORS.textMuted} />
              <Text style={styles.activityEmptyTitle}>No recent activity</Text>
              <Text style={styles.activityEmptySub}>Your activity will appear here.</Text>
            </View>
            <View style={styles.nestedQuestEmpty}>
              <ClipboardList size={24} color={COLORS.textMuted} />
              <Text style={styles.nestedEmptyTitle}>No Quests yet</Text>
              <Text style={styles.nestedEmptySub}>
                Browse open quests and submit your agency proposal to win projects.
              </Text>
              <PrimaryButton
                title="Browse Quests"
                onPress={() => navigation.navigate('QuestBoardTab')}
                style={styles.browseBtn}
              />
            </View>
          </View>

          <NoticeBanner
            tone="info"
            title={`Agency Account (${role === 'agency_admin' ? 'Admin' : 'Member'})`}
            message="Agency Profile, Business KYC, Quest Board, Applications, Messages, and Rank Progression are live. Dedicated Agency Clients, Team Management, Payments, and Reports APIs are not yet exposed by the backend."
          />

          <SecondaryButton
            title="Open Account Settings"
            icon={<Settings size={16} color={COLORS.brandBlue} />}
            onPress={() => navigation.navigate('SettingsHub')}
          />

          <FigmaTipBanner
            message="Agencies who complete their profiles and get verified are 5x more likely to get hired."
            actionLabel={completedSteps >= 4 ? 'View Rank' : 'Complete Your Profile'}
            onAction={() =>
              navigation.navigate(completedSteps >= 4 ? 'RankProgression' : 'AgencyProfileWizard')
            }
          />
        </View>
      )}

      <AppModal
        visible={historyOpen}
        title="Trust Points Breakdown"
        onClose={() => setHistoryOpen(false)}
      >
        {TRUST_MILESTONES_INFO.map((m) => (
          <View key={m.label} style={styles.modalRow}>
            <Text style={styles.modalLabel}>{m.label}</Text>
            <Text style={styles.modalPts}>+{m.points} TP</Text>
          </View>
        ))}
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
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.borderSoft,
  },
  modalLabel: { fontSize: FONT_SIZE.sm, color: COLORS.textHeading },
  modalPts: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
});

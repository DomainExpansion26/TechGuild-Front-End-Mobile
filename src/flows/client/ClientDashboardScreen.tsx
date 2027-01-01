import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Bell, Briefcase, CheckCircle2, FileText, HelpCircle, IndianRupee, PlusCircle } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  Chip,
  IconButton,
  LoadingView,
  MetricCard,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  TipBanner,
  TrustCard,
  toneForStatus,
} from '../../components';
import { SERVICE_CATEGORIES } from '../../constants/strings';
import { TRUST_MILESTONES_INFO } from '../../constants/ranks';
import { useAuth } from '../../context/AuthContext';
import { profileApi, taskManagementApi } from '../../services/api/modules';
import { ClientProfile, Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatINR } from '../../utils';

export const ClientDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useAuth();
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

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title={`Hi, ${profile?.company_name || user?.name?.split(' ')[0] || 'Client'}`}
        subtitle="Client Dashboard"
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
        <LoadingView text="Loading dashboard..." />
      ) : (
        <View style={styles.body}>
          <TrustCard
            points={points}
            verified={Boolean(profile?.is_verified || profile?.identity_verified)}
            onPressHistory={() => setHistoryOpen(true)}
          />

          <View style={styles.gridRow}>
            <MetricCard
              label="Active Quests"
              value={metrics.active}
              icon={<Briefcase size={16} color={COLORS.brandBlue} />}
              onPress={() => navigation.navigate('QuestBoardTab')}
            />
            <MetricCard
              label="Applications"
              value={metrics.applications}
              icon={<FileText size={16} color={COLORS.purpleAccent} />}
              accentColor={COLORS.purpleAccent}
              onPress={() => navigation.navigate('ClientApplications')}
            />
          </View>
          <View style={styles.gridRow}>
            <MetricCard
              label="Total Spent"
              value={formatINR(metrics.spent)}
              icon={<IndianRupee size={16} color={COLORS.success} />}
              accentColor={COLORS.success}
              onPress={() => navigation.navigate('ClientFinance')}
            />
            <MetricCard
              label="Completed"
              value={metrics.completed}
              icon={<CheckCircle2 size={16} color={COLORS.info} />}
              accentColor={COLORS.info}
            />
          </View>

          <AppCard style={styles.ctaCard}>
            <Text style={styles.ctaTitle}>Post your next quest</Text>
            <Text style={styles.ctaSub}>
              Define scope, budget, and timeline — receive proposals from verified TechGuild freelancers and parties.
            </Text>
            <PrimaryButton
              title="Create Quest"
              icon={<PlusCircle size={18} color={COLORS.white} />}
              onPress={() => navigation.navigate('CreateQuestWizard')}
              style={{ marginTop: SPACING.md }}
            />
          </AppCard>

          <SectionHeader
            title="Service Categories"
            actionLabel="View All"
            onAction={() => setCategoriesOpen(true)}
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
              />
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
            </>
          ) : null}

          <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
            <SecondaryButton
              title="Budget Guide"
              icon={<IndianRupee size={15} color={COLORS.brandBlue} />}
              onPress={() => setBudgetGuideOpen(true)}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
            <SecondaryButton
              title="Help & Support"
              icon={<HelpCircle size={15} color={COLORS.brandBlue} />}
              onPress={() => navigation.navigate('HelpSupport', { role: 'client' })}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
          </View>

          <SectionHeader title="How It Works" />
          <AppCard style={{ gap: SPACING.sm }}>
            <Text style={styles.step}>1. Post a quest with clear deliverables and budget.</Text>
            <Text style={styles.step}>2. Review proposals and accept the best freelancer or party.</Text>
            <Text style={styles.step}>3. Fund milestones in Razorpay escrow and release upon approval.</Text>
          </AppCard>

          {!profile?.company_name ? (
            <TipBanner
              title="Complete Company Profile"
              message="Add your company details and hiring preferences to earn +20 Trust Points."
              actionLabel="Setup Profile"
              onAction={() => navigation.navigate('ClientProfileWizard')}
            />
          ) : null}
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
  body: { padding: SPACING.lg, gap: SPACING.md },
  gridRow: { flexDirection: 'row', gap: SPACING.md },
  ctaCard: { backgroundColor: COLORS.iceBlue, borderColor: COLORS.borderBlue },
  ctaTitle: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.deepNavy },
  ctaSub: { fontSize: FONT_SIZE.xs, color: COLORS.textBody, marginTop: 4, lineHeight: 18 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  step: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: COLORS.borderSoft },
  modalLabel: { fontSize: FONT_SIZE.sm, color: COLORS.textHeading },
  modalPts: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
});

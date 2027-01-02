import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Coins,
  Eye,
  Gift,
  HelpCircle,
  Lightbulb,
  Lock,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react-native';
import {
  AppCard,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
} from '../../components';
import { RANK_LADDER, getRankProgress } from '../../constants/ranks';
import { useAuth } from '../../context/AuthContext';
import { partyApi, profileApi, taskManagementApi } from '../../services/api/modules';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';

const WHY_RANK_UP = [
  { icon: Award, title: 'Access to Better Projects', desc: 'Higher ranks unlock premium and higher-value quests.' },
  { icon: Eye, title: 'More Visibility', desc: 'Your profile ranks higher in client search and recommendations.' },
  { icon: TrendingUp, title: 'Build Credibility', desc: 'Higher ranks prove your expertise, reliability, and impact.' },
  { icon: Gift, title: 'Unlock New Features', desc: 'Gain access to advanced collaboration tools and perks.' },
] as const;

const RANK_TIPS = [
  'Complete your active quests successfully',
  'Deliver high-quality work and earn positive reviews',
  'Build your Trust Points consistently',
  'Complete all identity verification requirements',
  'Join or create a Party to collaborate on larger quests',
  'Maintain strong communication and on-time delivery',
] as const;

/**
 * Rank Progression screen aligned to Figma node `107:13044` ("Ranking").
 */
export const RankProgressionScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useAuth();
  const isAgency = user?.role === 'agency' || user?.role === 'agency_admin';
  const [points, setPoints] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
  const [questsCount, setQuestsCount] = useState(0);
  const [hasParty, setHasParty] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      profileApi.getPoints(),
      profileApi.getMyProfile(),
      taskManagementApi.getMyWork(),
      partyApi.getMyParties(),
    ])
      .then(([ptsRes, profRes, workRes, partyRes]) => {
        if (!active) return;
        if (ptsRes.status === 'fulfilled') {
          setPoints(Number(ptsRes.value?.points ?? ptsRes.value?.trust_points ?? 0));
        }
        if (profRes.status === 'fulfilled') {
          setIsVerified(
            Boolean(
              profRes.value.individual?.is_verified ||
                profRes.value.client?.is_verified ||
                profRes.value.client?.identity_verified,
            ),
          );
        }
        if (workRes.status === 'fulfilled' && workRes.value) {
          const w = workRes.value as { quests?: unknown[]; data?: unknown[] } | unknown[];
          const list = Array.isArray(w) ? w : w.quests || w.data || [];
          setQuestsCount(list.length);
        }
        if (partyRes.status === 'fulfilled' && partyRes.value) {
          const p = partyRes.value as { parties?: unknown[]; data?: unknown[] } | unknown[];
          const list = Array.isArray(p) ? p : p.parties || p.data || [];
          setHasParty(list.length > 0);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const { current, next, progress } = getRankProgress(points);
  const progressPct = Math.round(progress * 100);
  const roleLabel = isAgency ? 'Agency' : user?.role === 'client' ? 'Client' : 'Freelancer';
  const nextPointsReq = next ? next.minPoints : current.minPoints;

  const requirements = [
    {
      label: isAgency ? 'Business Verification' : 'Identity Verification',
      desc: isAgency
        ? 'Complete business KYC verification to build client trust.'
        : 'Complete identity verification to build trust.',
      icon: ShieldCheck,
      done: isVerified,
      status: isVerified ? 'Completed' : 'Pending',
      tone: isVerified ? ('success' as const) : ('warning' as const),
      ctaLabel: isVerified ? undefined : 'Verify Now →',
      onPress: isVerified
        ? undefined
        : () => navigation.navigate(isAgency ? 'AgencyVerification' : 'IndividualVerification'),
    },
    {
      label: 'Active / Completed Quests',
      desc: 'Complete quests successfully as a Guild member.',
      icon: Briefcase,
      done: questsCount >= 5,
      status: `${questsCount} / 5`,
      tone: questsCount >= 5 ? ('success' as const) : ('info' as const),
      ctaLabel: questsCount >= 5 ? undefined : 'Browse Quests →',
      onPress: questsCount >= 5 ? undefined : () => navigation.navigate('QuestBoardTab'),
    },
    {
      label: 'Trust Points',
      desc: `Earn ${nextPointsReq.toLocaleString('en-IN')} TP through completed work and reviews.`,
      icon: Coins,
      done: points >= nextPointsReq,
      status: `${points} / ${nextPointsReq} TP`,
      tone: points >= nextPointsReq ? ('success' as const) : ('info' as const),
    },
    ...(!isAgency
      ? [
          {
            label: 'Party Membership',
            desc: 'Join or create a Party to collaborate on projects.',
            icon: Users,
            done: hasParty,
            status: hasParty ? 'Joined' : 'Recommended',
            tone: hasParty ? ('success' as const) : ('warning' as const),
            ctaLabel: hasParty ? undefined : 'Explore Parties →',
            onPress: hasParty ? undefined : () => navigation.navigate('PartyFormation'),
          },
        ]
      : []),
  ];

  return (
    <ScreenContainer scroll style={{ backgroundColor: COLORS.figmaBg }} contentStyle={styles.scrollContent}>
      <ScreenHeader
        title="Rank Progression"
        subtitle="Complete quests, build trust, and grow in TechGuild."
        onBack={() => navigation.goBack()}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Need help with ranks"
            onPress={() => navigation.navigate('HelpSupport')}
            style={styles.helpPill}
          >
            <HelpCircle size={15} color={COLORS.brandBlue} />
            <Text style={styles.helpPillText}>Help</Text>
          </Pressable>
        }
      />

      {loading ? (
        <LoadingView text="Loading rank data..." />
      ) : (
        <View style={styles.body}>
          {/* Hero Rank Progress Card matching Figma 107:13044 */}
          <View style={styles.heroCard}>
            <View style={styles.heroTop}>
              <View style={styles.shieldBox}>
                <Text style={styles.shieldLetter}>{current.code}</Text>
                <Text style={styles.shieldRole}>{roleLabel}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.heroTitle}>
                  {next ? `Progress to Rank ${next.code}` : `Rank ${current.code} Achieved`}
                </Text>
                <Text style={styles.heroSub}>
                  {next
                    ? "You're on your way! Complete the requirements below to unlock your next rank."
                    : 'You have reached the highest tier in TechGuild.'}
                </Text>
                <Text style={styles.heroTpText}>
                  {points.toLocaleString('en-IN')} TP · {current.label}
                </Text>
              </View>
            </View>

            {/* Connected circle ladder */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ladderDots}>
              {RANK_LADDER.map((tier, idx) => {
                const isCurrent = tier.code === current.code;
                const isNext = next?.code === tier.code;
                const unlocked = points >= tier.minPoints;
                return (
                  <View key={tier.code} style={styles.dotNodeWrap}>
                    <View
                      style={[
                        styles.dotNode,
                        unlocked && styles.dotNodeUnlocked,
                        isCurrent && styles.dotNodeCurrent,
                        isNext && styles.dotNodeNext,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dotNodeText,
                          isCurrent && { color: COLORS.white },
                          isNext && { color: COLORS.brandBlue },
                        ]}
                      >
                        {tier.code}
                      </Text>
                    </View>
                    {idx < RANK_LADDER.length - 1 ? (
                      <View
                        style={[
                          styles.dotConnector,
                          unlocked && styles.dotConnectorDone,
                        ]}
                      />
                    ) : null}
                  </View>
                );
              })}
            </ScrollView>

            <View style={styles.progressBox}>
              <View style={styles.progressHead}>
                <Text style={styles.progressLabel}>
                  {next ? `To Rank ${next.code} →` : 'Maximum Rank'}
                </Text>
                <Text style={styles.progressPct}>{progressPct}%</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
              </View>
            </View>

            {next ? (
              <View style={styles.nextPreview}>
                <View style={styles.nextPreviewHead}>
                  <View style={styles.nextBadgeBox}>
                    <Text style={styles.nextBadgeText}>{next.code}</Text>
                  </View>
                  <Text style={styles.nextPreviewTitle}>Rank {next.code} — {next.label}</Text>
                </View>
                {next.benefits.map((b) => (
                  <View key={b} style={styles.benefitRow}>
                    <CheckCircle2 size={14} color={COLORS.blue} />
                    <Text style={styles.benefitText}>{b}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>

          {/* Requirements Checklist Card */}
          <AppCard style={styles.sectionCard}>
            <Text style={styles.cardHeading}>
              {next ? `Rank ${next.code} Requirements` : 'Rank Checklist'}
            </Text>
            <Text style={styles.cardSub}>
              Complete these milestones to build Trust Points and advance faster.
            </Text>
            <View style={styles.reqList}>
              {requirements.map((req) => {
                const Icon = req.icon;
                return (
                  <View
                    key={req.label}
                    style={[styles.reqRow, req.done && styles.reqRowDone]}
                  >
                    <View
                      style={[
                        styles.reqIconBox,
                        { backgroundColor: req.done ? COLORS.greenLight : COLORS.paleBlue },
                      ]}
                    >
                      {req.done ? (
                        <CheckCircle2 size={18} color={COLORS.figmaSuccess} />
                      ) : (
                        <Icon size={18} color={COLORS.brandBlue} />
                      )}
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.reqTitle}>{req.label}</Text>
                      <Text style={styles.reqDesc}>{req.desc}</Text>
                      {req.ctaLabel && req.onPress ? (
                        <Pressable onPress={req.onPress} hitSlop={6}>
                          <Text style={styles.reqLink}>{req.ctaLabel}</Text>
                        </Pressable>
                      ) : null}
                    </View>
                    <StatusBadge label={req.status} tone={req.tone} />
                  </View>
                );
              })}
            </View>
          </AppCard>

          {/* Why Rank Up? */}
          <AppCard style={styles.sectionCard}>
            <Text style={styles.cardHeading}>Why Rank Up?</Text>
            <View style={styles.reqList}>
              {WHY_RANK_UP.map((item) => {
                const Icon = item.icon;
                return (
                  <View key={item.title} style={styles.whyRow}>
                    <View style={styles.whyIconBox}>
                      <Icon size={18} color={COLORS.brandBlue} />
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.reqTitle}>{item.title}</Text>
                      <Text style={styles.reqDesc}>{item.desc}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </AppCard>

          {/* Your Rank Journey horizontal tiles */}
          <AppCard style={styles.sectionCard}>
            <Text style={styles.cardHeading}>Your Rank Journey</Text>
            <Text style={styles.cardSub}>Here's the complete TechGuild rank ladder. Keep going!</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.journeyRow}>
              {RANK_LADDER.map((tier) => {
                const isCurrent = tier.code === current.code;
                const isNext = next?.code === tier.code;
                const unlocked = points >= tier.minPoints;
                return (
                  <View key={tier.code} style={styles.journeyItem}>
                    <View
                      style={[
                        styles.journeyTile,
                        unlocked && !isCurrent && styles.journeyTileUnlocked,
                        isCurrent && styles.journeyTileCurrent,
                        isNext && styles.journeyTileNext,
                      ]}
                    >
                      <Text
                        style={[
                          styles.journeyCode,
                          isCurrent && { color: COLORS.white },
                          isNext && { color: COLORS.brandBlue },
                        ]}
                      >
                        {tier.code}
                      </Text>
                      {!unlocked && !isNext ? (
                        <Lock size={11} color={COLORS.textMuted} style={styles.journeyLock} />
                      ) : null}
                    </View>
                    <Text style={styles.journeyLabel}>{tier.code}</Text>
                    <Text style={styles.journeyMeta}>
                      {isCurrent ? 'Current' : isNext ? 'Next' : unlocked ? 'Done' : 'Locked'}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>
          </AppCard>

          {/* Tips to Rank Up Faster */}
          <AppCard style={styles.sectionCard}>
            <View style={styles.tipsHeader}>
              <Lightbulb size={18} color={COLORS.brandBlue} />
              <Text style={styles.cardHeading}>Tips to Rank Up Faster</Text>
            </View>
            <View style={{ gap: 6 }}>
              {RANK_TIPS.map((tip) => (
                <View key={tip} style={styles.benefitRow}>
                  <CheckCircle2 size={14} color={COLORS.brandBlue} />
                  <Text style={styles.benefitText}>{tip}</Text>
                </View>
              ))}
            </View>
          </AppCard>
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: { padding: 0, paddingBottom: SPACING.xxl },
  body: { padding: SPACING.lg, gap: SPACING.md },
  flex: { flex: 1 },
  helpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.smMd,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.paleBlue,
  },
  helpPillText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.brandBlue,
  },
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: SPACING.lg,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    ...SHADOWS.sm,
  },
  heroTop: { flexDirection: 'row', gap: SPACING.md, alignItems: 'center' },
  shieldBox: {
    width: 82,
    height: 92,
    borderRadius: RADIUS.xlMd,
    backgroundColor: COLORS.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderBlue,
  },
  shieldLetter: { fontSize: 32, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  shieldRole: { fontSize: 10, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading, marginTop: 2 },
  heroTitle: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary },
  heroSub: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 3, lineHeight: 17 },
  heroTpText: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold, color: COLORS.brandBlue, marginTop: 6 },
  ladderDots: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  dotNodeWrap: { flexDirection: 'row', alignItems: 'center' },
  dotNode: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.slate100,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.slate200,
  },
  dotNodeUnlocked: { backgroundColor: COLORS.softBlue, borderColor: COLORS.borderBlue },
  dotNodeCurrent: { backgroundColor: COLORS.brandBlue, borderColor: COLORS.brandBlue },
  dotNodeNext: { backgroundColor: COLORS.white, borderColor: COLORS.brandBlue },
  dotNodeText: { fontSize: 10, fontWeight: FONT_WEIGHT.bold, color: COLORS.textSecondary },
  dotConnector: { width: 12, height: 2, backgroundColor: COLORS.slate200 },
  dotConnectorDone: { backgroundColor: COLORS.brandBlue },
  progressBox: {
    backgroundColor: COLORS.slate50,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.xsMd,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  progressHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  progressPct: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.slate200,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: COLORS.brandBlue },
  nextPreview: {
    backgroundColor: COLORS.iceBlue,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.borderBlue,
  },
  nextPreviewHead: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: 2 },
  nextBadgeBox: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBadgeText: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  nextPreviewTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.deepNavy },
  sectionCard: {
    borderRadius: 18,
    gap: SPACING.sm,
    borderColor: COLORS.figmaBorderSubtle,
  },
  cardHeading: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary },
  cardSub: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  reqList: { gap: SPACING.sm, marginTop: 4 },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.slate50,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  reqRowDone: { backgroundColor: COLORS.greenPale, borderColor: COLORS.greenLight },
  reqIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reqTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  reqDesc: { fontSize: FONT_SIZE.caption, color: COLORS.textSecondary, marginTop: 2 },
  reqLink: { fontSize: FONT_SIZE.caption, fontWeight: FONT_WEIGHT.semibold, color: COLORS.brandBlue, marginTop: 4 },
  whyRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  whyIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  journeyRow: { flexDirection: 'row', gap: SPACING.smMd, paddingTop: SPACING.xs },
  journeyItem: { alignItems: 'center', width: 56 },
  journeyTile: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.slate100,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  journeyTileUnlocked: { backgroundColor: COLORS.softBlue, borderColor: COLORS.borderBlue },
  journeyTileCurrent: { backgroundColor: COLORS.brandBlue, borderColor: COLORS.brandBlue },
  journeyTileNext: { backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.brandBlue },
  journeyCode: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textSecondary },
  journeyLock: { position: 'absolute', bottom: 4, right: 4 },
  journeyLabel: { fontSize: FONT_SIZE.caption, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginTop: 4 },
  journeyMeta: { fontSize: 10, color: COLORS.textSecondary },
  tipsHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  benefitText: { fontSize: FONT_SIZE.xs, color: COLORS.textBody, flex: 1 },
});

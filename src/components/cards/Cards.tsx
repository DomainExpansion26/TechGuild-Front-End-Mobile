import React from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  Check,
  CheckCircle2,
  Lightbulb,
  MapPin,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  ChevronRight,
} from 'lucide-react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import { getRankProgress } from '../../constants/ranks';
import { getInitials } from '../../utils/validators';

const BRAND_MARK = require('../../assets/images/brand-mark.png');
const DASHBOARD_BG = require('../../assets/images/dashboard-bg.jpg');

export const AppCard: React.FC<{
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}> = ({ children, style, onPress }) => {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
};

export const MetricCard: React.FC<{
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  accentColor?: string;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}> = ({ label, value, subtitle, icon, accentColor = COLORS.brandBlue, style, onPress }) => (
  <AppCard style={[styles.metricCard, style]} onPress={onPress}>
    <View style={styles.metricHeader}>
      <Text style={styles.metricLabel} numberOfLines={1}>
        {label}
      </Text>
      {icon ? (
        <View style={[styles.metricIconBox, { backgroundColor: `${accentColor}15` }]}>{icon}</View>
      ) : null}
    </View>
    <Text style={[styles.metricValue, { color: COLORS.textHeading }]} numberOfLines={1}>
      {value}
    </Text>
    {subtitle ? (
      <Text style={styles.metricSub} numberOfLines={2}>
        {subtitle}
      </Text>
    ) : null}
  </AppCard>
);

export const TrustCard: React.FC<{
  points: number;
  verified?: boolean;
  onPressHistory?: () => void;
}> = ({ points, verified = false, onPressHistory }) => {
  const { current, next, progress, pointsNeeded } = getRankProgress(points);

  return (
    <LinearGradient
      colors={[COLORS.deepNavy, COLORS.brandBlue, COLORS.royalBlue]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.trustCard}
    >
      <View style={styles.trustTop}>
        <View>
          <Text style={styles.trustEyebrow}>TRUST SCORE</Text>
          <Text style={styles.trustPoints}>{points} TP</Text>
        </View>
        <View style={styles.rankBadge}>
          <Text style={styles.rankBadgeText}>Rank {current.code}</Text>
          <Text style={styles.rankLabelText}>{current.label}</Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>

      <View style={styles.trustFooter}>
        <Text style={styles.trustMeta}>
          {next ? `${pointsNeeded} TP to Rank ${next.code}` : 'Maximum Guild Rank reached'}
        </Text>
        {verified ? (
          <View style={styles.verifiedPill}>
            <ShieldCheck size={13} color={COLORS.greenLight} />
            <Text style={styles.verifiedPillText}>Verified</Text>
          </View>
        ) : null}
      </View>

      {onPressHistory ? (
        <Pressable onPress={onPressHistory} style={styles.trustAction}>
          <Text style={styles.trustActionText}>View Trust History</Text>
          <ChevronRight size={15} color={COLORS.white} />
        </Pressable>
      ) : null}
    </LinearGradient>
  );
};

export const GuildCard: React.FC<{
  name: string;
  headline: string;
  guildId?: string;
  location?: string;
  points: number;
  verified?: boolean;
  skills?: string[];
  memberSince?: string;
  starRating?: number;
}> = ({
  name,
  headline,
  guildId = 'TG-PENDING',
  location,
  points,
  verified,
  skills = [],
  memberSince,
  starRating = 4,
}) => {
  const { current } = getRankProgress(points);
  return (
    <LinearGradient
      colors={['#092055', '#0D2C6E', '#0F3984', '#124095']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.guildCard}
    >
      {/* Subtle watermark rank letter on the right matching website GuildCard.jsx */}
      <View pointerEvents="none" style={styles.guildWatermark}>
        <Text style={styles.guildWatermarkText}>{current.code}</Text>
      </View>

      {/* Top Header: TechGuild mark + GUILD CARD label */}
      <View style={styles.guildHeaderRow}>
        <View style={styles.guildBrandRow}>
          <Image
            source={BRAND_MARK}
            resizeMode="contain"
            style={styles.guildBrandMark}
          />
          <Text style={styles.guildBrandText}>TechGuild</Text>
        </View>
        <Text style={styles.guildCardTag}>GUILD CARD</Text>
      </View>

      {/* Body */}
      <View style={styles.guildTop}>
        <View style={styles.guildAvatarWrap}>
          <View style={styles.guildAvatar}>
            <Text style={styles.guildInitials}>{getInitials(name)}</Text>
          </View>
          {verified ? (
            <View style={styles.guildAvatarCheck}>
              <Check size={10} color={COLORS.white} strokeWidth={3} />
            </View>
          ) : null}
        </View>
        <View style={styles.guildIdentity}>
          <Text style={styles.guildName} numberOfLines={1}>
            {name || 'TechGuild Member'}
          </Text>
          <Text style={styles.guildHeadline} numberOfLines={1}>
            {headline || 'TechGuild Verified Talent'}
          </Text>
          <View style={styles.guildStarsRow}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={11}
                color={i < starRating ? '#FFC107' : '#3B82F6'}
                fill={i < starRating ? '#FFC107' : 'transparent'}
              />
            ))}
          </View>
          {verified ? (
            <View style={[styles.verifiedPill, { marginTop: 6, alignSelf: 'flex-start' }]}>
              <Shield size={10} color={COLORS.white} />
              <Text style={[styles.verifiedPillText, { color: COLORS.white }]}>VERIFIED MEMBER</Text>
            </View>
          ) : null}
        </View>
      </View>

      {location ? (
        <View style={styles.guildLocRow}>
          <MapPin size={12} color={COLORS.lightBlue} />
          <Text style={styles.guildLocText} numberOfLines={1}>
            {location}
          </Text>
        </View>
      ) : null}

      {skills.length > 0 ? (
        <View style={styles.guildSkills}>
          {skills.slice(0, 4).map((skill) => (
            <View key={skill} style={styles.guildSkillPill}>
              <Text style={styles.guildSkillText}>{skill}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.guildFooter}>
        <View>
          <Text style={styles.guildFootLabel}>GUILD ID</Text>
          <Text style={styles.guildFootValue}>{guildId}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.guildFootLabel}>{memberSince ? 'MEMBER SINCE' : 'TRUST POINTS'}</Text>
          <Text style={styles.guildFootValue}>{memberSince || `${points} TP`}</Text>
        </View>
      </View>
    </LinearGradient>
  );
};

export type BadgeTone = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'purple' | 'neutral';

const TONE_MAP: Record<BadgeTone, { bg: string; fg: string }> = {
  primary: { bg: COLORS.softBlue, fg: COLORS.brandBlue },
  success: { bg: COLORS.greenLight, fg: COLORS.greenDark },
  warning: { bg: COLORS.amberLight, fg: COLORS.orangeBrown },
  error: { bg: COLORS.redLight, fg: COLORS.redDark },
  info: { bg: COLORS.lightBlue, fg: COLORS.blueDark },
  purple: { bg: COLORS.purplePale, fg: COLORS.violet },
  neutral: { bg: COLORS.slate100, fg: COLORS.slate600 },
};

export function toneForStatus(status?: string | null): BadgeTone {
  const s = (status || '').toLowerCase();
  if (/(approved|verified|completed|accepted|settled|captured|active|published|open|resolved|paid)/.test(s)) {
    return 'success';
  }
  if (/(pending|review|shortlisted|under_review|processing|draft|allocated|partial)/.test(s)) {
    return 'warning';
  }
  if (/(reject|failed|error|cancel|closed|dispute|revok|reversed|expired|hold)/.test(s)) {
    return 'error';
  }
  if (/(progress|funded|authorized|submitted)/.test(s)) {
    return 'info';
  }
  return 'neutral';
}

export const StatusBadge: React.FC<{
  label: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
}> = ({ label, tone = 'neutral', style }) => {
  const palette = TONE_MAP[tone];
  return (
    <View style={[styles.statusBadge, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.statusBadgeText, { color: palette.fg }]} numberOfLines={1}>
        {label.replace(/_/g, ' ')}
      </Text>
    </View>
  );
};

export const Chip: React.FC<{
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}> = ({ label, selected = false, onPress, style }) => {
  const content = (
    <View
      style={[
        styles.chip,
        selected && styles.chipSelected,
        style,
      ]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
  if (!onPress) {
    return content;
  }
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }}>
      {content}
    </Pressable>
  );
};

export const TipBanner: React.FC<{
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, message, actionLabel, onAction }) => (
  <View style={styles.tipBanner}>
    <View style={styles.tipIcon}>
      <Sparkles size={18} color={COLORS.brandBlue} />
    </View>
    <View style={styles.tipBody}>
      <Text style={styles.tipTitle}>{title}</Text>
      <Text style={styles.tipMsg}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} style={styles.tipAction}>
          <Text style={styles.tipActionText}>{actionLabel} →</Text>
        </Pressable>
      ) : null}
    </View>
  </View>
);

export interface HeroStepItem {
  label: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  done?: boolean;
  onPress?: () => void;
}

/**
 * Welcome Hero Banner matching Figma node `1:2032` (mobile) & `1:5870` / `1:24505` (desktop).
 */
export const DashboardHeroCard: React.FC<{
  title: string;
  subtitle?: string;
  description?: string;
  completedCount: number;
  totalCount?: number;
  steps: HeroStepItem[];
  ctaLabel?: string;
  onPressCta?: () => void;
}> = ({
  title,
  subtitle = 'Complete your profile to stand out',
  description = 'Finish these steps to improve your chances of getting hired.',
  completedCount,
  totalCount = 4,
  steps,
  ctaLabel = 'Complete\nprofile',
  onPressCta,
}) => (
  <ImageBackground
    source={DASHBOARD_BG}
    resizeMode="cover"
    style={styles.heroWrap}
    imageStyle={styles.heroImg}
  >
    <LinearGradient
      colors={['rgba(10, 20, 50, 0.78)', 'rgba(10, 20, 60, 0.56)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.heroOverlay}
    >
      <View style={styles.heroTopRow}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroTitle}>{title}</Text>
          <Text style={styles.heroSubtitle}>{subtitle}</Text>
          <Text style={styles.heroDesc}>{description}</Text>
        </View>
        {onPressCta ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={ctaLabel.replace(/\n/g, ' ')}
            onPress={onPressCta}
            style={({ pressed }) => [styles.heroCtaBtn, pressed && { opacity: 0.9 }]}
          >
            <Text style={styles.heroCtaText}>{ctaLabel}</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.heroProgressText}>
        {completedCount} of {totalCount} steps completed
      </Text>

      <View style={styles.heroProgressTrack}>
        <View
          style={[
            styles.heroProgressFill,
            { width: `${Math.min(100, Math.round((completedCount / Math.max(1, totalCount)) * 100))}%` },
          ]}
        />
      </View>

      <View style={styles.heroStepsRow}>
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <Pressable
              key={step.label}
              disabled={!step.onPress}
              onPress={step.onPress}
              style={styles.heroStep}
            >
              <View style={[styles.heroStepCircle, step.done && styles.heroStepCircleDone]}>
                {step.done ? (
                  <Check size={15} color={COLORS.white} strokeWidth={2.8} />
                ) : (
                  <Icon size={15} color={COLORS.white} />
                )}
              </View>
              <Text style={styles.heroStepLabel} numberOfLines={2}>
                {step.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </LinearGradient>
  </ImageBackground>
);

/**
 * White Trust Points Card matching Figma node `1:2032` (`10 TP`, `Rank F`, `Email Verified`).
 */
export const TrustPointsCard: React.FC<{
  points: number;
  statusLabel?: string;
  verified?: boolean;
  description?: string;
  onPressHistory?: () => void;
}> = ({
  points,
  statusLabel,
  verified = false,
  description = 'Trust Points increase as you complete your profile, finish projects, and receive client reviews.',
  onPressHistory,
}) => {
  const { current } = getRankProgress(points);
  const badgeLabel = statusLabel || (verified ? 'Identity Verified' : 'Email Verified');

  return (
    <View style={styles.tpCard}>
      <Text style={styles.tpHeading}>Trust Points</Text>
      <View style={styles.tpValueRow}>
        <Text style={styles.tpNumber}>{points}</Text>
        <Text style={styles.tpUnit}>TP</Text>
      </View>
      <Text style={styles.tpRank}>Rank {current.code}</Text>
      <View style={styles.tpVerifiedRow}>
        <CheckCircle2 size={17} color={COLORS.figmaSuccess} />
        <Text style={styles.tpVerifiedText}>{badgeLabel}</Text>
      </View>
      <Text style={styles.tpDesc}>{description}</Text>
      {onPressHistory ? (
        <Pressable onPress={onPressHistory} hitSlop={8} style={styles.tpLinkBtn}>
          <Text style={styles.tpLinkText}>View Trust History →</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

/**
 * White 2x2 KPI Metric Card matching Figma node `1:2032`.
 */
export const FigmaMetricCard: React.FC<{
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}> = ({ label, value, subtitle, icon, onPress, style }) => {
  const inner = (
    <>
      <View style={styles.fmHeader}>
        <Text style={styles.fmLabel} numberOfLines={1}>
          {label}
        </Text>
        {icon ? <View style={styles.fmIconWrap}>{icon}</View> : null}
      </View>
      <View style={styles.fmBottom}>
        <Text style={styles.fmValue} numberOfLines={1}>
          {value}
        </Text>
        {subtitle ? (
          <Text style={styles.fmSub} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.fmCard, pressed && { backgroundColor: COLORS.slate50 }, style]}
      >
        {inner}
      </Pressable>
    );
  }
  return <View style={[styles.fmCard, style]}>{inner}</View>;
};

/**
 * Amber Tip Strip matching Figma node `1:2032` & `1:5870` & `1:24505`.
 */
export const FigmaTipBanner: React.FC<{
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ message, actionLabel, onAction }) => (
  <View style={styles.ftipWrap}>
    <Lightbulb size={18} color={COLORS.warningStrong} style={{ marginTop: 1 }} />
    <Text style={styles.ftipText}>
      <Text style={styles.ftipBold}>Tip: </Text>
      {message}
    </Text>
    {actionLabel && onAction ? (
      <Pressable onPress={onAction} hitSlop={8}>
        <Text style={styles.ftipAction}>{actionLabel} →</Text>
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    ...SHADOWS.card,
  },
  cardPressed: {
    backgroundColor: COLORS.slate50,
  },
  metricCard: {
    flex: 1,
    padding: SPACING.mdLg,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  metricLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textSecondary,
    flex: 1,
  },
  metricIconBox: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
  },
  metricSub: {
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  trustCard: {
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    ...SHADOWS.md,
  },
  trustTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  trustEyebrow: {
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.lightBlue,
    letterSpacing: 1,
  },
  trustPoints: {
    fontSize: FONT_SIZE.titleLg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.white,
    marginTop: 2,
  },
  rankBadge: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xsMd,
    alignItems: 'center',
  },
  rankBadgeText: {
    color: COLORS.white,
    fontWeight: FONT_WEIGHT.bold,
    fontSize: FONT_SIZE.sm,
  },
  rankLabelText: {
    color: COLORS.lightBlue,
    fontSize: FONT_SIZE.micro,
  },
  progressTrack: {
    height: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.emerald,
  },
  trustFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trustMeta: {
    color: COLORS.lightBlue,
    fontSize: FONT_SIZE.xs,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(22,163,74,0.28)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  verifiedPillText: {
    color: COLORS.greenLight,
    fontSize: FONT_SIZE.micro,
    fontWeight: FONT_WEIGHT.semibold,
  },
  trustAction: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'space-between',
  },
  trustActionText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
  guildCard: {
    borderRadius: RADIUS.modal,
    padding: SPACING.lg,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  guildWatermark: {
    position: 'absolute',
    right: 18,
    top: 34,
    opacity: 0.14,
  },
  guildWatermarkText: {
    fontSize: 96,
    fontWeight: FONT_WEIGHT.bold,
    color: '#FDE68A',
    includeFontPadding: false,
  },
  guildHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  guildBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  guildBrandMark: {
    width: 18,
    height: 18,
    tintColor: COLORS.white,
  },
  guildBrandText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
  },
  guildCardTag: {
    color: 'rgba(219,234,254,0.8)',
    fontSize: 10,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 1.8,
  },
  guildTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  guildAvatarWrap: {
    position: 'relative',
  },
  guildAvatar: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.xlMd,
    backgroundColor: 'rgba(15, 31, 61, 0.72)',
    borderWidth: 2,
    borderColor: 'rgba(99, 102, 241, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guildAvatarCheck: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.blue,
    borderWidth: 2,
    borderColor: '#0D2C6E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guildInitials: {
    color: COLORS.white,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },
  guildIdentity: {
    flex: 1,
  },
  guildName: {
    color: COLORS.white,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },
  guildHeadline: {
    color: '#93C5FD',
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
    fontWeight: FONT_WEIGHT.medium,
  },
  guildStarsRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 5,
  },
  guildLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: SPACING.md,
  },
  guildLocText: {
    color: COLORS.lightBlue,
    fontSize: FONT_SIZE.xs,
  },
  guildSkills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xsMd,
    marginTop: SPACING.md,
  },
  guildSkillPill: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.smMd,
    paddingVertical: 4,
  },
  guildSkillText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.caption,
  },
  guildFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.smMd,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.22)',
  },
  guildFootLabel: {
    color: 'rgba(219,234,254,0.72)',
    fontSize: 9,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 1,
  },
  guildFootValue: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: SPACING.smMd,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    alignSelf: 'flex-start',
  },
  statusBadgeText: {
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.semibold,
    textTransform: 'capitalize',
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xsMd,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.slate100,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  chipSelected: {
    backgroundColor: COLORS.softBlue,
    borderColor: COLORS.brandBlue,
  },
  chipText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textBody,
  },
  chipTextSelected: {
    color: COLORS.brandBlue,
    fontWeight: FONT_WEIGHT.semibold,
  },
  tipBanner: {
    flexDirection: 'row',
    backgroundColor: COLORS.iceBlue,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.borderBlue,
    padding: SPACING.mdLg,
    gap: SPACING.md,
  },
  tipIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipBody: {
    flex: 1,
  },
  tipTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.deepNavy,
  },
  tipMsg: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textBody,
    marginTop: 2,
    lineHeight: 18,
  },
  tipAction: {
    marginTop: SPACING.xsMd,
  },
  tipActionText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.brandBlue,
  },
  heroWrap: {
    borderRadius: 18,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  heroImg: {
    borderRadius: 18,
  },
  heroOverlay: {
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  heroCopy: {
    flex: 1,
    gap: 4,
  },
  heroTitle: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.white,
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.white,
    marginTop: 2,
  },
  heroDesc: {
    fontSize: FONT_SIZE.xs,
    lineHeight: 17,
    color: 'rgba(255,255,255,0.78)',
  },
  heroCtaBtn: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xlMd,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 82,
  },
  heroCtaText: {
    fontSize: FONT_SIZE.xs,
    lineHeight: 15,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.blue,
    textAlign: 'center',
  },
  heroProgressText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.white,
    marginTop: 2,
  },
  heroProgressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  heroProgressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: COLORS.white,
  },
  heroStepsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.xs,
    marginTop: 4,
  },
  heroStep: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  heroStepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroStepCircleDone: {
    backgroundColor: COLORS.figmaSuccess,
    borderColor: COLORS.figmaSuccess,
  },
  heroStepLabel: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: FONT_WEIGHT.medium,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  tpCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    ...SHADOWS.sm,
  },
  tpHeading: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textPrimary,
  },
  tpValueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    marginTop: 4,
  },
  tpNumber: {
    fontSize: 38,
    lineHeight: 42,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textPrimary,
    includeFontPadding: false,
  },
  tpUnit: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textGrayMuted,
    marginBottom: 6,
  },
  tpRank: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textGrayMuted,
    marginTop: 2,
  },
  tpVerifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  tpVerifiedText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textPrimary,
  },
  tpDesc: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 19,
    color: COLORS.textGrayMuted,
    marginTop: 8,
  },
  tpLinkBtn: {
    marginTop: SPACING.md,
    alignSelf: 'flex-start',
  },
  tpLinkText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.blue,
  },
  fmCard: {
    flex: 1,
    minHeight: 118,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: SPACING.mdLg,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    ...SHADOWS.sm,
  },
  fmHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  fmLabel: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textPrimary,
  },
  fmIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fmBottom: {
    marginTop: SPACING.md,
  },
  fmValue: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textPrimary,
  },
  fmSub: {
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.textGrayMuted,
    marginTop: 4,
  },
  ftipWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.smMd,
    backgroundColor: COLORS.figmaTipBg,
    borderWidth: 1,
    borderColor: COLORS.figmaTipBorder,
    borderRadius: RADIUS.xlMd,
    paddingHorizontal: SPACING.mdLg,
    paddingVertical: SPACING.md,
  },
  ftipText: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    lineHeight: 17,
    color: COLORS.figmaTipText,
  },
  ftipBold: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  ftipAction: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.blue,
  },
});

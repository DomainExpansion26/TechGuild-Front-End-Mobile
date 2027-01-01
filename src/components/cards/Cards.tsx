import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ShieldCheck, Sparkles, ChevronRight } from 'lucide-react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import { getRankProgress } from '../../constants/ranks';
import { getInitials } from '../../utils/validators';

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
}> = ({ name, headline, guildId = 'TG-PENDING', location, points, verified, skills = [], memberSince }) => {
  const { current } = getRankProgress(points);
  return (
    <LinearGradient
      colors={[COLORS.midnight, COLORS.deepNavy, COLORS.brandBlue]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.guildCard}
    >
      <View style={styles.guildTop}>
        <View style={styles.guildAvatar}>
          <Text style={styles.guildInitials}>{getInitials(name)}</Text>
        </View>
        <View style={styles.guildIdentity}>
          <Text style={styles.guildName} numberOfLines={1}>
            {name || 'TechGuild Member'}
          </Text>
          <Text style={styles.guildHeadline} numberOfLines={1}>
            {headline || 'TechGuild Verified Talent'}
          </Text>
        </View>
        <View style={styles.guildRankChip}>
          <Text style={styles.guildRankCode}>{current.code}</Text>
        </View>
      </View>

      <View style={styles.guildMetaRow}>
        <Text style={styles.guildIdText}>{guildId}</Text>
        {verified ? (
          <View style={styles.verifiedPill}>
            <ShieldCheck size={12} color={COLORS.greenLight} />
            <Text style={styles.verifiedPillText}>VERIFIED</Text>
          </View>
        ) : null}
      </View>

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
        <Text style={styles.guildFooterText}>{location || 'Global'}</Text>
        <Text style={styles.guildFooterText}>{points} TP{memberSince ? ` · Since ${memberSince}` : ''}</Text>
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
    ...SHADOWS.md,
  },
  guildTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  guildAvatar: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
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
    color: COLORS.lightBlue,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },
  guildRankChip: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guildRankCode: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
  },
  guildMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  guildIdText: {
    color: COLORS.lightBlue,
    fontSize: FONT_SIZE.xs,
    letterSpacing: 0.8,
    fontWeight: FONT_WEIGHT.semibold,
  },
  guildSkills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xsMd,
    marginTop: SPACING.md,
  },
  guildSkillPill: {
    backgroundColor: 'rgba(255,255,255,0.14)',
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
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  guildFooterText: {
    color: COLORS.lightBlue,
    fontSize: FONT_SIZE.caption,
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
});

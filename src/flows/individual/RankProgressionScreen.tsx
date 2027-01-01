import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Lock, CheckCircle2 } from 'lucide-react-native';
import {
  AppCard,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
  TrustCard,
} from '../../components';
import { RANK_LADDER } from '../../constants/ranks';
import { profileApi } from '../../services/api/modules/profileApi';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';

export const RankProgressionScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    profileApi
      .getPoints()
      .then((res) => setPoints(Number(res?.points ?? res?.trust_points ?? 0)))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Rank Progression" subtitle="F → SSS Ladder" onBack={() => navigation.goBack()} />
      {loading ? (
        <LoadingView text="Loading rank data..." />
      ) : (
        <View style={styles.body}>
          <TrustCard points={points} />
          {RANK_LADDER.map((tier) => {
            const unlocked = points >= tier.minPoints;
            return (
              <AppCard key={tier.code} style={[styles.tierCard, unlocked && styles.tierUnlocked]}>
                <View style={styles.tierTop}>
                  <View style={[styles.badgeCircle, { backgroundColor: tier.bgColor }]}>
                    <Text style={[styles.badgeCode, { color: tier.color }]}>{tier.code}</Text>
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.tierTitle}>
                      Rank {tier.code} — {tier.label}
                    </Text>
                    <Text style={styles.tierMin}>{tier.minPoints.toLocaleString('en-IN')} TP required</Text>
                  </View>
                  {unlocked ? (
                    <StatusBadge label="Unlocked" tone="success" />
                  ) : (
                    <Lock size={18} color={COLORS.textMuted} />
                  )}
                </View>
                <View style={styles.benefits}>
                  {tier.benefits.map((b) => (
                    <View key={b} style={styles.benefitRow}>
                      <CheckCircle2 size={14} color={unlocked ? COLORS.success : COLORS.textMuted} />
                      <Text style={[styles.benefitText, !unlocked && { color: COLORS.textMuted }]}>{b}</Text>
                    </View>
                  ))}
                </View>
              </AppCard>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  flex: { flex: 1 },
  tierCard: { gap: SPACING.sm },
  tierUnlocked: { borderColor: COLORS.borderBlue },
  tierTop: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  badgeCircle: { width: 44, height: 44, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  badgeCode: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold },
  tierTitle: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  tierMin: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  benefits: { gap: 4, marginTop: 4 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  benefitText: { fontSize: FONT_SIZE.xs, color: COLORS.textBody, flex: 1 },
});

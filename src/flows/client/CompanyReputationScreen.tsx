import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
  TrustCard,
  toneForStatus,
} from '../../components';
import { TRUST_MILESTONES_INFO } from '../../constants/ranks';
import { profileApi, verificationApi } from '../../services/api/modules';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';

export const CompanyReputationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [points, setPoints] = useState(0);
  const [verStatus, setVerStatus] = useState('not_started');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([profileApi.getPoints(), verificationApi.getStatus()])
      .then(([pRes, vRes]) => {
        if (pRes.status === 'fulfilled') {
          setPoints(Number(pRes.value?.points ?? pRes.value?.trust_points ?? 0));
        }
        if (vRes.status === 'fulfilled') {
          setVerStatus(String(vRes.value.status ?? vRes.value.verification_status ?? 'not_started'));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Company Reputation" onBack={() => navigation.goBack()} />
      {loading ? (
        <LoadingView text="Loading reputation..." />
      ) : (
        <View style={styles.body}>
          <TrustCard points={points} verified={verStatus === 'verified' || verStatus === 'approved'} />
          <AppCard style={{ gap: SPACING.sm }}>
            <View style={styles.row}>
              <Text style={styles.heading}>Verification Status</Text>
              <StatusBadge label={verStatus} tone={toneForStatus(verStatus)} />
            </View>
            <SecondaryButton
              title="Open Verification Hub"
              size="sm"
              onPress={() => navigation.navigate('VerificationHub')}
            />
          </AppCard>
          <AppCard style={{ gap: SPACING.sm }}>
            <Text style={styles.heading}>Trust Points Breakdown</Text>
            {TRUST_MILESTONES_INFO.map((m) => (
              <View key={m.label} style={styles.row}>
                <Text style={styles.label}>{m.label}</Text>
                <Text style={styles.pts}>+{m.points} TP</Text>
              </View>
            ))}
          </AppCard>
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  label: { fontSize: FONT_SIZE.sm, color: COLORS.textBody },
  pts: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
});

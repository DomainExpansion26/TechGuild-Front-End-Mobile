import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Building2, UserCheck } from 'lucide-react-native';
import {
  AppCard,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { verificationApi } from '../../services/api/modules/verificationApi';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';

export const VerificationHubScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [status, setStatus] = useState<string>('not_started');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    verificationApi
      .getStatus()
      .then((res) => setStatus(String(res.status ?? res.verification_status ?? 'not_started')))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Verification Hub" onBack={() => navigation.goBack()} />
      {loading ? (
        <LoadingView text="Loading status..." />
      ) : (
        <View style={styles.body}>
          <AppCard style={styles.row}>
            <Text style={styles.heading}>Overall Status</Text>
            <StatusBadge label={status} tone={toneForStatus(status)} />
          </AppCard>

          <AppCard style={{ gap: SPACING.md }}>
            <Building2 size={28} color={COLORS.brandBlue} />
            <Text style={styles.title}>Business Verification</Text>
            <Text style={styles.desc}>
              Verify your company with GST Certificate, Incorporation, PAN, Registration, and a cancelled cheque.
            </Text>
            <PrimaryButton
              title="Start Business Verification"
              onPress={() => navigation.navigate('BusinessVerification')}
            />
          </AppCard>

          <AppCard style={{ gap: SPACING.md }}>
            <UserCheck size={28} color={COLORS.brandBlue} />
            <Text style={styles.title}>Individual Verification</Text>
            <Text style={styles.desc}>
              Verify with Aadhaar, PAN, Passport, or Driving License plus a live camera selfie.
            </Text>
            <PrimaryButton
              title="Start Individual Verification"
              onPress={() => navigation.navigate('IndividualVerification')}
            />
          </AppCard>
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  title: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, lineHeight: 19 },
});

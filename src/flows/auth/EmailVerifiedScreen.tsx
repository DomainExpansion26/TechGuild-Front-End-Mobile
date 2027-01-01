import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, XCircle } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppCard,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api/modules/authApi';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'EmailVerified'>;

const TP_STEPS = [
  { label: 'Email Verified', pts: '+10 TP', done: true },
  { label: 'Complete Profile', pts: '+20 TP', done: false },
  { label: 'Verify Identity (KYC)', pts: '+40 TP', done: false },
  { label: 'First Quest / Proposal', pts: '+30 TP', done: false },
];

export const EmailVerifiedScreen: React.FC<Props> = ({ navigation, route }) => {
  const { isAuthenticated } = useAuth();
  const token =
    route.params?.token ||
    route.params?.code ||
    route.params?.key ||
    route.params?.verification_token ||
    '';
  const firedRef = useRef(false);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email address...');

  useEffect(() => {
    if (firedRef.current) {
      return;
    }
    firedRef.current = true;

    if (!token.trim()) {
      setStatus('error');
      setMessage('Verification token is missing or invalid.');
      return;
    }

    (async () => {
      try {
        await authApi.verifyEmail(token.trim());
        setStatus('success');
        setMessage('Your email has been verified! You earned +10 Trust Points.');
      } catch (err) {
        const errMsg = getErrorMessage(err, 'Email verification failed.');
        const lower = errMsg.toLowerCase();
        if (lower.includes('already verified') || lower.includes('already active')) {
          setStatus('success');
          setMessage('Your email is already verified. You can continue signing in.');
        } else {
          setStatus('error');
          setMessage(errMsg);
        }
      }
    })();
  }, [token]);

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Email Verification" onBack={() => navigation.navigate('Login')} />
      <View style={styles.container}>
        {status === 'loading' ? (
          <LoadingView text="Confirming your email..." />
        ) : (
          <AppCard style={styles.card}>
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: status === 'success' ? COLORS.greenPale : COLORS.redPale },
              ]}
            >
              {status === 'success' ? (
                <CheckCircle2 size={38} color={COLORS.success} />
              ) : (
                <XCircle size={38} color={COLORS.error} />
              )}
            </View>
            <Text style={styles.title}>
              {status === 'success' ? 'Email Verified!' : 'Verification Failed'}
            </Text>
            <Text style={styles.desc}>{message}</Text>

            {status === 'success' ? (
              <View style={styles.stepsBox}>
                {TP_STEPS.map((s) => (
                  <View key={s.label} style={styles.stepRow}>
                    <Text style={[styles.stepLabel, s.done && { color: COLORS.successDark, fontWeight: FONT_WEIGHT.bold }]}>
                      {s.done ? '✓ ' : '○ '}
                      {s.label}
                    </Text>
                    <Text style={styles.stepPts}>{s.pts}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            <View style={styles.actions}>
              {status === 'success' ? (
                <PrimaryButton
                  title={isAuthenticated ? 'Choose Account Type' : 'Sign In to Continue'}
                  onPress={() =>
                    isAuthenticated ? navigation.navigate('AccountType') : navigation.replace('Login')
                  }
                />
              ) : (
                <SecondaryButton
                  title="Back to Sign In"
                  onPress={() => navigation.replace('Login')}
                />
              )}
            </View>
          </AppCard>
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: { padding: SPACING.lg },
  card: { alignItems: 'center', padding: SPACING.xl },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: { fontSize: FONT_SIZE.title, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  desc: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: SPACING.xs,
  },
  stepsBox: {
    width: '100%',
    backgroundColor: COLORS.slate50,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  stepRow: { flexDirection: 'row', justifyContent: 'space-between' },
  stepLabel: { fontSize: FONT_SIZE.sm, color: COLORS.textBody },
  stepPts: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  actions: { width: '100%', marginTop: SPACING.lg },
});

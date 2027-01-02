import React, { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Lock, XCircle } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AuthBackdrop,
  BrandLogo,
  LoadingView,
  NoticeBanner,
  PrimaryButton,
  SecondaryButton,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api/modules/authApi';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

const MAIL_IMAGE = require('../../assets/images/mail.png');

type Props = NativeStackScreenProps<AuthStackParamList, 'EmailVerified'>;

const TP_STEPS = [
  { label: 'Email Verified', pts: '+10 Trust Points', done: true },
  { label: 'Profile Completed', pts: '+20 Trust Points', done: false },
  { label: 'Identity Verified', pts: '+40 Trust Points', done: false },
  { label: 'First Project / Proposal', pts: '+30 Trust Points', done: false },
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
        setMessage('You have earned +10 trust points!');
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
    <AuthBackdrop variant="verify" cardStyle={styles.card}>
      <View style={styles.logoWrap}>
        <BrandLogo size={26} monochrome />
      </View>

      {status === 'loading' ? (
        <LoadingView text="Verifying your email..." />
      ) : (
        <>
          {status === 'success' ? (
            <Image source={MAIL_IMAGE} style={styles.mailImg} resizeMode="contain" />
          ) : (
            <View style={styles.errorIconWrap}>
              <XCircle size={40} color={COLORS.error} />
            </View>
          )}

          <Text style={styles.title}>
            {status === 'success' ? 'Email Verified Successfully!' : 'Verification Failed'}
          </Text>

          {status === 'success' ? (
            <View style={styles.rewardCard}>
              <CheckCircle2 size={18} color={COLORS.successDark} />
              <View style={styles.flex}>
                <Text style={styles.rewardTitle}>Email Verified</Text>
                <Text style={styles.rewardSub}>{message}</Text>
              </View>
            </View>
          ) : (
            <NoticeBanner tone="error" message={message} style={styles.errorBanner} />
          )}

          <View style={styles.stepsBox}>
            {TP_STEPS.map((s) => {
              const active = status === 'success' && s.done;
              return (
                <View key={s.label} style={styles.stepRow}>
                  <View
                    style={[
                      styles.stepCircle,
                      active && styles.stepCircleActive,
                    ]}
                  >
                    {active ? (
                      <CheckCircle2 size={14} color={COLORS.white} />
                    ) : (
                      <Lock size={12} color={COLORS.textSecondary} />
                    )}
                  </View>
                  <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>
                    {s.label}
                  </Text>
                  <Text style={styles.stepPts}>{s.pts}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.actions}>
            {status === 'success' ? (
              <PrimaryButton
                title={isAuthenticated ? 'Continue to account type' : 'Sign In to Continue'}
                onPress={() =>
                  isAuthenticated ? navigation.navigate('AccountType') : navigation.replace('Login')
                }
                style={styles.btn}
              />
            ) : (
              <>
                <PrimaryButton
                  title="Resend Verification Email"
                  onPress={() => navigation.replace('EmailVerification')}
                  style={styles.btn}
                />
                <SecondaryButton
                  title="Sign In"
                  onPress={() => navigation.replace('Login')}
                  style={styles.btn}
                />
              </>
            )}
          </View>
        </>
      )}
    </AuthBackdrop>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { alignItems: 'center' },
  logoWrap: { alignSelf: 'center', marginBottom: SPACING.md },
  mailImg: { width: 132, height: 90, marginBottom: SPACING.md },
  errorIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.redPale,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 21,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.blackSoft,
    textAlign: 'center',
    lineHeight: 27,
  },
  rewardCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.greenPale,
    borderWidth: 1,
    borderColor: COLORS.greenLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },
  rewardTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.greenDark,
  },
  rewardSub: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.greenDark,
    marginTop: 1,
  },
  errorBanner: { width: '100%', marginTop: SPACING.md },
  stepsBox: {
    width: '100%',
    backgroundColor: COLORS.slate50,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.slate200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: COLORS.brandBlue,
  },
  stepLabel: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textBody,
  },
  stepLabelActive: {
    color: COLORS.blackSoft,
    fontWeight: FONT_WEIGHT.bold,
  },
  stepPts: {
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.brandBlue,
  },
  actions: {
    width: '100%',
    gap: SPACING.smMd,
    marginTop: SPACING.lg,
  },
  btn: {
    height: 46,
    borderRadius: RADIUS.md,
  },
});

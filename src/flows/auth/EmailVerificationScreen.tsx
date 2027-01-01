import React, { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { MailCheck } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppCard,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../components';
import { APP_CONFIG } from '../../constants/strings';
import { authApi } from '../../services/api/modules/authApi';
import { asyncStorage } from '../../services/storage';
import { showSnackbar, useAppDispatch } from '../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'EmailVerification'>;

export const EmailVerificationScreen: React.FC<Props> = ({ navigation, route }) => {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState(route.params?.email || '');
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!email) {
      asyncStorage
        .getJson<{ email?: string }>(APP_CONFIG.STORAGE_KEYS.PENDING_USER)
        .then((pending) => {
          if (pending?.email) {
            setEmail(pending.email);
          }
        });
    }
  }, [email]);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (!email || cooldown > 0) {
      return;
    }
    setLoading(true);
    try {
      await authApi.resendVerification({ email });
      setCooldown(APP_CONFIG.AUTH.RESEND_COOLDOWN_SECONDS);
      dispatch(showSnackbar({ message: 'Verification email sent!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not resend email.'), type: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader title="Verify Email" onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <AppCard style={styles.card}>
          <View style={styles.iconWrap}>
            <MailCheck size={36} color={COLORS.brandBlue} />
          </View>
          <Text style={styles.title}>Check your inbox</Text>
          <Text style={styles.desc}>
            We sent a verification link to{' '}
            <Text style={styles.email}>{email || 'your email address'}</Text>. Tap the link in that email to activate your account and earn +10 Trust Points.
          </Text>

          <NoticeBanner
            tone="info"
            message="The link opens directly inside TechGuild when tapped from your phone."
            style={{ width: '100%', marginTop: SPACING.md }}
          />

          <View style={styles.actions}>
            <PrimaryButton
              title="I've verified my email — Sign In"
              onPress={() =>
                navigation.replace('Login', {
                  email,
                  message: 'Please sign in after verifying your email to continue.',
                })
              }
            />
            <SecondaryButton
              title={cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Verification Email'}
              onPress={handleResend}
              loading={loading}
              disabled={cooldown > 0 || !email}
            />
            <SecondaryButton
              title="Open Email App"
              onPress={() => Linking.openURL('mailto:').catch(() => undefined)}
            />
          </View>
        </AppCard>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, padding: SPACING.lg, justifyContent: 'center' },
  card: { alignItems: 'center', padding: SPACING.xl },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.iceBlue,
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
    marginTop: SPACING.sm,
  },
  email: { fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  actions: { width: '100%', gap: SPACING.md, marginTop: SPACING.lg },
});

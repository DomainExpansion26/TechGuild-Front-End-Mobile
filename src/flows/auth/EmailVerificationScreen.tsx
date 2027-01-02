import React, { useEffect, useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AuthBackdrop,
  BrandLogo,
  NoticeBanner,
  PrimaryButton,
  SecondaryButton,
} from '../../components';
import { APP_CONFIG } from '../../constants/strings';
import { authApi } from '../../services/api/modules/authApi';
import { asyncStorage } from '../../services/storage';
import { showSnackbar, useAppDispatch } from '../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

const MAIL_COMMENT_IMAGE = require('../../assets/images/mail-comment.png');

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
    <AuthBackdrop
      variant="verify"
      header={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <ArrowLeft size={18} color={COLORS.midnight} />
        </Pressable>
      }
      cardStyle={styles.card}
    >
      <View style={styles.logoWrap}>
        <BrandLogo size={26} monochrome />
      </View>

      <Image source={MAIL_COMMENT_IMAGE} style={styles.illust} resizeMode="contain" />

      <Text style={styles.title}>Verify Your Email To Continue.</Text>
      <Text style={styles.desc}>
        We just sent an email to{' '}
        <Text style={styles.email}>{email || 'your registered email'}</Text>.
        {'\n'}Please check your email and tap the link provided to verify your address.
      </Text>

      <NoticeBanner
        tone="info"
        message="Tip: If you don't see the email within 1–2 minutes, please check your Spam / Junk or Promotions folder."
        style={styles.tipBanner}
      />

      <View style={styles.actions}>
        <PrimaryButton
          title="Open Email App"
          onPress={() => Linking.openURL('mailto:').catch(() => undefined)}
          style={styles.btn}
        />
        <SecondaryButton
          title={cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend verification email'}
          onPress={handleResend}
          loading={loading}
          disabled={cooldown > 0 || !email}
          style={styles.btn}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          navigation.replace('Login', {
            email,
            message: 'Please sign in after verifying your email to continue.',
          })
        }
        style={styles.alreadyLink}
      >
        <Text style={styles.linkText}>I&apos;ve already clicked the email link</Text>
      </Pressable>

      <Text style={styles.trustText}>
        Build trust, unlock more opportunities,{'\n'}Earn Trust Points!
      </Text>
    </AuthBackdrop>
  );
};

const styles = StyleSheet.create({
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    alignItems: 'center',
  },
  logoWrap: {
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  illust: {
    width: 120,
    height: 88,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 21,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.blackSoft,
    textAlign: 'center',
    lineHeight: 27,
  },
  desc: {
    fontSize: FONT_SIZE.sm,
    color: '#59595D',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: SPACING.sm,
  },
  email: {
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.blackSoft,
  },
  tipBanner: {
    width: '100%',
    marginTop: SPACING.lg,
    marginBottom: 0,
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
  alreadyLink: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.xs,
  },
  linkText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.brandBlue,
  },
  trustText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});

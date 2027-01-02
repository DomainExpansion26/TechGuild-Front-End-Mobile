import React, { useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, Mail } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppTextInput,
  AuthBackdrop,
  BrandLogo,
  Divider,
  GitHubIcon,
  GoogleIcon,
  NoticeBanner,
  PrimaryButton,
  SocialAuthButton,
} from '../../components';
import { authApi } from '../../services/api/modules/authApi';
import { launchOAuthFlow, OAuthProvider } from '../../services/auth/oauthLauncher';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage, isValidEmail } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

const MAIL_IMAGE = require('../../assets/images/mail.png');

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation, route }) => {
  const [email, setEmail] = useState(route.params?.email || '');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    const trimmed = email.trim().toLowerCase();
    if (!isValidEmail(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await authApi.forgotPassword({ email: trimmed });
      setEmail(trimmed);
      setSubmitted(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send reset link. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    setError(null);
    setOauthLoading(provider);
    try {
      const callbackParams = await launchOAuthFlow(provider);
      if (callbackParams) {
        navigation.navigate('OAuthCallback', callbackParams);
      }
    } catch (err) {
      setError(getErrorMessage(err, `Failed to start ${provider} sign in.`));
    } finally {
      setOauthLoading(null);
    }
  };

  return (
    <AuthBackdrop
      variant="desk"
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
    >
      <View style={[styles.logoWrap, submitted && styles.logoCenter]}>
        <BrandLogo size={26} monochrome />
      </View>

      {submitted ? (
        <View style={styles.successBox}>
          <Image source={MAIL_IMAGE} style={styles.mailImg} resizeMode="contain" />
          <Text style={[styles.title, styles.textCenter]}>Reset Link Sent!</Text>
          <Text style={[styles.subtitle, styles.textCenter]}>
            We&apos;ve sent a password reset link to{' '}
            <Text style={styles.emailHighlight}>{email.trim()}</Text>
          </Text>
          <PrimaryButton
            title="Open Email App"
            onPress={() => Linking.openURL('mailto:').catch(() => undefined)}
            style={styles.submitBtn}
          />
          <View style={styles.footer}>
            <Text style={styles.footerText}>Remember your password? </Text>
            <Pressable hitSlop={8} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.linkText}>Log In</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          <Text style={styles.title}>Forgot Password?</Text>
          <Text style={styles.subtitle}>
            Enter your email address and we&apos;ll send you a link to reset your password.
          </Text>

          {error ? <NoticeBanner tone="error" message={error} style={styles.errorBanner} /> : null}

          <AppTextInput
            label="Email Address"
            placeholder="Enter your email"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setError(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            leftIcon={<Mail size={16} color="#6A717D" />}
            containerStyle={styles.fieldGap}
          />

          <PrimaryButton
            title={loading ? 'Sending link...' : 'Send Reset Link'}
            onPress={handleSubmit}
            loading={loading}
            disabled={oauthLoading !== null}
            style={styles.submitBtn}
          />

          <Divider label="OR" style={styles.divider} />

          <View style={styles.socialStack}>
            <SocialAuthButton
              title="Continue with Google"
              icon={<GoogleIcon size={18} />}
              onPress={() => handleOAuth('google')}
              loading={oauthLoading === 'google'}
              disabled={loading || oauthLoading !== null}
            />
            <SocialAuthButton
              title="Continue with GitHub"
              icon={<GitHubIcon size={18} />}
              onPress={() => handleOAuth('github')}
              loading={oauthLoading === 'github'}
              disabled={loading || oauthLoading !== null}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Remember your password? </Text>
            <Pressable hitSlop={8} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.linkText}>Log In</Text>
            </Pressable>
          </View>
        </>
      )}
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
  logoWrap: {
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  logoCenter: {
    alignSelf: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.blackSoft,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: '#59595D',
    marginTop: 4,
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  textCenter: {
    textAlign: 'center',
  },
  errorBanner: {
    marginBottom: SPACING.md,
  },
  fieldGap: {
    marginBottom: SPACING.md,
  },
  submitBtn: {
    width: '100%',
    height: 46,
    borderRadius: RADIUS.md,
  },
  divider: {
    marginVertical: SPACING.lg,
  },
  socialStack: {
    gap: SPACING.smMd,
  },
  successBox: {
    alignItems: 'center',
    width: '100%',
  },
  mailImg: {
    width: 140,
    height: 96,
    marginBottom: SPACING.md,
  },
  emailHighlight: {
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.brandBlue,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  footerText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.blackSoft,
    fontWeight: FONT_WEIGHT.medium,
  },
  linkText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.brandBlue,
  },
});

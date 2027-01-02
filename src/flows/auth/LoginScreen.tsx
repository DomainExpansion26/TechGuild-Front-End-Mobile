import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Lock, Mail } from 'lucide-react-native';
import {
  AppTextInput,
  AuthBackdrop,
  AuthCheckbox,
  BrandLogo,
  Divider,
  GitHubIcon,
  GoogleIcon,
  NoticeBanner,
  PasswordInput,
  PrimaryButton,
  SocialAuthButton,
} from '../../components';
import { APP_CONFIG } from '../../constants/strings';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api/apiClient';
import { authApi } from '../../services/api/modules/authApi';
import { launchOAuthFlow, OAuthProvider } from '../../services/auth/oauthLauncher';
import {
  extractAuthTokens,
  extractRoleFromResponse,
  resolveAccountRole,
} from '../../services/auth/roleResolver';
import { asyncStorage } from '../../services/storage';
import { useAppDispatch, showSnackbar } from '../../store';
import { setTwoFaChallenge } from '../../store/slices/authSlice';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage, isValidEmail } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation, route }) => {
  const dispatch = useAppDispatch();
  const { login } = useAuth();

  const [email, setEmail] = useState(route.params?.email || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isServerError, setIsServerError] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (route.params?.message) {
      dispatch(showSnackbar({ message: route.params.message, type: 'info' }));
    }
  }, [route.params?.message, dispatch]);

  useEffect(() => {
    if (!route.params?.email) {
      asyncStorage.getItem(APP_CONFIG.STORAGE_KEYS.REMEMBERED_EMAIL).then((saved) => {
        if (saved) {
          setEmail(saved);
          setRememberMe(true);
        }
      });
    }
  }, [route.params?.email]);

  const handleLogin = async () => {
    setFormError(null);
    setIsServerError(false);
    setEmailError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setFormError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.login({ email: cleanEmail, password });
      const { accessToken, refreshToken, expiresIn, requiresTwoFa, temporaryToken } =
        extractAuthTokens(res);

      if (requiresTwoFa && temporaryToken) {
        await asyncStorage.setJson(APP_CONFIG.STORAGE_KEYS.TWO_FA_CHALLENGE, {
          temporaryToken,
          email: cleanEmail,
        });
        dispatch(setTwoFaChallenge({ temporaryToken, email: cleanEmail }));
        navigation.navigate('TwoFactor', {
          temporaryToken,
          email: cleanEmail,
        });
        return;
      }

      if (!accessToken) {
        setFormError('Sign in succeeded but no access token was returned.');
        return;
      }

      if (rememberMe) {
        await asyncStorage.setItem(APP_CONFIG.STORAGE_KEYS.REMEMBERED_EMAIL, cleanEmail);
      } else {
        await asyncStorage.removeItem(APP_CONFIG.STORAGE_KEYS.REMEMBERED_EMAIL);
      }

      const roleHint = extractRoleFromResponse(res);
      const resolvedRole = await resolveAccountRole(accessToken, roleHint);
      const pendingUser = await asyncStorage.getJson<{
        name?: string;
        firstName?: string;
        lastName?: string;
      }>(APP_CONFIG.STORAGE_KEYS.PENDING_USER);

      const userObj = {
        ...(res.user || res.data?.user || {}),
        email: res.user?.email || res.data?.user?.email || cleanEmail,
        name:
          res.user?.name ||
          res.data?.user?.name ||
          pendingUser?.name ||
          cleanEmail.split('@')[0],
        role: resolvedRole,
      };

      await login({
        user: userObj,
        accessToken,
        refreshToken,
        role: resolvedRole,
        expiresIn,
      });

      dispatch(showSnackbar({ message: 'Signed in successfully.', type: 'success' }));
      if (!resolvedRole) {
        navigation.replace('AccountType', { email: cleanEmail });
      }
    } catch (err) {
      if (err instanceof ApiError && err.data && typeof err.data === 'object') {
        const d = err.data as Record<string, unknown>;
        const tempToken = (d.temporary_token ?? d.temporaryToken) as string | undefined;
        if ((d.requires_2fa || d.requires_two_factor || d.two_factor_required) && tempToken) {
          await asyncStorage.setJson(APP_CONFIG.STORAGE_KEYS.TWO_FA_CHALLENGE, {
            temporaryToken: tempToken,
            email: cleanEmail,
          });
          dispatch(setTwoFaChallenge({ temporaryToken: tempToken, email: cleanEmail }));
          navigation.navigate('TwoFactor', { temporaryToken: tempToken, email: cleanEmail });
          return;
        }
      }

      const status = err instanceof ApiError ? err.status : 0;
      const msg = getErrorMessage(err, 'Unable to sign in. Please try again.');
      const lower = msg.toLowerCase();
      setIsServerError(status === 0 || status === 408 || status >= 500);

      if (
        err instanceof ApiError &&
        err.status === 401 &&
        (lower.includes('verify your email') ||
          lower.includes('email not verified') ||
          lower.includes('unverified email') ||
          lower.includes('email verification'))
      ) {
        setFormError(msg);
        if (redirectTimerRef.current) {
          clearTimeout(redirectTimerRef.current);
        }
        redirectTimerRef.current = setTimeout(() => {
          navigation.navigate('EmailVerification', { email: cleanEmail });
        }, 1200);
        return;
      }

      setFormError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    setFormError(null);
    setOauthLoading(provider);
    try {
      const callbackParams = await launchOAuthFlow(provider);
      if (callbackParams) {
        navigation.navigate('OAuthCallback', callbackParams);
      }
    } catch (err) {
      setFormError(getErrorMessage(err, `Failed to start ${provider} sign in.`));
    } finally {
      setOauthLoading(null);
    }
  };

  return (
    <AuthBackdrop
      variant="desk"
      header={
        navigation.canGoBack?.() ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <ArrowLeft size={18} color={COLORS.midnight} />
          </Pressable>
        ) : null
      }
    >
      <View style={styles.logoWrap}>
        <BrandLogo size={26} monochrome />
      </View>

      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Log in to continue your journey.</Text>

      {formError ? (
        <View style={styles.errorBox}>
          <NoticeBanner tone="error" message={formError} style={styles.errorBanner} />
          {!isServerError ? (
            <Text style={styles.errorHint}>
              Signed up with Google or need a password?{' '}
              <Text
                style={styles.inlineLink}
                onPress={() => navigation.navigate('ForgotPassword', { email: email.trim() })}
              >
                Set or reset password
              </Text>
              {' · '}
              <Text
                style={styles.inlineLink}
                onPress={() => navigation.navigate('EmailVerification', { email: email.trim() })}
              >
                Resend verification email
              </Text>
            </Text>
          ) : null}
        </View>
      ) : null}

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

      <Divider label="OR" style={styles.divider} />

      <AppTextInput
        label="Email Address"
        placeholder="Enter your email"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          setEmailError(null);
          setFormError(null);
        }}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        leftIcon={<Mail size={16} color="#6A717D" />}
        error={emailError}
        containerStyle={styles.fieldGap}
        testID="login-email-input"
      />

      <PasswordInput
        label="Password"
        placeholder="Enter your password"
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          setFormError(null);
        }}
        leftIcon={<Lock size={16} color="#6A717D" />}
        containerStyle={styles.fieldGapLast}
        testID="login-password-input"
      />

      <View style={styles.optionsRow}>
        <AuthCheckbox
          checked={rememberMe}
          onToggle={() => setRememberMe((prev) => !prev)}
          label="Remember me"
          accessibilityLabel="Remember me"
          disabled={loading}
        />
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => navigation.navigate('ForgotPassword', { email: email.trim() })}
        >
          <Text style={styles.linkText}>Forgot Password?</Text>
        </Pressable>
      </View>

      <PrimaryButton
        title="Log in"
        onPress={handleLogin}
        loading={loading}
        disabled={!email.trim() || !password || oauthLoading !== null}
        style={styles.submitBtn}
        testID="login-submit-button"
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don&apos;t have an account? </Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.linkText}>Sign up</Text>
        </Pressable>
      </View>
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
  title: {
    fontSize: 22,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.blackSoft,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: '#59595D',
    marginTop: 2,
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  errorBox: {
    marginBottom: SPACING.md,
  },
  errorBanner: {
    marginBottom: SPACING.xs,
  },
  errorHint: {
    fontSize: FONT_SIZE.caption,
    color: COLORS.redDark,
    lineHeight: 16,
    paddingHorizontal: SPACING.xs,
  },
  inlineLink: {
    color: COLORS.brandBlue,
    fontWeight: FONT_WEIGHT.semibold,
    textDecorationLine: 'underline',
  },
  socialStack: {
    gap: SPACING.smMd,
  },
  divider: {
    marginVertical: SPACING.lg,
  },
  fieldGap: {
    marginBottom: SPACING.md,
  },
  fieldGapLast: {
    marginBottom: SPACING.md,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  linkText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.brandBlue,
  },
  submitBtn: {
    height: 46,
    borderRadius: RADIUS.md,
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
});

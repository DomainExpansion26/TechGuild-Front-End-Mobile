import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Mail, Globe, Code2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppCard,
  AppTextInput,
  BrandLogo,
  Divider,
  NoticeBanner,
  PasswordInput,
  PrimaryButton,
  SecondaryButton,
} from '../../components';
import { APP_CONFIG } from '../../constants/strings';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api/apiClient';
import { authApi } from '../../services/api/modules/authApi';
import { launchOAuthFlow, OAuthProvider } from '../../services/auth/oauthLauncher';
import { extractAuthTokens, extractRoleFromResponse, resolveAccountRole } from '../../services/auth/roleResolver';
import { asyncStorage } from '../../services/storage';
import { useAppDispatch, showSnackbar } from '../../store';
import { setTwoFaChallenge } from '../../store/slices/authSlice';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { getErrorMessage, isValidEmail } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { login } = useAuth();

  const [email, setEmail] = useState(route.params?.email || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'github' | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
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
      const pendingUser = await asyncStorage.getJson<{ name?: string; firstName?: string; lastName?: string }>(
        APP_CONFIG.STORAGE_KEYS.PENDING_USER,
      );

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
      // Check if backend returned a 2FA challenge inside an error response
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

      const msg = getErrorMessage(err, 'Unable to sign in. Please try again.');
      const lower = msg.toLowerCase();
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
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + SPACING.xxl, paddingBottom: insets.bottom + SPACING.xxl },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.brandHeader}>
        <BrandLogo size={32} />
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to your TechGuild account to continue</Text>
      </View>

      <AppCard>
        {formError ? <NoticeBanner tone="error" message={formError} /> : null}

        <AppTextInput
          label="Email Address"
          placeholder="Enter your email address"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            setEmailError(null);
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          leftIcon={<Mail size={18} color={COLORS.textSecondary} />}
          error={emailError}
          required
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
          required
          testID="login-password-input"
        />

        <View style={styles.optionsRow}>
          <View style={styles.rememberRow}>
            <Switch
              value={rememberMe}
              onValueChange={setRememberMe}
              trackColor={{ false: COLORS.slate200, true: COLORS.brandBlue }}
              thumbColor={COLORS.white}
              accessibilityLabel="Remember email"
            />
            <Text style={styles.rememberText}>Remember email</Text>
          </View>
          <Pressable onPress={() => navigation.navigate('ForgotPassword', { email: email.trim() })}>
            <Text style={styles.linkText}>Forgot password?</Text>
          </Pressable>
        </View>

        <PrimaryButton
          title="Sign In"
          onPress={handleLogin}
          loading={loading}
          disabled={!email.trim() || !password || oauthLoading !== null}
          testID="login-submit-button"
        />

        <Divider label="OR CONTINUE WITH" style={{ marginVertical: SPACING.lg }} />

        <View style={styles.socialRow}>
          <SecondaryButton
            title="Google"
            icon={<Globe size={18} color={COLORS.brandBlue} />}
            onPress={() => handleOAuth('google')}
            loading={oauthLoading === 'google'}
            disabled={loading || oauthLoading !== null}
            fullWidth={false}
            style={styles.flex}
          />
          <SecondaryButton
            title="GitHub"
            icon={<Code2 size={18} color={COLORS.midnight} />}
            onPress={() => handleOAuth('github')}
            loading={oauthLoading === 'github'}
            disabled={loading || oauthLoading !== null}
            fullWidth={false}
            style={styles.flex}
          />
        </View>
      </AppCard>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don&apos;t have an account? </Text>
        <Pressable onPress={() => navigation.navigate('Register')}>
          <Text style={styles.linkText}>Create Account</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  container: { paddingHorizontal: SPACING.lg },
  flex: { flex: 1 },
  brandHeader: { marginBottom: SPACING.xl, gap: SPACING.xs },
  title: {
    fontSize: FONT_SIZE.titleLg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
    marginTop: SPACING.md,
  },
  subtitle: { fontSize: FONT_SIZE.md, color: COLORS.textSecondary },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  rememberText: { fontSize: FONT_SIZE.xs, color: COLORS.textBody },
  linkText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.brandBlue,
  },
  socialRow: { flexDirection: 'row', gap: SPACING.md },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.xl,
  },
  footerText: { fontSize: FONT_SIZE.sm, color: COLORS.textSecondary },
});

import React, { useState } from 'react';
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
import { authApi } from '../../services/api/modules/authApi';
import { launchOAuthFlow, OAuthProvider } from '../../services/auth/oauthLauncher';
import { asyncStorage } from '../../services/storage';
import { showSnackbar, useAppDispatch } from '../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage, isValidEmail, validatePassword } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleOAuth = async (provider: OAuthProvider) => {
    setError(null);
    setOauthLoading(provider);
    try {
      const callbackParams = await launchOAuthFlow(provider);
      if (callbackParams) {
        navigation.navigate('OAuthCallback', callbackParams);
      }
    } catch (err) {
      setError(getErrorMessage(err, `Failed to start ${provider} sign up.`));
    } finally {
      setOauthLoading(null);
    }
  };

  const handleRegister = async () => {
    setError(null);
    const fn = firstName.trim();
    const ln = lastName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!fn || !ln) {
      setError('First name and last name are required.');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    const pwdErr = validatePassword(password, APP_CONFIG.AUTH.PASSWORD_MIN_LENGTH);
    if (pwdErr) {
      setError(pwdErr);
      return;
    }
    if (!termsAccepted) {
      setError('Please accept the TechGuild User Agreement and Privacy Policy.');
      return;
    }

    setLoading(true);
    try {
      await authApi.register({
        first_name: fn,
        last_name: ln,
        email: cleanEmail,
        password,
      });

      await asyncStorage.setJson(APP_CONFIG.STORAGE_KEYS.PENDING_USER, {
        firstName: fn,
        lastName: ln,
        name: `${fn} ${ln}`,
        email: cleanEmail,
      });

      dispatch(showSnackbar({ message: 'Account created! Please verify your email.', type: 'success' }));
      navigation.replace('EmailVerification', {
        email: cleanEmail,
        firstName: fn,
        lastName: ln,
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please try again.'));
    } finally {
      setLoading(false);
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

      <Text style={styles.title}>Sign Up</Text>
      <Text style={styles.subtitle}>Start your TechGuild Journey</Text>

      {error ? <NoticeBanner tone="error" message={error} style={styles.errorBanner} /> : null}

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

      <View style={styles.nameRow}>
        <AppTextInput
          placeholder="First Name"
          accessibilityLabel="First Name"
          autoComplete="name-given"
          value={firstName}
          onChangeText={setFirstName}
          containerStyle={styles.nameField}
          testID="register-first-name"
        />
        <AppTextInput
          placeholder="Last Name"
          accessibilityLabel="Last Name"
          autoComplete="name-family"
          value={lastName}
          onChangeText={setLastName}
          containerStyle={styles.nameField}
          testID="register-last-name"
        />
      </View>

      <AppTextInput
        placeholder="Enter your email"
        accessibilityLabel="Email Address"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        leftIcon={<Mail size={16} color="#6A717D" />}
        containerStyle={styles.fieldGap}
        testID="register-email"
      />

      <PasswordInput
        placeholder="Enter your password"
        accessibilityLabel="Password"
        value={password}
        onChangeText={setPassword}
        helperText="Minimum 8 characters"
        leftIcon={<Lock size={16} color="#6A717D" />}
        containerStyle={styles.fieldGap}
        testID="register-password"
      />

      <AuthCheckbox
        checked={termsAccepted}
        onToggle={() => setTermsAccepted((prev) => !prev)}
        accessibilityLabel="Agree to TechGuild User Agreement and Privacy Policy"
        disabled={loading}
        style={styles.termsRow}
        label={
          <Text style={styles.termsText}>
            I agree to the{' '}
            <Text style={styles.linkText} onPress={() => navigation.navigate('LegalInfo', { type: 'terms' })}>
              TechGuild User Agreement
            </Text>{' '}
            and{' '}
            <Text style={styles.linkText} onPress={() => navigation.navigate('LegalInfo', { type: 'privacy' })}>
              Privacy Policy
            </Text>
          </Text>
        }
      />

      <PrimaryButton
        title="Join TechGuild"
        onPress={handleRegister}
        loading={loading}
        disabled={oauthLoading !== null}
        style={styles.submitBtn}
        testID="register-submit-button"
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.linkText}>Login</Text>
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
  errorBanner: {
    marginBottom: SPACING.md,
  },
  socialStack: {
    gap: SPACING.smMd,
  },
  divider: {
    marginVertical: SPACING.lg,
  },
  nameRow: {
    flexDirection: 'row',
    gap: SPACING.smMd,
  },
  nameField: {
    flex: 1,
    marginBottom: SPACING.md,
  },
  fieldGap: {
    marginBottom: SPACING.md,
  },
  termsRow: {
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },
  termsText: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    color: COLORS.blackSoft,
    lineHeight: 18,
  },
  linkText: {
    color: COLORS.brandBlue,
    fontWeight: FONT_WEIGHT.semibold,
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

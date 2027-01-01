import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Code2, Globe } from 'lucide-react-native';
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
import { authApi } from '../../services/api/modules/authApi';
import { launchOAuthFlow, OAuthProvider } from '../../services/auth/oauthLauncher';
import { asyncStorage } from '../../services/storage';
import { showSnackbar, useAppDispatch } from '../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { getErrorMessage, isValidEmail, validatePassword } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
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
      setError('Please accept the Terms of Service and Privacy Policy.');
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

      // Never store password in AsyncStorage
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
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + SPACING.xl, paddingBottom: insets.bottom + SPACING.xxl },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <BrandLogo size={30} />
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>Join TechGuild to collaborate on quests with escrow security</Text>
      </View>

      <AppCard>
        {error ? <NoticeBanner tone="error" message={error} /> : null}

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

        <Divider label="OR SIGN UP WITH EMAIL" style={{ marginVertical: SPACING.lg }} />

        <View style={styles.nameRow}>
          <AppTextInput
            label="First Name"
            placeholder="First name"
            value={firstName}
            onChangeText={setFirstName}
            required
            containerStyle={styles.flex}
            testID="register-first-name"
          />
          <AppTextInput
            label="Last Name"
            placeholder="Last name"
            value={lastName}
            onChangeText={setLastName}
            required
            containerStyle={styles.flex}
            testID="register-last-name"
          />
        </View>

        <AppTextInput
          label="Email Address"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          required
          testID="register-email"
        />

        <PasswordInput
          label="Password"
          placeholder="At least 8 characters"
          value={password}
          onChangeText={setPassword}
          helperText="Minimum 8 characters"
          required
          testID="register-password"
        />

        <View style={styles.termsRow}>
          <Switch
            value={termsAccepted}
            onValueChange={setTermsAccepted}
            trackColor={{ false: COLORS.slate200, true: COLORS.brandBlue }}
            thumbColor={COLORS.white}
            accessibilityLabel="Accept terms and privacy policy"
          />
          <Text style={styles.termsText}>
            I agree to the{' '}
            <Text style={styles.linkText} onPress={() => navigation.navigate('LegalInfo', { type: 'terms' })}>
              Terms of Service
            </Text>{' '}
            and{' '}
            <Text style={styles.linkText} onPress={() => navigation.navigate('LegalInfo', { type: 'privacy' })}>
              Privacy Policy
            </Text>
          </Text>
        </View>

        <PrimaryButton
          title="Create Account"
          onPress={handleRegister}
          loading={loading}
          disabled={oauthLoading !== null}
          testID="register-submit-button"
        />
      </AppCard>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <Pressable onPress={() => navigation.navigate('Login')}>
          <Text style={styles.linkText}>Sign In</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  container: { paddingHorizontal: SPACING.lg },
  flex: { flex: 1 },
  header: { marginBottom: SPACING.xl, gap: SPACING.xs },
  title: {
    fontSize: FONT_SIZE.title,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
    marginTop: SPACING.md,
  },
  subtitle: { fontSize: FONT_SIZE.sm, color: COLORS.textSecondary, lineHeight: 20 },
  nameRow: { flexDirection: 'row', gap: SPACING.md },
  socialRow: { flexDirection: 'row', gap: SPACING.md },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  termsText: { flex: 1, fontSize: FONT_SIZE.xs, color: COLORS.textBody, lineHeight: 18 },
  linkText: { color: COLORS.brandBlue, fontWeight: FONT_WEIGHT.semibold },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.xl },
  footerText: { fontSize: FONT_SIZE.sm, color: COLORS.textSecondary },
});

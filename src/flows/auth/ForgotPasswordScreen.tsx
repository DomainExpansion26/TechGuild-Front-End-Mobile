import React, { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Mail } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppCard,
  AppTextInput,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../components';
import { authApi } from '../../services/api/modules/authApi';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage, isValidEmail } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation, route }) => {
  const [email, setEmail] = useState(route.params?.email || '');
  const [loading, setLoading] = useState(false);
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
      setSubmitted(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send reset link. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Forgot Password" onBack={() => navigation.goBack()} />
      <View style={styles.container}>
        <AppCard>
          {submitted ? (
            <View style={styles.successBox}>
              <View style={styles.iconWrap}>
                <CheckCircle2 size={36} color={COLORS.success} />
              </View>
              <Text style={styles.title}>Reset link sent</Text>
              <Text style={styles.desc}>
                If an account exists for {email.trim()}, we sent instructions to reset your password.
              </Text>
              <View style={styles.actions}>
                <PrimaryButton
                  title="Open Email App"
                  onPress={() => Linking.openURL('mailto:').catch(() => undefined)}
                />
                <SecondaryButton title="Back to Sign In" onPress={() => navigation.navigate('Login')} />
              </View>
            </View>
          ) : (
            <>
              <Text style={styles.title}>Reset your password</Text>
              <Text style={styles.desc}>
                Enter the email linked to your TechGuild account and we&apos;ll send you a reset link.
              </Text>
              {error ? <NoticeBanner tone="error" message={error} style={{ marginTop: SPACING.md }} /> : null}
              <AppTextInput
                label="Email Address"
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon={<Mail size={18} color={COLORS.textSecondary} />}
                containerStyle={{ marginTop: SPACING.md }}
                required
              />
              <PrimaryButton title="Send Reset Link" onPress={handleSubmit} loading={loading} />
            </>
          )}
        </AppCard>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: { padding: SPACING.lg },
  successBox: { alignItems: 'center' },
  iconWrap: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.greenPale,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textSecondary, marginTop: SPACING.xs, lineHeight: 20, textAlign: 'left' },
  actions: { width: '100%', gap: SPACING.md, marginTop: SPACING.lg },
});

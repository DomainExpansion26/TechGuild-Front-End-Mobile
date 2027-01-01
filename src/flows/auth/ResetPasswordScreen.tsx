import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckCircle2 } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppCard,
  NoticeBanner,
  PasswordInput,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
} from '../../components';
import { APP_CONFIG } from '../../constants/strings';
import { authApi } from '../../services/api/modules/authApi';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage, validatePassword } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>;

export const ResetPasswordScreen: React.FC<Props> = ({ navigation, route }) => {
  // Query param precedence matches website Resetpass.jsx
  const token = (
    route.params?.token ||
    route.params?.reset_token ||
    route.params?.t ||
    ''
  ).trim();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!token) {
      setError('Password reset token is missing. Please reopen the link from your email.');
      return;
    }
    const pwdErr = validatePassword(newPassword, APP_CONFIG.AUTH.PASSWORD_MIN_LENGTH);
    if (pwdErr) {
      setError(pwdErr);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword({ token, new_password: newPassword });
      setNewPassword('');
      setConfirmPassword('');
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not reset password. The link may have expired.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Reset Password" onBack={() => navigation.navigate('Login')} />
      <View style={styles.container}>
        <AppCard>
          {done ? (
            <View style={styles.successBox}>
              <View style={styles.iconWrap}>
                <CheckCircle2 size={36} color={COLORS.success} />
              </View>
              <Text style={styles.title}>Password updated</Text>
              <Text style={styles.desc}>Your password has been reset successfully. You can sign in now.</Text>
              <PrimaryButton
                title="Sign In"
                onPress={() => navigation.replace('Login')}
                style={{ marginTop: SPACING.lg }}
              />
            </View>
          ) : (
            <>
              {!token ? (
                <NoticeBanner
                  tone="warning"
                  message="No reset token detected. Please open the password reset link from your email."
                />
              ) : null}
              {error ? <NoticeBanner tone="error" message={error} /> : null}
              <PasswordInput
                label="New Password"
                placeholder="Enter new password (min 8 chars)"
                value={newPassword}
                onChangeText={setNewPassword}
                required
              />
              <PasswordInput
                label="Confirm New Password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                required
              />
              <PrimaryButton
                title="Reset Password"
                onPress={handleSubmit}
                loading={loading}
                disabled={!token}
              />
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
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.xs },
});

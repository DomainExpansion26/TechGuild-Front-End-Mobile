import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, Lock } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AuthBackdrop,
  BrandLogo,
  NoticeBanner,
  PasswordInput,
  PrimaryButton,
} from '../../components';
import { APP_CONFIG } from '../../constants/strings';
import { authApi } from '../../services/api/modules/authApi';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage, validatePassword } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

const TICK_IMAGE = require('../../assets/images/tick.png');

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
    <AuthBackdrop
      variant="desk"
      header={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to sign in"
          onPress={() => navigation.navigate('Login')}
          style={styles.backBtn}
        >
          <ArrowLeft size={18} color={COLORS.midnight} />
        </Pressable>
      }
    >
      <View style={[styles.logoWrap, done && styles.logoCenter]}>
        <BrandLogo size={26} monochrome />
      </View>

      {done ? (
        <View style={styles.successBox}>
          <Image source={TICK_IMAGE} style={styles.tickImg} resizeMode="contain" />
          <Text style={[styles.title, styles.textCenter]}>Password reset successful!</Text>
          <Text style={[styles.subtitle, styles.textCenter]}>
            Your password has been updated successfully.
          </Text>
          <PrimaryButton
            title="Continue to Log in"
            onPress={() => navigation.replace('Login')}
            style={styles.submitBtn}
          />
          <Pressable hitSlop={8} onPress={() => navigation.navigate('Welcome')} style={styles.backLinkWrap}>
            <Text style={styles.linkText}>Back to Home</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <Text style={styles.title}>Reset Your Password</Text>
          <Text style={styles.subtitle}>
            Enter your new password below.{'\n'}Make sure it&apos;s strong and unique.
          </Text>

          {!token ? (
            <NoticeBanner
              tone="warning"
              message="No reset token detected. Please open the password reset link from your email."
              style={styles.banner}
            />
          ) : null}
          {error ? <NoticeBanner tone="error" message={error} style={styles.banner} /> : null}

          <PasswordInput
            label="New Password"
            placeholder="Enter new password"
            value={newPassword}
            onChangeText={setNewPassword}
            leftIcon={<Lock size={16} color="#6A717D" />}
            containerStyle={styles.fieldGap}
            required
          />
          <PasswordInput
            label="Confirm New Password"
            placeholder="Confirm your new password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            leftIcon={<Lock size={16} color="#6A717D" />}
            containerStyle={styles.fieldGapLast}
            required
          />
          <PrimaryButton
            title={loading ? 'Updating...' : 'Reset Password'}
            onPress={handleSubmit}
            loading={loading}
            disabled={!token}
            style={styles.submitBtn}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Login')}
            style={styles.backRow}
          >
            <ArrowLeft size={16} color={COLORS.brandBlue} />
            <Text style={styles.linkText}>Back to log in</Text>
          </Pressable>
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
  textCenter: { textAlign: 'center' },
  banner: { marginBottom: SPACING.md },
  fieldGap: { marginBottom: SPACING.md },
  fieldGapLast: { marginBottom: SPACING.lg },
  submitBtn: {
    width: '100%',
    height: 46,
    borderRadius: RADIUS.md,
  },
  successBox: { alignItems: 'center', width: '100%' },
  tickImg: { width: 76, height: 76, marginBottom: SPACING.md },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: SPACING.lg,
  },
  backLinkWrap: { marginTop: SPACING.lg },
  linkText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.brandBlue,
  },
});

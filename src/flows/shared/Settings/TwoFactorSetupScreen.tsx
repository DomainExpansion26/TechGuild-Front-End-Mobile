import React, { useState } from 'react';
import { Image, Share, StyleSheet, Text, View } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { Copy, Share2, ShieldCheck } from 'lucide-react-native';
import {
  AppCard,
  DangerButton,
  NoticeBanner,
  OtpInput,
  PasswordInput,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { twoFaApi, TwoFaSetupResponse } from '../../../services/api/modules/twoFaApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../../theme';
import { getErrorMessage } from '../../../utils';

export const TwoFactorSetupScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user, updateUser } = useAuth();
  const enabled = Boolean(user?.two_factor_enabled);

  const [setupData, setSetupData] = useState<TwoFaSetupResponse | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [password, setPassword] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartSetup = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await twoFaApi.setup();
      setSetupData(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not initiate 2FA setup.'));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifySetup = async () => {
    if (totpCode.length !== 6) {
      setError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await twoFaApi.verifySetup({ code: totpCode });
      setRecoveryCodes(res.recovery_codes || []);
      await updateUser({ two_factor_enabled: true });
      dispatch(showSnackbar({ message: '2FA enabled successfully!', type: 'success' }));
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid code. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const handleRegenerate = async () => {
    if (!password) {
      setError('Enter your password to regenerate recovery codes.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await twoFaApi.regenerateRecoveryCodes({ password });
      setRecoveryCodes(res.recovery_codes || []);
      setPassword('');
      dispatch(showSnackbar({ message: 'Recovery codes regenerated.', type: 'success' }));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not regenerate codes.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async () => {
    if (!password || disableCode.length !== 6) {
      setError('Enter your password and current 6-digit TOTP code.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await twoFaApi.disable({ password, code: disableCode });
      await updateUser({ two_factor_enabled: false });
      setPassword('');
      setDisableCode('');
      setSetupData(null);
      setRecoveryCodes([]);
      dispatch(showSnackbar({ message: 'Two-factor authentication disabled.', type: 'info' }));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not disable 2FA.'));
    } finally {
      setBusy(false);
    }
  };

  const codesText = recoveryCodes.join('\n');

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Two-Factor Authentication" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        {error ? <NoticeBanner tone="error" message={error} /> : null}

        {recoveryCodes.length > 0 ? (
          <AppCard style={{ gap: SPACING.md }}>
            <Text style={styles.title}>Save Your Recovery Codes</Text>
            <Text style={styles.muted}>
              Store these single-use backup codes safely. Each code can be used once if you lose your authenticator app.
            </Text>
            <View style={styles.codesBox}>
              {recoveryCodes.map((c) => (
                <Text key={c} style={styles.codeItem}>
                  {c}
                </Text>
              ))}
            </View>
            <View style={styles.btnRow}>
              <SecondaryButton
                title="Copy"
                icon={<Copy size={15} color={COLORS.brandBlue} />}
                fullWidth={false}
                size="sm"
                style={{ flex: 1 }}
                onPress={() => {
                  Clipboard.setString(codesText);
                  dispatch(showSnackbar({ message: 'Backup codes copied.', type: 'success' }));
                }}
              />
              <SecondaryButton
                title="Share / Save"
                icon={<Share2 size={15} color={COLORS.brandBlue} />}
                fullWidth={false}
                size="sm"
                style={{ flex: 1 }}
                onPress={() => Share.share({ message: `TechGuild Recovery Codes:\n${codesText}` })}
              />
            </View>
          </AppCard>
        ) : null}

        {enabled ? (
          <AppCard style={{ gap: SPACING.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.sm }}>
              <ShieldCheck size={22} color={COLORS.success} />
              <Text style={styles.title}>2FA is Enabled</Text>
            </View>
            <PasswordInput label="Account Password" value={password} onChangeText={setPassword} />
            <SecondaryButton title="Regenerate Recovery Codes" onPress={handleRegenerate} loading={busy} />
            <Text style={[styles.muted, { marginTop: SPACING.sm }]}>To disable 2FA, enter your current 6-digit code:</Text>
            <OtpInput value={disableCode} onChange={setDisableCode} length={6} numeric />
            <DangerButton title="Disable 2FA" onPress={handleDisable} loading={busy} />
          </AppCard>
        ) : !setupData ? (
          <AppCard style={{ gap: SPACING.md }}>
            <Text style={styles.title}>Enable Authenticator App (TOTP)</Text>
            <Text style={styles.muted}>
              Protect sign-ins and escrow approvals using Google Authenticator, Microsoft Authenticator, or Authy.
            </Text>
            <PrimaryButton title="Start 2FA Setup" onPress={handleStartSetup} loading={busy} />
          </AppCard>
        ) : (
          <AppCard style={{ gap: SPACING.md }}>
            <Text style={styles.title}>Scan QR or Enter Secret</Text>
            {setupData.qr_code_image ? (
              <Image
                source={{ uri: setupData.qr_code_image }}
                style={styles.qrImg}
                resizeMode="contain"
              />
            ) : null}
            {setupData.secret ? (
              <View style={styles.secretBox}>
                <Text style={styles.secretText}>{setupData.secret}</Text>
                <SecondaryButton
                  title="Copy Secret"
                  size="sm"
                  fullWidth={false}
                  onPress={() => {
                    Clipboard.setString(setupData.secret || '');
                    dispatch(showSnackbar({ message: 'Secret copied!', type: 'success' }));
                  }}
                />
              </View>
            ) : null}
            {setupData.provisioning_uri ? (
              <SecondaryButton
                title="Copy Setup URI"
                size="sm"
                onPress={() => {
                  Clipboard.setString(setupData.provisioning_uri || '');
                  dispatch(showSnackbar({ message: 'Provisioning URI copied!', type: 'success' }));
                }}
              />
            ) : null}
            <OtpInput value={totpCode} onChange={setTotpCode} length={6} numeric />
            <PrimaryButton title="Verify & Enable 2FA" onPress={handleVerifySetup} loading={busy} />
          </AppCard>
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  title: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  muted: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, lineHeight: 18 },
  qrImg: { width: 200, height: 200, alignSelf: 'center', borderRadius: RADIUS.lg },
  secretBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.slate50, padding: SPACING.md, borderRadius: RADIUS.lg },
  secretText: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue, flex: 1 },
  codesBox: { backgroundColor: COLORS.slate50, padding: SPACING.md, borderRadius: RADIUS.lg, flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  codeItem: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, width: '45%' },
  btnRow: { flexDirection: 'row', gap: SPACING.md },
});

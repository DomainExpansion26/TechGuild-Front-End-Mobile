import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AuthBackdrop,
  BrandLogo,
  NoticeBanner,
  OtpInput,
  PrimaryButton,
} from '../../components';
import { APP_CONFIG } from '../../constants/strings';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api/apiClient';
import { twoFaApi } from '../../services/api/modules/twoFaApi';
import {
  extractAuthTokens,
  extractRoleFromResponse,
  resolveAccountRole,
} from '../../services/auth/roleResolver';
import { asyncStorage } from '../../services/storage';
import { showSnackbar, useAppDispatch, useAppSelector } from '../../store';
import { setTwoFaChallenge } from '../../store/slices/authSlice';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'TwoFactor'>;

export const TwoFactorScreen: React.FC<Props> = ({ navigation, route }) => {
  const dispatch = useAppDispatch();
  const { login } = useAuth();
  const storedChallenge = useAppSelector((s) => s.auth.twoFaChallenge);

  const [mode, setMode] = useState<'authenticator' | 'recovery'>('authenticator');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tempToken, setTempToken] = useState(
    route.params?.temporaryToken || storedChallenge?.temporaryToken || '',
  );
  const [email, setEmail] = useState(route.params?.email || storedChallenge?.email || '');

  useEffect(() => {
    if (tempToken) {
      return;
    }
    asyncStorage
      .getJson<{ temporaryToken?: string; email?: string }>(APP_CONFIG.STORAGE_KEYS.TWO_FA_CHALLENGE)
      .then((c) => {
        if (c?.temporaryToken) {
          setTempToken(c.temporaryToken);
          setEmail(c.email || '');
        } else {
          dispatch(showSnackbar({ message: 'Two-factor challenge expired. Please sign in again.', type: 'warning' }));
          navigation.replace('Login');
        }
      });
  }, [tempToken, dispatch, navigation]);

  const requiredLength =
    mode === 'authenticator'
      ? APP_CONFIG.AUTH.TWO_FA_CODE_LENGTHS.AUTHENTICATOR
      : APP_CONFIG.AUTH.TWO_FA_CODE_LENGTHS.RECOVERY;

  const handleVerify = async () => {
    setError(null);
    if (code.length !== requiredLength) {
      setError(`Please enter the complete ${requiredLength}-${mode === 'authenticator' ? 'digit' : 'character'} code.`);
      return;
    }

    setLoading(true);
    try {
      const res =
        mode === 'authenticator'
          ? await twoFaApi.verifyLogin({ temporary_token: tempToken, code })
          : await twoFaApi.verifyRecoveryCode({ temporary_token: tempToken, code });

      const { accessToken, refreshToken, expiresIn } = extractAuthTokens(res);
      if (!accessToken) {
        setError('Verification succeeded but no access token was returned.');
        return;
      }

      await asyncStorage.removeItem(APP_CONFIG.STORAGE_KEYS.TWO_FA_CHALLENGE);
      dispatch(setTwoFaChallenge(null));

      const resolvedRole = await resolveAccountRole(accessToken, extractRoleFromResponse(res));
      await login({
        user: {
          ...(res.user || res.data?.user || {}),
          email: res.user?.email || email,
          role: resolvedRole,
        },
        accessToken,
        refreshToken,
        role: resolvedRole,
        expiresIn,
      });

      dispatch(showSnackbar({ message: 'Two-factor verification complete.', type: 'success' }));
      if (!resolvedRole) {
        navigation.replace('AccountType', { email });
      }
    } catch (err) {
      const msg = getErrorMessage(err, 'Invalid verification code.');
      setError(msg);
      setCode('');
      const lower = msg.toLowerCase();
      const expired =
        (err instanceof ApiError && [403, 404, 410].includes(err.status)) ||
        lower.includes('temporary') ||
        lower.includes('challenge') ||
        lower.includes('expired');
      if (expired) {
        await asyncStorage.removeItem(APP_CONFIG.STORAGE_KEYS.TWO_FA_CHALLENGE);
        dispatch(setTwoFaChallenge(null));
        navigation.replace('Login');
      }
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
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <ArrowLeft size={18} color={COLORS.midnight} />
        </Pressable>
      }
    >
      <View style={styles.logoWrap}>
        <BrandLogo size={26} monochrome />
      </View>

      <View style={styles.iconWrap}>
        <ShieldCheck size={28} color={COLORS.brandBlue} />
      </View>

      <Text style={styles.title}>Enter your code</Text>
      <Text style={styles.subtitle}>
        {mode === 'authenticator'
          ? 'Enter the 6-digit code from your Authenticator app.'
          : 'Enter one of your 9-character single-use recovery codes.'}
      </Text>

      <View style={styles.modeRow}>
        <Pressable
          onPress={() => {
            setMode('authenticator');
            setCode('');
            setError(null);
          }}
          style={[styles.modeBtn, mode === 'authenticator' && styles.modeBtnActive]}
        >
          <Text style={[styles.modeText, mode === 'authenticator' && styles.modeTextActive]}>
            Authenticator App
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setMode('recovery');
            setCode('');
            setError(null);
          }}
          style={[styles.modeBtn, mode === 'recovery' && styles.modeBtnActive]}
        >
          <Text style={[styles.modeText, mode === 'recovery' && styles.modeTextActive]}>
            Recovery Code
          </Text>
        </Pressable>
      </View>

      {error ? <NoticeBanner tone="error" message={error} style={styles.banner} /> : null}

      <View style={styles.otpWrap}>
        <OtpInput
          value={code}
          onChange={setCode}
          length={requiredLength}
          numeric={mode === 'authenticator'}
        />
      </View>

      <PrimaryButton
        title={loading ? 'Verifying...' : 'Verify & Continue'}
        onPress={handleVerify}
        loading={loading}
        disabled={code.length !== requiredLength}
        style={styles.submitBtn}
      />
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
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 22,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.blackSoft,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONT_SIZE.sm,
    color: '#59595D',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 20,
  },
  modeRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.slate100,
    borderRadius: RADIUS.md,
    padding: 4,
    marginTop: SPACING.lg,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: COLORS.white,
    ...SHADOWS.xs,
  },
  modeText: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textSecondary },
  modeTextActive: { color: COLORS.brandBlue },
  banner: { marginTop: SPACING.md, marginBottom: 0 },
  otpWrap: { marginVertical: SPACING.xl },
  submitBtn: { height: 46, borderRadius: RADIUS.md },
});

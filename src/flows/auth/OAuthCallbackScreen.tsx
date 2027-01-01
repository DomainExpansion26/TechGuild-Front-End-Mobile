import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ErrorState, LoadingView, ScreenContainer, ScreenHeader } from '../../components';
import { APP_CONFIG } from '../../constants/strings';
import { useAuth } from '../../context/AuthContext';
import { oauthApi } from '../../services/api/modules/oauthApi';
import { extractAuthTokens, extractRoleFromResponse, resolveAccountRole } from '../../services/auth/roleResolver';
import { asyncStorage } from '../../services/storage';
import { useAppDispatch } from '../../store';
import { setTwoFaChallenge } from '../../store/slices/authSlice';
import { SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'OAuthCallback'>;

export const OAuthCallbackScreen: React.FC<Props> = ({ navigation, route }) => {
  const { login } = useAuth();
  const dispatch = useAppDispatch();
  const ranRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ranRef.current) {
      return;
    }
    ranRef.current = true;

    const params = route.params || {};
    const provider = params.provider === 'github' ? 'github' : 'google';

    (async () => {
      try {
        let accessToken = params.token || null;
        let refreshToken = params.refresh_token || null;
        let expiresIn: number | null = null;
        let roleHint = params.role || null;
        let email = params.email || '';
        let name = params.name || '';
        let requiresAccountType = false;

        if (params.code) {
          const res =
            provider === 'github'
              ? await oauthApi.handleGithubCallback(params.code, params.state)
              : await oauthApi.handleGoogleCallback(params.code, params.state);

          const parsed = extractAuthTokens(res);
          if (parsed.requiresTwoFa && parsed.temporaryToken) {
            await asyncStorage.setJson(APP_CONFIG.STORAGE_KEYS.TWO_FA_CHALLENGE, {
              temporaryToken: parsed.temporaryToken,
              email,
            });
            dispatch(setTwoFaChallenge({ temporaryToken: parsed.temporaryToken, email }));
            navigation.replace('TwoFactor', {
              temporaryToken: parsed.temporaryToken,
              email,
            });
            return;
          }

          accessToken = parsed.accessToken;
          refreshToken = parsed.refreshToken;
          expiresIn = parsed.expiresIn;
          roleHint = extractRoleFromResponse(res) || roleHint;
          email = res.user?.email || res.data?.user?.email || email;
          name = res.user?.name || res.data?.user?.name || name;
          requiresAccountType = Boolean(
            (res as Record<string, unknown>).requires_account_type ||
              (res as Record<string, unknown>).needs_account_type,
          );
        } else if (!accessToken && params.temporary_token) {
          await asyncStorage.setJson(APP_CONFIG.STORAGE_KEYS.TWO_FA_CHALLENGE, {
            temporaryToken: params.temporary_token,
            email,
          });
          dispatch(setTwoFaChallenge({ temporaryToken: params.temporary_token, email }));
          navigation.replace('TwoFactor', {
            temporaryToken: params.temporary_token,
            email,
          });
          return;
        }

        if (!accessToken) {
          navigation.replace('Login');
          return;
        }

        const resolvedRole = requiresAccountType
          ? null
          : await resolveAccountRole(accessToken, roleHint);

        await login({
          user: {
            email,
            name: name || (email ? email.split('@')[0] : 'TechGuild User'),
            role: resolvedRole,
          },
          accessToken,
          refreshToken,
          role: resolvedRole,
          expiresIn,
        });

        if (!resolvedRole) {
          navigation.replace('AccountType', { email });
        }
      } catch (err) {
        setError(getErrorMessage(err, 'OAuth sign in failed. Please try again.'));
      }
    })();
  }, [route.params, login, dispatch, navigation]);

  return (
    <ScreenContainer>
      <ScreenHeader title="Completing Sign In" />
      <View style={styles.content}>
        {error ? (
          <ErrorState
            title="Authentication Error"
            message={error}
            onRetry={() => navigation.replace('Login')}
          />
        ) : (
          <LoadingView text="Signing you into TechGuild..." />
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, padding: SPACING.lg, justifyContent: 'center' },
});

import { Linking } from 'react-native';
import { InAppBrowser } from 'react-native-inappbrowser-reborn';
import ENV from '../../config/env';
import { COLORS } from '../../theme';
import { oauthApi } from '../api/modules/oauthApi';
import type { AuthStackParamList } from '../../navigation/types';

export type OAuthProvider = 'google' | 'github';

export function parseOAuthCallbackUrl(
  url: string,
  provider: OAuthProvider,
): AuthStackParamList['OAuthCallback'] {
  const queryIndex = url.indexOf('?');
  if (queryIndex === -1) {
    return undefined;
  }
  const query = url.slice(queryIndex + 1).split('#')[0];
  const params: Record<string, string> = {};
  query.split('&').forEach((pair) => {
    const eqIndex = pair.indexOf('=');
    if (eqIndex === -1) {
      return;
    }
    const rawKey = pair.slice(0, eqIndex);
    const rawVal = pair.slice(eqIndex + 1);
    const key = decodeURIComponent(rawKey.replace(/\+/g, ' '));
    const val = decodeURIComponent(rawVal.replace(/\+/g, ' '));
    if (key) {
      params[key] = val;
    }
  });

  return {
    provider,
    code: params.code || undefined,
    state: params.state || undefined,
    token: params.token || params.access_token || undefined,
    refresh_token: params.refresh_token || params.refreshToken || undefined,
    role: params.role || params.account_type || undefined,
    email: params.email || undefined,
    name: params.name || undefined,
    temporary_token: params.temporary_token || params.temporaryToken || params.temp_token || undefined,
  };
}

/**
 * Launches Google or GitHub OAuth using InAppBrowser auth session when available,
 * returning parsed callback params directly to avoid double navigation.
 */
export async function launchOAuthFlow(
  provider: OAuthProvider,
): Promise<AuthStackParamList['OAuthCallback'] | null> {
  const url = provider === 'google' ? oauthApi.getGoogleLoginUrl() : oauthApi.getGithubLoginUrl();
  const redirectUrl = `${ENV.OAUTH_REDIRECT_SCHEME}://oauth/${provider}/callback`;

  const available = await InAppBrowser.isAvailable();
  if (available) {
    const result = await InAppBrowser.openAuth(url, redirectUrl, {
      showTitle: true,
      toolbarColor: COLORS.brandBlue,
      secondaryToolbarColor: COLORS.deepNavy,
      enableUrlBarHiding: true,
      enableDefaultShare: false,
      forceCloseOnRedirection: true,
    });
    if (result.type === 'success' && result.url) {
      return parseOAuthCallbackUrl(result.url, provider) ?? { provider };
    }
    return null;
  }

  await Linking.openURL(url);
  return null;
}

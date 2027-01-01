import { getStateFromPath as defaultGetStateFromPath, LinkingOptions } from '@react-navigation/native';
import ENV from '../config/env';

const scheme = ENV.OAUTH_REDIRECT_SCHEME || 'techguild';
const domain = ENV.APP_LINK_DOMAIN || 'techguild.in';

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '));
  } catch {
    return value;
  }
}

function parseQuery(search: string): Record<string, string> {
  const out: Record<string, string> = {};
  const cleaned = search.replace(/^\?/, '').split('#')[0];
  if (!cleaned) {
    return out;
  }
  cleaned.split('&').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx === -1) {
      return;
    }
    const key = safeDecode(pair.slice(0, idx));
    const val = safeDecode(pair.slice(idx + 1));
    if (key) {
      out[key] = val;
    }
  });
  return out;
}

/**
 * Matches all website auth aliases (11 verify-email paths, 8 reset-password paths,
 * OAuth callbacks) and preserves query param precedence matching the web app.
 */
function resolveCustomDeepLink(path: string) {
  const [rawPathname, rawSearch = ''] = path.split('?');
  const pathname = `/${rawPathname.replace(/^\/+/, '')}`.replace(/\/+$/, '') || '/';
  const query = parseQuery(rawSearch);

  // Email verification callback aliases (path > query precedence)
  const verifyMatch = pathname.match(
    /^\/(?:verify-email|emailverify|email-verify|verifyemail|verify|auth\/verify-email)(?:\/([^/]+))?$/i,
  );
  if (verifyMatch) {
    const pathToken = verifyMatch[1] ? safeDecode(verifyMatch[1]) : '';
    const token = pathToken || query.token || query.code || query.key || query.verification_token;
    if (pathname.toLowerCase() === '/verify-email' && !token) {
      return { routes: [{ name: 'EmailVerification', params: query.email ? { email: query.email } : undefined }] };
    }
    return {
      routes: [
        {
          name: 'EmailVerified',
          params: {
            token: token || undefined,
            code: query.code,
            key: query.key,
            verification_token: query.verification_token,
          },
        },
      ],
    };
  }

  // Reset password callback aliases (query > path precedence per Resetpass.jsx)
  const resetMatch = pathname.match(
    /^\/(?:reset-password|auth\/reset-password|resetpassword|reset-pass)(?:\/([^/]+))?$/i,
  );
  if (resetMatch) {
    const pathToken = resetMatch[1] ? safeDecode(resetMatch[1]) : '';
    const queryToken = query.token || query.reset_token || query.t;
    return {
      routes: [
        {
          name: 'ResetPassword',
          params: {
            token: queryToken || pathToken || undefined,
            reset_token: query.reset_token,
            t: query.t,
          },
        },
      ],
    };
  }

  // OAuth callback aliases
  const oauthMatch = pathname.match(/^\/oauth(?:\/(google|github))?\/callback$/i);
  if (oauthMatch) {
    const provider = (oauthMatch[1]?.toLowerCase() as 'google' | 'github' | undefined) || 'google';
    return {
      routes: [
        {
          name: 'OAuthCallback',
          params: {
            provider,
            code: query.code,
            state: query.state,
            token: query.token || query.access_token,
            refresh_token: query.refresh_token || query.refreshToken,
            role: query.role || query.account_type,
            email: query.email,
            name: query.name,
            temporary_token: query.temporary_token || query.temporaryToken || query.temp_token,
          },
        },
      ],
    };
  }

  // Legal aliases (fixes web /privacy vs /privacy-policy mismatch)
  if (/^\/(privacy|privacy-policy)$/i.test(pathname)) {
    return { routes: [{ name: 'LegalInfo', params: { type: 'privacy' } }] };
  }
  if (/^\/terms$/i.test(pathname)) {
    return { routes: [{ name: 'LegalInfo', params: { type: 'terms' } }] };
  }
  if (/^\/security$/i.test(pathname)) {
    return { routes: [{ name: 'LegalInfo', params: { type: 'security' } }] };
  }

  return undefined;
}

export const linkingConfig: LinkingOptions<any> = {
  prefixes: [
    `${scheme}://`,
    `https://${domain}`,
    `https://www.${domain}`,
  ],
  config: {
    screens: {
      // AuthNavigator routes
      Login: 'login',
      Register: 'signup',
      ForgotPassword: 'forgot-password',
      ResetPassword: 'reset-password/:token?',
      EmailVerification: 'verify-email',
      EmailVerified: 'emailverify/:token?',
      OAuthCallback: 'oauth/:provider/callback',
      PublicQuestBoard: 'quest-board',
      LegalInfo: 'legal/:type',
      // Authenticated nested drawer -> stack routes
      IndividualHome: {
        screens: {
          QuestDetail: 'quests/:questId',
          PartyDetail: 'party-formation/join/:partyId',
          PartyFormation: 'party-formation',
          GuildHall: 'guild-hall',
          Notifications: 'notifications',
          IndividualFinance: 'earnings-payouts',
          MyApplications: 'my-applications',
          RankProgression: 'reputation-rank',
          IndividualVerification: 'verification',
          IndividualProfile: 'whole-profile',
          SettingsHub: 'settings',
        },
      },
      ClientHome: {
        screens: {
          ClientQuestDetail: 'client-quest-board/view/:questId',
          ClientActiveQuests: 'client-active-quests',
          ClientApplications: 'client-applications',
          ClientFinance: 'client-payments',
          VerificationHub: 'client-verification',
          GuildHall: 'client-guild-hall',
          Notifications: 'client-notifications',
          SettingsHub: 'client-settings',
        },
      },
    },
  },
  getStateFromPath: (path, options) => {
    const custom = resolveCustomDeepLink(path);
    if (custom) {
      return custom as ReturnType<typeof defaultGetStateFromPath>;
    }
    return defaultGetStateFromPath(path, options);
  },
};

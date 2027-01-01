import { parseOAuthCallbackUrl } from '../src/services/auth/oauthLauncher';
import { linkingConfig } from '../src/app/linking';

describe('OAuth URL parser & Deep linking aliases', () => {
  test('decodes OAuth query params including + as space', () => {
    const parsed = parseOAuthCallbackUrl(
      'techguild://oauth/google/callback?code=abc123&state=xyz&name=Aarav+Menon&email=a%40b.com#frag',
      'google',
    );
    expect(parsed).toEqual({
      provider: 'google',
      code: 'abc123',
      state: 'xyz',
      token: undefined,
      refresh_token: undefined,
      role: undefined,
      email: 'a@b.com',
      name: 'Aarav Menon',
      temporary_token: undefined,
    });
  });

  test('resolves verify-email, reset-password, and legal aliases accurately', () => {
    const getState = linkingConfig.getStateFromPath!;
    const verifyAlias = getState('/auth/verify-email/tok123', undefined as any);
    expect(verifyAlias?.routes?.[0]).toEqual({
      name: 'EmailVerified',
      params: { token: 'tok123', code: undefined, key: undefined, verification_token: undefined },
    });

    const pendingVerify = getState('/verify-email?email=hi%40tg.in', undefined as any);
    expect(pendingVerify?.routes?.[0]).toEqual({
      name: 'EmailVerification',
      params: { email: 'hi@tg.in' },
    });

    // Query token overrides path token per website Resetpass.jsx
    const resetAlias = getState('/reset-pass/pathTok?token=queryTok', undefined as any);
    expect(resetAlias?.routes?.[0]).toEqual({
      name: 'ResetPassword',
      params: { token: 'queryTok', reset_token: undefined, t: undefined },
    });

    const privacyAlias = getState('/privacy', undefined as any);
    expect(privacyAlias?.routes?.[0]).toEqual({
      name: 'LegalInfo',
      params: { type: 'privacy' },
    });
  });
});

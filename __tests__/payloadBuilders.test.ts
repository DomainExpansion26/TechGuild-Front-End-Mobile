import {
  buildIndividualPayload,
  buildClientPayload,
  buildAgencyPayload,
  normalizeMyProfile,
} from '../src/services/api/modules/profileApi';
import {
  normalizeServerMethod,
  normalizeWalletTransaction,
} from '../src/services/api/modules/billingApi';
import {
  extractAuthTokens,
  extractRoleFromResponse,
} from '../src/services/auth/roleResolver';

describe('API Payload Builders & Normalizers', () => {
  test('individual create includes phone (20 keys); patch omits phone and undefined keys', () => {
    const created = buildIndividualPayload({ phone: '+919999999999', headline: 'Dev' }, false);
    expect(Object.keys(created).length).toBe(20);
    expect(created.phone).toBe('+919999999999');

    const patched = buildIndividualPayload({ phone: '+919999999999', headline: 'Senior Dev' }, true);
    expect('phone' in patched).toBe(false);
    expect(Object.keys(patched)).toEqual(['headline']);
  });

  test('client patch allows show_trust_points and omits phone', () => {
    const created = buildClientPayload({ phone: '+911111111111', company_name: 'Acme' }, false);
    expect(Object.keys(created).length).toBe(11);
    const patched = buildClientPayload({ phone: '+911111111111', show_trust_points: false }, true);
    expect('phone' in patched).toBe(false);
    expect(patched.show_trust_points).toBe(false);
  });

  test('agency create includes 12 keys', () => {
    const created = buildAgencyPayload({ agency_name: 'Guild Co' }, false);
    expect(Object.keys(created).length).toBe(12);
    expect(created.agency_name).toBe('Guild Co');
  });

  test('normalizes bare and enveloped profile responses', () => {
    const bare = normalizeMyProfile({ account_type: 'client', client: { company_name: 'X' } });
    expect(bare.account_type).toBe('client');
    expect(bare.client?.company_name).toBe('X');

    const enveloped = normalizeMyProfile({ data: { account_type: 'individual', individual: { headline: 'RN Dev' } } });
    expect(enveloped.individual?.headline).toBe('RN Dev');
  });

  test('normalizes billing methods and wallet transactions', () => {
    const upi = normalizeServerMethod({ id: 'm1', type: 'upi', vpa: 'a@okhdfc', is_primary: true, status: 'verified' });
    expect(upi?.category).toBe('upi');
    expect(upi?.primary).toBe(true);
    expect(upi?.verified).toBe(true);

    const bank = normalizeServerMethod({ id: 'm2', type: 'bank', bank_name: 'HDFC Bank', ifsc: 'HDFC0001234', last4: '4821' });
    expect(bank?.title).toBe('HDFC Bank');

    const tx = normalizeWalletTransaction({ id: 't1', type: 'credit', amount: 1500, currency: 'INR' });
    expect(tx.title).toBe('Credit');
    expect(tx.amount).toBe(1500);
  });

  test('extracts auth tokens, 2FA challenge, and role hints', () => {
    const twoFa = extractAuthTokens({ requires_2fa: true, temporary_token: 'tmp_123' });
    expect(twoFa.requiresTwoFa).toBe(true);
    expect(twoFa.temporaryToken).toBe('tmp_123');

    const role = extractRoleFromResponse({ user: { account_type: 'freelancer' } });
    expect(role).toBe('individual');
  });
});

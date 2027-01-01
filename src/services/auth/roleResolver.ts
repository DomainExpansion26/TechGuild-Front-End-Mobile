import { AccountRole, normalizeRole } from '../../permissions/roles';
import { extractRoleFromToken } from '../../utils/jwt';
import { profileApi, normalizeMyProfile } from '../api/modules/profileApi';
import { LoginResponse } from '../api/modules/authApi';

export function extractRoleFromResponse(res?: LoginResponse | null): AccountRole | null {
  if (!res || typeof res !== 'object') {
    return null;
  }
  const nested = res.data;
  const candidate =
    res.user?.account_type ??
    res.user?.role ??
    res.account_type ??
    res.role ??
    nested?.user?.account_type ??
    nested?.user?.role ??
    nested?.account_type ??
    nested?.role;

  return normalizeRole(typeof candidate === 'string' ? candidate : null);
}

/**
 * Resolves a user's canonical account role using the verified website chain:
 * 1. Explicit hint / login response
 * 2. Decoded JWT payload
 * 3. GET /v1/profile/points
 * 4. GET /v1/profile (also infers from .client / .agency / .individual objects)
 */
export async function resolveAccountRole(
  token: string,
  hint?: string | null,
): Promise<AccountRole | null> {
  const fromHint = normalizeRole(hint);
  if (fromHint) {
    return fromHint;
  }

  const fromJwt = normalizeRole(extractRoleFromToken(token));
  if (fromJwt) {
    return fromJwt;
  }

  try {
    const pts = await profileApi.getPoints({ token });
    const fromPts = normalizeRole(pts?.account_type ?? (pts as { role?: string })?.role);
    if (fromPts) {
      return fromPts;
    }
  } catch {
    // Continue probing profile endpoint
  }

  try {
    const raw = await profileApi.getProfile({ token });
    const profile = normalizeMyProfile(raw);
    const fromType = normalizeRole(profile.account_type);
    if (fromType) {
      return fromType;
    }
    if (profile.client) {
      return 'client';
    }
    if (profile.agency) {
      return 'agency';
    }
    if (profile.individual) {
      return 'individual';
    }
  } catch {
    // Unable to resolve role yet — caller will route to AccountType screen
  }

  return null;
}

export function extractAuthTokens(res?: LoginResponse | null): {
  accessToken: string | null;
  refreshToken: string | null;
  expiresIn: number | null;
  requiresTwoFa: boolean;
  temporaryToken: string | null;
} {
  const root = res?.data && (res.data.access_token || res.data.token || res.data.temporary_token || res.data.requires_2fa)
    ? res.data
    : res;

  const accessToken =
    (typeof root?.access_token === 'string' && root.access_token) ||
    (typeof root?.token === 'string' && root.token) ||
    null;

  const refreshToken =
    (typeof root?.refresh_token === 'string' && root.refresh_token) || null;

  const expiresIn = typeof root?.expires_in === 'number' ? root.expires_in : null;

  const temporaryToken =
    (typeof root?.temporary_token === 'string' && root.temporary_token) ||
    (typeof root?.temporaryToken === 'string' && root.temporaryToken) ||
    (typeof res?.temporary_token === 'string' && res.temporary_token) ||
    (typeof res?.temporaryToken === 'string' && res.temporaryToken) ||
    null;

  const requiresTwoFa = Boolean(
    root?.requires_2fa ||
      root?.requires_two_factor ||
      root?.two_factor_required ||
      res?.requires_2fa ||
      res?.requires_two_factor ||
      res?.two_factor_required ||
      (!accessToken && temporaryToken),
  );

  return { accessToken, refreshToken, expiresIn, requiresTwoFa, temporaryToken };
}

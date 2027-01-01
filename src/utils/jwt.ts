const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';

function base64Decode(input: string): string {
  const str = input.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  let output = '';
  for (let bc = 0, bs = 0, buffer = 0, i = 0; i < str.length; i++) {
    const ch = str.charAt(i);
    const idx = BASE64_CHARS.indexOf(ch);
    if (idx === -1) {
      continue;
    }
    buffer = bc % 4 ? buffer * 64 + idx : idx;
    if (bc++ % 4) {
      output += String.fromCharCode(255 & (buffer >> ((-2 * bc) & 6)));
    }
  }
  return output;
}

export function decodeJwtPayload(token?: string | null): Record<string, unknown> | null {
  if (!token || typeof token !== 'string') {
    return null;
  }
  const parts = token.split('.');
  if (parts.length < 2) {
    return null;
  }
  try {
    const decoded = base64Decode(parts[1]);
    const parsed: unknown = JSON.parse(decoded);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function extractRoleFromToken(token?: string | null): string | null {
  const payload = decodeJwtPayload(token);
  if (!payload) {
    return null;
  }
  const userObj =
    payload.user && typeof payload.user === 'object'
      ? (payload.user as Record<string, unknown>)
      : null;
  const candidate =
    payload.account_type ?? payload.role ?? userObj?.account_type ?? userObj?.role;
  return typeof candidate === 'string' && candidate.trim() ? candidate.trim() : null;
}

export function extractUserIdFromToken(token?: string | null): string | null {
  const payload = decodeJwtPayload(token);
  if (!payload) {
    return null;
  }
  const candidate = payload.user_id ?? payload.sub ?? payload.id;
  return typeof candidate === 'string' && candidate.trim() ? candidate.trim() : null;
}

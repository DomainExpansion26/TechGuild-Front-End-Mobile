export const ROLES = {
  INDIVIDUAL: 'individual',
  CLIENT: 'client',
  AGENCY: 'agency',
  ADMIN: 'admin',
} as const;

export type BaseRole = (typeof ROLES)[keyof typeof ROLES];
export type AccountRole =
  | BaseRole
  | 'client_admin'
  | 'client_member'
  | 'agency_admin';

export const ROLE_LABELS: Record<AccountRole, string> = {
  individual: 'Freelancer',
  client: 'Client',
  client_admin: 'Client Admin',
  client_member: 'Client Member',
  agency: 'Agency',
  agency_admin: 'Agency Admin',
  admin: 'Administrator',
};

const ROLE_ALIASES: Record<string, AccountRole> = {
  freelancer: ROLES.INDIVIDUAL,
  individual: ROLES.INDIVIDUAL,
  client: ROLES.CLIENT,
  client_admin: 'client_admin',
  client_member: 'client_member',
  agency: ROLES.AGENCY,
  agency_admin: 'agency_admin',
  admin: ROLES.ADMIN,
};

/**
 * Canonicalizes role/account_type strings so "freelancer" resolves consistently
 * to "individual". Never assigns an unknown role automatically.
 */
export function normalizeRole(role?: string | null): AccountRole | null {
  if (typeof role !== 'string') {
    return null;
  }
  const trimmed = role.trim().toLowerCase();
  if (!trimmed) {
    return null;
  }
  return ROLE_ALIASES[trimmed] ?? null;
}

export function isKnownRole(role?: string | null): role is AccountRole {
  return normalizeRole(role) !== null;
}

export function isClientRole(role?: string | null): boolean {
  const normalized = normalizeRole(role);
  return (
    normalized === ROLES.CLIENT ||
    normalized === 'client_admin' ||
    normalized === 'client_member'
  );
}

export function isAgencyRole(role?: string | null): boolean {
  const normalized = normalizeRole(role);
  return normalized === ROLES.AGENCY || normalized === 'agency_admin';
}

export function isIndividualRole(role?: string | null): boolean {
  return normalizeRole(role) === ROLES.INDIVIDUAL;
}

export function isAdminRole(role?: string | null): boolean {
  return normalizeRole(role) === ROLES.ADMIN;
}

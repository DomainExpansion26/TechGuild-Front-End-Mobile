import { isAdminRole, isAgencyRole, isClientRole, isIndividualRole, normalizeRole } from '../permissions/roles';

export type RootArea = 'IndividualApp' | 'ClientApp' | 'AgencyApp' | 'AdminApp' | 'AccountType';

export function resolveHomeRouteForRole(role?: string | null): RootArea {
  const normalized = normalizeRole(role);
  if (!normalized) {
    return 'AccountType';
  }
  if (isClientRole(normalized)) {
    return 'ClientApp';
  }
  if (isAgencyRole(normalized)) {
    return 'AgencyApp';
  }
  if (isIndividualRole(normalized)) {
    return 'IndividualApp';
  }
  if (isAdminRole(normalized)) {
    return 'AdminApp';
  }
  return 'AccountType';
}

export function resolveNotificationUserType(role?: string | null): 'admin' | 'agency' | 'client' | 'individual' {
  if (isAdminRole(role)) {
    return 'admin';
  }
  if (isAgencyRole(role)) {
    return 'agency';
  }
  if (isClientRole(role)) {
    return 'client';
  }
  return 'individual';
}

import { normalizeRole, ROLES } from './roles';
import { Permission } from './permissions';
import { ROLE_PERMISSIONS } from './rolePermissions';

export function hasPermission(role: string | null | undefined, permission: Permission): boolean {
  const normalized = normalizeRole(role);
  if (!normalized) {
    return false;
  }
  if (normalized === ROLES.ADMIN) {
    return true;
  }
  return ROLE_PERMISSIONS[normalized].includes(permission);
}

export function hasAllPermissions(
  role: string | null | undefined,
  requiredPermissions: Permission[] = [],
): boolean {
  const normalized = normalizeRole(role);
  if (!normalized) {
    return false;
  }
  if (normalized === ROLES.ADMIN) {
    return true;
  }
  const perms = ROLE_PERMISSIONS[normalized];
  return requiredPermissions.every((p) => perms.includes(p));
}

export function hasAnyPermission(
  role: string | null | undefined,
  permissionsList: Permission[] = [],
): boolean {
  const normalized = normalizeRole(role);
  if (!normalized) {
    return false;
  }
  if (normalized === ROLES.ADMIN) {
    return true;
  }
  const perms = ROLE_PERMISSIONS[normalized];
  return permissionsList.some((p) => perms.includes(p));
}

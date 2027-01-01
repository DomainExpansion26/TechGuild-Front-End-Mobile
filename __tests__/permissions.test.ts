import {
  ROLES,
  normalizeRole,
  isKnownRole,
  isClientRole,
  isAgencyRole,
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
  PERMISSIONS,
} from '../src/permissions';
import { resolveHomeRouteForRole, resolveNotificationUserType } from '../src/utils/postLoginRoute';

describe('Roles & RBAC Permissions', () => {
  test('normalizes freelancer alias to individual', () => {
    expect(normalizeRole('freelancer')).toBe(ROLES.INDIVIDUAL);
    expect(normalizeRole('  INDIVIDUAL ')).toBe(ROLES.INDIVIDUAL);
  });

  test('recognizes all documented roles and rejects unknown roles', () => {
    expect(isKnownRole('individual')).toBe(true);
    expect(isKnownRole('freelancer')).toBe(true);
    expect(isKnownRole('client')).toBe(true);
    expect(isKnownRole('client_admin')).toBe(true);
    expect(isKnownRole('client_member')).toBe(true);
    expect(isKnownRole('agency')).toBe(true);
    expect(isKnownRole('agency_admin')).toBe(true);
    expect(isKnownRole('admin')).toBe(true);
    expect(isKnownRole('superuser')).toBe(false);
    expect(normalizeRole('unknown')).toBeNull();
    expect(normalizeRole(null)).toBeNull();
  });

  test('resolves home route per role including agency_admin fix', () => {
    expect(resolveHomeRouteForRole('individual')).toBe('IndividualApp');
    expect(resolveHomeRouteForRole('freelancer')).toBe('IndividualApp');
    expect(resolveHomeRouteForRole('client')).toBe('ClientApp');
    expect(resolveHomeRouteForRole('client_admin')).toBe('ClientApp');
    expect(resolveHomeRouteForRole('client_member')).toBe('ClientApp');
    expect(resolveHomeRouteForRole('agency')).toBe('AgencyApp');
    expect(resolveHomeRouteForRole('agency_admin')).toBe('AgencyApp');
    expect(resolveHomeRouteForRole('admin')).toBe('AdminApp');
    expect(resolveHomeRouteForRole(null)).toBe('AccountType');
    expect(resolveHomeRouteForRole('unknown_role')).toBe('AccountType');
  });

  test('enforces role helper predicates and permissions', () => {
    expect(isClientRole('client_member')).toBe(true);
    expect(isAgencyRole('agency_admin')).toBe(true);
    expect(hasPermission('individual', PERMISSIONS.QUEST_APPLY)).toBe(true);
    expect(hasPermission('individual', PERMISSIONS.ADMIN_ACCESS)).toBe(false);
    expect(hasPermission('client_member', PERMISSIONS.QUEST_CREATE)).toBe(false);
    expect(hasPermission('client_admin', PERMISSIONS.QUEST_CREATE)).toBe(true);
    expect(hasPermission('admin', PERMISSIONS.ADMIN_ACCESS)).toBe(true);
    expect(hasAllPermissions('admin', [PERMISSIONS.ADMIN_ACCESS, PERMISSIONS.USER_MANAGE])).toBe(true);
    expect(hasAnyPermission('individual', [PERMISSIONS.ADMIN_ACCESS, PERMISSIONS.PARTY_CREATE])).toBe(true);
    expect(resolveNotificationUserType('agency_admin')).toBe('agency');
  });
});

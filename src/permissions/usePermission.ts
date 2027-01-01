import { useCallback } from 'react';
import { useAppSelector } from '../store';
import { Permission } from './permissions';
import { hasAllPermissions, hasAnyPermission, hasPermission } from './accessControl';

export function usePermission() {
  const role = useAppSelector((state) => state.auth.role);

  const can = useCallback((permission: Permission) => hasPermission(role, permission), [role]);
  const canAll = useCallback((permissions: Permission[]) => hasAllPermissions(role, permissions), [role]);
  const canAny = useCallback((permissions: Permission[]) => hasAnyPermission(role, permissions), [role]);

  return { role, can, canAll, canAny };
}

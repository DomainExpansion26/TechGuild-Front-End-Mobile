import React, { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { APP_CONFIG } from '../constants/strings';
import { AccountRole, isKnownRole, normalizeRole } from '../permissions/roles';
import { authApi } from '../services/api/modules/authApi';
import { asyncStorage, keychainStorage, sessionEvents } from '../services/storage';
import { useAppDispatch, useAppSelector } from '../store';
import {
  clearSession,
  setAuthRole,
  setBootstrapping,
  setSession,
  updateAuthUser,
} from '../store/slices/authSlice';
import { clearNotifications } from '../store/slices/notificationsSlice';
import { AuthUser } from '../types/models';

export interface LoginCommitParams {
  user: AuthUser;
  accessToken: string;
  refreshToken?: string | null;
  role?: string | null;
  expiresIn?: number | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  role: AccountRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (params: LoginCommitParams) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<AuthUser>) => Promise<void>;
  switchRole: (newRole: string) => Promise<void>;
  clearLocalSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useAppDispatch();
  const { user, role, isAuthenticated, isBootstrapping } = useAppSelector((s) => s.auth);

  const clearLocalSession = useCallback(async () => {
    await keychainStorage.clearTokens();
    await asyncStorage.multiRemove([
      APP_CONFIG.STORAGE_KEYS.USER,
      APP_CONFIG.STORAGE_KEYS.ROLE,
      APP_CONFIG.STORAGE_KEYS.EXPIRES_AT,
      APP_CONFIG.STORAGE_KEYS.PENDING_USER,
      APP_CONFIG.STORAGE_KEYS.TWO_FA_CHALLENGE,
      APP_CONFIG.STORAGE_KEYS.PENDING_REDIRECT,
    ]);
    dispatch(clearNotifications());
    dispatch(clearSession());
  }, [dispatch]);

  // Hydrate persisted session from Keychain + AsyncStorage on app launch
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const accessToken = await keychainStorage.getAccessToken();
        if (!accessToken) {
          if (active) {
            dispatch(clearSession());
          }
          return;
        }
        const [savedUser, savedRole] = await Promise.all([
          asyncStorage.getJson<AuthUser>(APP_CONFIG.STORAGE_KEYS.USER),
          asyncStorage.getItem(APP_CONFIG.STORAGE_KEYS.ROLE),
        ]);
        const resolvedRole = normalizeRole(
          savedRole ?? savedUser?.role ?? savedUser?.account_type ?? null,
        );
        if (active) {
          dispatch(
            setSession({
              user: savedUser,
              role: resolvedRole,
              isAuthenticated: true,
            }),
          );
        }
      } catch {
        if (active) {
          dispatch(clearSession());
        }
      } finally {
        if (active) {
          dispatch(setBootstrapping(false));
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [dispatch]);

  // Handle token refresh failure emitted by apiClient
  useEffect(() => {
    return sessionEvents.onAuthExpired(() => {
      dispatch(clearNotifications());
      dispatch(clearSession());
    });
  }, [dispatch]);

  const login = useCallback(
    async ({ user: userData, accessToken, refreshToken, role: explicitRole, expiresIn }: LoginCommitParams) => {
      const normalized = normalizeRole(
        explicitRole !== undefined ? explicitRole : userData?.role ?? userData?.account_type ?? null,
      );
      const nextUser: AuthUser = { ...userData, role: normalized };

      await keychainStorage.saveTokens(accessToken, refreshToken);
      await asyncStorage.setJson(APP_CONFIG.STORAGE_KEYS.USER, nextUser);
      if (normalized) {
        await asyncStorage.setItem(APP_CONFIG.STORAGE_KEYS.ROLE, normalized);
      } else {
        await asyncStorage.removeItem(APP_CONFIG.STORAGE_KEYS.ROLE);
      }
      if (expiresIn) {
        await asyncStorage.setItem(
          APP_CONFIG.STORAGE_KEYS.EXPIRES_AT,
          String(Date.now() + expiresIn * 1000),
        );
      }

      dispatch(
        setSession({
          user: nextUser,
          role: normalized,
          isAuthenticated: true,
        }),
      );
    },
    [dispatch],
  );

  const updateUser = useCallback(
    async (updates: Partial<AuthUser>) => {
      const next = { ...(user || {}), ...updates };
      dispatch(updateAuthUser(updates));
      await asyncStorage.setJson(APP_CONFIG.STORAGE_KEYS.USER, next);
    },
    [dispatch, user],
  );

  const switchRole = useCallback(
    async (newRole: string) => {
      const normalized = normalizeRole(newRole);
      if (!isKnownRole(normalized)) {
        return;
      }
      dispatch(setAuthRole(normalized));
      await asyncStorage.setItem(APP_CONFIG.STORAGE_KEYS.ROLE, normalized);
      if (user) {
        await asyncStorage.setJson(APP_CONFIG.STORAGE_KEYS.USER, { ...user, role: normalized });
      }
    },
    [dispatch, user],
  );

  const logout = useCallback(async () => {
    try {
      const refresh = await keychainStorage.getRefreshToken();
      await authApi.logout(refresh).catch(() => undefined);
    } finally {
      await clearLocalSession();
    }
  }, [clearLocalSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role,
      isAuthenticated,
      isLoading: isBootstrapping,
      login,
      logout,
      updateUser,
      switchRole,
      clearLocalSession,
    }),
    [user, role, isAuthenticated, isBootstrapping, login, logout, updateUser, switchRole, clearLocalSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AccountRole, normalizeRole } from '../../permissions/roles';
import { AuthUser } from '../../types/models';

export interface TwoFaChallenge {
  temporaryToken: string;
  email: string;
}

export interface AuthState {
  user: AuthUser | null;
  role: AccountRole | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  twoFaChallenge: TwoFaChallenge | null;
  pendingEmail: string | null;
}

const initialState: AuthState = {
  user: null,
  role: null,
  isAuthenticated: false,
  isBootstrapping: true,
  twoFaChallenge: null,
  pendingEmail: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setBootstrapping(state, action: PayloadAction<boolean>) {
      state.isBootstrapping = action.payload;
    },
    setSession(
      state,
      action: PayloadAction<{ user: AuthUser | null; role: string | null | undefined; isAuthenticated: boolean }>,
    ) {
      const normalized = normalizeRole(action.payload.role ?? action.payload.user?.role ?? action.payload.user?.account_type);
      state.user = action.payload.user
        ? { ...action.payload.user, role: normalized }
        : null;
      state.role = normalized;
      state.isAuthenticated = action.payload.isAuthenticated;
      state.isBootstrapping = false;
      if (action.payload.isAuthenticated) {
        state.twoFaChallenge = null;
      }
    },
    updateAuthUser(state, action: PayloadAction<Partial<AuthUser>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      } else {
        state.user = action.payload as AuthUser;
      }
      if (action.payload.role !== undefined || action.payload.account_type !== undefined) {
        const normalized = normalizeRole(action.payload.role ?? action.payload.account_type);
        if (normalized) {
          state.role = normalized;
          state.user.role = normalized;
        }
      }
    },
    setAuthRole(state, action: PayloadAction<string | null>) {
      const normalized = normalizeRole(action.payload);
      state.role = normalized;
      if (state.user) {
        state.user = { ...state.user, role: normalized };
      }
    },
    setTwoFaChallenge(state, action: PayloadAction<TwoFaChallenge | null>) {
      state.twoFaChallenge = action.payload;
    },
    setPendingEmail(state, action: PayloadAction<string | null>) {
      state.pendingEmail = action.payload;
    },
    clearSession(state) {
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;
      state.isBootstrapping = false;
      state.twoFaChallenge = null;
    },
  },
});

export const {
  setBootstrapping,
  setSession,
  updateAuthUser,
  setAuthRole,
  setTwoFaChallenge,
  setPendingEmail,
  clearSession,
} = authSlice.actions;
export default authSlice.reducer;

import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { keychainStorage } from '../../storage';
import { AuthUser } from '../../../types/models';

export interface LoginResponse {
  access_token?: string;
  token?: string;
  refresh_token?: string;
  expires_in?: number;
  user?: AuthUser;
  role?: string;
  account_type?: string;
  requires_2fa?: boolean;
  requires_two_factor?: boolean;
  two_factor_required?: boolean;
  temporary_token?: string;
  temporaryToken?: string;
  data?: LoginResponse;
  [key: string]: unknown;
}

export const authApi = {
  register: (payload: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
  }) => apiClient.post<LoginResponse>(ENDPOINTS.AUTH.REGISTER, payload),

  login: (payload: { email: string; password: string }) =>
    apiClient.post<LoginResponse>(ENDPOINTS.AUTH.LOGIN, payload),

  logout: async (refreshToken?: string | null) => {
    const token = refreshToken ?? (await keychainStorage.getRefreshToken());
    return apiClient.post(ENDPOINTS.AUTH.LOGOUT, token ? { refresh_token: token } : {});
  },

  refreshToken: async (refreshToken?: string | null) => {
    const token = refreshToken ?? (await keychainStorage.getRefreshToken());
    return apiClient.post<{ access_token?: string; token?: string; refresh_token?: string; expires_in?: number }>(
      ENDPOINTS.AUTH.REFRESH_TOKEN,
      { refresh_token: token },
    );
  },

  setAccountType: ({ account_type, token }: { account_type: string; token?: string }) =>
    apiClient.post(
      ENDPOINTS.AUTH.ACCOUNT_TYPE,
      { account_type },
      token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
    ),

  registerAccountType: (payload: { email: string; password: string; account_type: string }) =>
    apiClient.post(ENDPOINTS.AUTH.REGISTER_ACCOUNT_TYPE, payload),

  changePassword: (payload: {
    old_password: string;
    new_password: string;
    confirm_password: string;
  }) => apiClient.post(ENDPOINTS.AUTH.CHANGE_PASSWORD, payload),

  forgotPassword: (payload: { email: string }) =>
    apiClient.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, payload),

  // Backend expects token in both query param and JSON body.
  resetPassword: ({ token, new_password }: { token: string; new_password: string }) =>
    apiClient.post(
      ENDPOINTS.AUTH.RESET_PASSWORD,
      { token, new_password },
      { params: { token } },
    ),

  resendVerification: (payload: { email: string }) =>
    apiClient.post(ENDPOINTS.AUTH.RESEND_VERIFICATION, payload),

  verifyEmail: (token: string) =>
    apiClient.get(ENDPOINTS.AUTH.VERIFY_EMAIL, { params: { token } }),

  deleteAccount: () => apiClient.delete(ENDPOINTS.AUTH.ACCOUNT),
};

export default authApi;

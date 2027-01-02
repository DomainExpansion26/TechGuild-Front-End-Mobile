import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { SessionItem } from '../../../types/models';

export const settingsApi = {
  getAccountSettings: () =>
    apiClient.get<{ email?: string; email_verified?: boolean; two_factor_enabled?: boolean; [key: string]: unknown }>(
      ENDPOINTS.SETTINGS.ACCOUNT,
    ),

  updateAccountPassword: (payload: {
    password: string;
    new_password: string;
    confirm_password: string;
  }) => apiClient.patch(ENDPOINTS.SETTINGS.ACCOUNT, payload),

  deactivateAccount: (payload: { password: string; confirmation?: boolean }) =>
    apiClient.post(ENDPOINTS.SETTINGS.ACCOUNT_DEACTIVATE, {
      password: payload.password,
      confirmation: payload.confirmation ?? true,
    }),

  deleteAccount: (payload: { password: string }) =>
    apiClient.delete(ENDPOINTS.SETTINGS.ACCOUNT, { body: { password: payload.password } }),

  requestEmailChange: (payload: { old_email: string; new_email: string }) =>
    apiClient.post(ENDPOINTS.SETTINGS.EMAIL_CHANGE, {
      old_email: payload.old_email.trim().toLowerCase(),
      new_email: payload.new_email.trim().toLowerCase(),
    }),

  verifyEmailChange: (token: string) =>
    apiClient.get(ENDPOINTS.SETTINGS.EMAIL_CHANGE_VERIFY, { params: { token } }),

  getBillingSettings: () => apiClient.get(ENDPOINTS.BILLING.SETTINGS),

  getPrivacySettings: () =>
    apiClient.get<{ profile_visibility?: 'public' | 'private'; [key: string]: unknown }>(
      ENDPOINTS.SETTINGS.PRIVACY,
    ),

  updatePrivacySettings: (payload: { profile_visibility: 'public' | 'private' }) =>
    apiClient.patch(ENDPOINTS.SETTINGS.PRIVACY, payload),

  getSessions: () =>
    apiClient.get<{ sessions?: SessionItem[]; data?: SessionItem[] } | SessionItem[]>(
      ENDPOINTS.SETTINGS.SESSIONS,
    ),

  signOutOtherSessions: () => apiClient.delete(ENDPOINTS.SETTINGS.SESSIONS_OTHERS),

  revokeSession: (id: string) => apiClient.delete(ENDPOINTS.SETTINGS.SESSION_DETAIL(id)),

  getCountries: () => apiClient.get(ENDPOINTS.LOCATIONS.COUNTRIES),

  searchCities: (params: { country?: string; q?: string; limit?: number }) =>
    apiClient.get(ENDPOINTS.LOCATIONS.CITIES, { params }),
};

export default settingsApi;

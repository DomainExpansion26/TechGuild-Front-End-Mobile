import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { LoginResponse } from './authApi';

export interface TwoFaSetupResponse {
  qr_code_image?: string;
  provisioning_uri?: string;
  secret?: string;
  [key: string]: unknown;
}

export interface TwoFaRecoveryResponse {
  recovery_codes?: string[];
  [key: string]: unknown;
}

export const twoFaApi = {
  setup: () => apiClient.post<TwoFaSetupResponse>(ENDPOINTS.AUTH.TWO_FA.SETUP),

  verifySetup: (payload: { code: string }) =>
    apiClient.post<TwoFaRecoveryResponse>(ENDPOINTS.AUTH.TWO_FA.VERIFY_SETUP, payload),

  disable: (payload: { password: string; code: string }) =>
    apiClient.post(ENDPOINTS.AUTH.TWO_FA.DISABLE, payload),

  regenerateRecoveryCodes: (payload: { password: string }) =>
    apiClient.post<TwoFaRecoveryResponse>(ENDPOINTS.AUTH.TWO_FA.REGENERATE_RECOVERY_CODES, payload),

  verifyLogin: (payload: { temporary_token: string; code: string }) =>
    apiClient.post<LoginResponse>(ENDPOINTS.AUTH.TWO_FA.VERIFY_LOGIN, payload),

  verifyRecoveryCode: (payload: { temporary_token: string; code: string }) =>
    apiClient.post<LoginResponse>(ENDPOINTS.AUTH.TWO_FA.VERIFY_RECOVERY_CODE, payload),
};

export default twoFaApi;

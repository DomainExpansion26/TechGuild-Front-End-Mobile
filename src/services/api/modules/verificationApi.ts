import { apiClient, ApiError } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { APP_CONFIG } from '../../../constants/strings';
import { asyncStorage } from '../../storage';
import { UploadedFileAsset } from '../../../types/models';

export interface VerificationStatusResponse {
  status?: string;
  verification_status?: string;
  is_verified?: boolean;
  verified?: boolean;
  verification_record_id?: string;
  record_id?: string;
  rejection_reason?: string;
  [key: string]: unknown;
}

function buildFormData(fields: Record<string, string | UploadedFileAsset | undefined | null>): FormData {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }
    if (typeof value === 'string') {
      formData.append(key, value);
    } else {
      formData.append(key, {
        uri: value.uri,
        name: value.name,
        type: value.type,
      } as unknown as Blob);
    }
  });
  return formData;
}

async function persistRecordId(res: unknown): Promise<void> {
  if (!res || typeof res !== 'object') {
    return;
  }
  const obj = res as Record<string, unknown>;
  const id = obj.verification_record_id ?? obj.record_id;
  if (typeof id === 'string' && id) {
    await asyncStorage.setItem(APP_CONFIG.STORAGE_KEYS.VERIFICATION_RECORD_ID, id);
  }
}

export const verificationApi = {
  getStatus: async (): Promise<VerificationStatusResponse> => {
    try {
      return await apiClient.get<VerificationStatusResponse>(ENDPOINTS.VERIFICATION.STATUS);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 400 || err.status === 404)) {
        const msg = err.message.toLowerCase();
        if (msg.includes('verification record not found') || msg.includes('not found')) {
          return {
            status: 'not_started',
            verification_status: 'not_started',
            is_verified: false,
            verified: false,
          };
        }
      }
      throw err;
    }
  },

  getIdentityStatus: () =>
    apiClient.get<VerificationStatusResponse>(ENDPOINTS.VERIFICATION.IDENTITY_STATUS),

  submitIdentity: async (fields: Record<string, string | UploadedFileAsset | undefined | null>) => {
    const res = await apiClient.upload<VerificationStatusResponse>(
      ENDPOINTS.VERIFICATION.IDENTITY_SUBMIT,
      buildFormData(fields),
    );
    await persistRecordId(res);
    return res;
  },

  submitBusiness: async (fields: Record<string, string | UploadedFileAsset | undefined | null>) => {
    const res = await apiClient.upload<VerificationStatusResponse>(
      ENDPOINTS.VERIFICATION.BUSINESS_SUBMIT,
      buildFormData(fields),
    );
    await persistRecordId(res);
    return res;
  },

  resubmit: async (
    recordId: string,
    fields: Record<string, string | UploadedFileAsset | undefined | null>,
  ) => {
    if (!recordId) {
      throw new Error('Verification record ID is required.');
    }
    return apiClient.upload<VerificationStatusResponse>(
      ENDPOINTS.VERIFICATION.RESUBMIT(recordId),
      buildFormData(fields),
    );
  },

  // Admin verification queue (verified endpoints in ENDPOINTS.ADMIN_VERIFICATION)
  getAdminQueue: () => apiClient.get(ENDPOINTS.ADMIN_VERIFICATION.QUEUE),
  approveAdminVerification: (id: string, note = '') =>
    apiClient.post(ENDPOINTS.ADMIN_VERIFICATION.APPROVE(id), note ? { note } : {}),
  rejectAdminVerification: (id: string, reason = '') =>
    apiClient.post(ENDPOINTS.ADMIN_VERIFICATION.REJECT(id), reason ? { reason } : {}),
};

export default verificationApi;

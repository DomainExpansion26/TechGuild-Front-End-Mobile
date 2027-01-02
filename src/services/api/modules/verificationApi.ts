import { apiClient, ApiError } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { UploadedFileAsset } from '../../../types/models';

export type IndividualDocType = 'AADHAAR' | 'PAN' | 'PASSPORT' | 'DRIVING_LICENSE';
export type VerificationUploadDocType =
  | 'aadhaar'
  | 'govt_id'
  | 'selfie'
  | 'gst_certificate'
  | 'incorporation_certificate'
  | 'pan_card'
  | 'business_registration'
  | 'cancelled_cheque';

export interface VerificationStatusResponse {
  status?: string;
  verification_status?: string;
  is_verified?: boolean;
  verified?: boolean;
  verification_record_id?: string;
  record_id?: string;
  rejection_reason?: string;
  step?: number;
  [key: string]: unknown;
}

/**
 * Live 4-step Verification & Admin KYC API matching OpenAPI 3.1.0 (`https://api-qa.techguild.in/openapi.json`):
 * Step 1: PUT /v1/verification/individual/info OR /v1/verification/business/info
 * Step 2: POST /v1/verification/upload (multipart: document_type, file)
 * Step 3: PUT /v1/verification/bank-details
 * Step 4: POST /v1/verification/submit
 */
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

  // Step 1 — Individual
  saveIndividualInfo: (payload: { doc_type: IndividualDocType; id_number: string }) =>
    apiClient.put<VerificationStatusResponse>(ENDPOINTS.VERIFICATION.INDIVIDUAL_INFO, {
      doc_type: payload.doc_type,
      id_number: payload.id_number.trim(),
    }),

  // Step 1 — Business / Agency
  saveBusinessInfo: (payload: {
    company_name: string;
    country: string;
    gst_number: string;
    pan_number: string;
    registration_number?: string;
    website?: string;
  }) =>
    apiClient.put<VerificationStatusResponse>(ENDPOINTS.VERIFICATION.BUSINESS_INFO, {
      company_name: payload.company_name.trim(),
      country: payload.country.trim(),
      gst_number: payload.gst_number.trim().toUpperCase(),
      pan_number: payload.pan_number.trim().toUpperCase(),
      ...(payload.registration_number ? { registration_number: payload.registration_number.trim().toUpperCase() } : {}),
      ...(payload.website ? { website: payload.website.trim() } : {}),
    }),

  // Step 2 — Upload single KYC document
  uploadDocument: (documentType: VerificationUploadDocType, file: UploadedFileAsset) => {
    const formData = new FormData();
    formData.append('document_type', documentType);
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as unknown as Blob);
    return apiClient.upload<VerificationStatusResponse>(ENDPOINTS.VERIFICATION.UPLOAD, formData);
  },

  // Step 3 — Save Bank Details
  saveBankDetails: (payload: {
    account_holder_name: string;
    account_number: string;
    bank_name: string;
    ifsc_code: string;
  }) =>
    apiClient.put<VerificationStatusResponse>(ENDPOINTS.VERIFICATION.BANK_DETAILS, {
      account_holder_name: payload.account_holder_name.trim(),
      account_number: payload.account_number.trim(),
      bank_name: payload.bank_name.trim(),
      ifsc_code: payload.ifsc_code.trim().toUpperCase(),
    }),

  // Step 4 — Submit for Review
  submitVerification: () =>
    apiClient.post<VerificationStatusResponse>(ENDPOINTS.VERIFICATION.SUBMIT),

  // Admin verification endpoints (live OpenAPI 3.1.0)
  getAdminQueue: (params: { page?: number; limit?: number } = {}) =>
    apiClient.get(ENDPOINTS.ADMIN_VERIFICATION.QUEUE, { params }),

  getAdminAiAutoEligible: (params: { limit?: number; offset?: number; min_age_hours?: number } = {}) =>
    apiClient.get(ENDPOINTS.ADMIN_VERIFICATION.AI_AUTO_ELIGIBLE, { params }),

  getAdminManualReview: (
    params: { sort_by?: string; sort_dir?: string; limit?: number; offset?: number } = {},
  ) => apiClient.get(ENDPOINTS.ADMIN_VERIFICATION.MANUAL_REVIEW, { params }),

  getAdminDetail: (id: string) =>
    apiClient.get(ENDPOINTS.ADMIN_VERIFICATION.DETAIL(id)),

  bulkApproveAdmin: (verificationIds: string[]) =>
    apiClient.post(ENDPOINTS.ADMIN_VERIFICATION.BULK_APPROVE, {
      verification_ids: verificationIds,
    }),

  escalateAdmin: (id: string, reason: string) =>
    apiClient.post(ENDPOINTS.ADMIN_VERIFICATION.ESCALATE(id), { reason: reason.trim() }),

  reviewAdminVerification: (
    id: string,
    payload: { action: 'APPROVE' | 'REJECT'; manual_note?: string; rejection_reason?: string },
  ) =>
    apiClient.post(ENDPOINTS.ADMIN_VERIFICATION.REVIEW(id), {
      action: payload.action,
      ...(payload.manual_note ? { manual_note: payload.manual_note.trim() } : {}),
      ...(payload.rejection_reason ? { rejection_reason: payload.rejection_reason.trim() } : {}),
    }),
};

export default verificationApi;

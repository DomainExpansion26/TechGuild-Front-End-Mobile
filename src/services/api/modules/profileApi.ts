import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import {
  AgencyProfile,
  ClientProfile,
  IndividualProfile,
  NormalizedMyProfile,
  PointsResponse,
  UploadedFileAsset,
} from '../../../types/models';

const INDIVIDUAL_CREATE_KEYS: Array<keyof IndividualProfile> = [
  'phone',
  'date_of_birth',
  'gender',
  'avatar_url',
  'bio',
  'country',
  'city',
  'headline',
  'preferred_language',
  'timezone',
  'experience_level',
  'availability',
  'skills',
  'tools_technologies',
  'service_categories',
  'portfolio_url',
  'github_url',
  'linkedin_url',
  'resume_url',
  'terms_confirmed',
];

const CLIENT_CREATE_KEYS: Array<keyof ClientProfile> = [
  'phone',
  'company_name',
  'logo_url',
  'industry',
  'website_url',
  'project_types',
  'budget_range',
  'team_size',
  'country',
  'city',
  'timezone',
];

const AGENCY_CREATE_KEYS: Array<keyof AgencyProfile> = [
  'phone',
  'agency_name',
  'logo_url',
  'description',
  'website_url',
  'services_offered',
  'industries',
  'team_size',
  'contact_name',
  'country',
  'city',
  'timezone',
];

export function buildIndividualPayload(
  form: Partial<IndividualProfile>,
  isPatch = false,
): Record<string, unknown> {
  const keys = isPatch
    ? INDIVIDUAL_CREATE_KEYS.filter((k) => k !== 'phone')
    : INDIVIDUAL_CREATE_KEYS;
  const payload: Record<string, unknown> = {};
  keys.forEach((key) => {
    const val = form[key];
    if (isPatch) {
      if (val !== undefined) {
        payload[key] = val;
      }
    } else {
      payload[key] = val ?? null;
    }
  });
  return payload;
}

export function buildClientPayload(
  form: Partial<ClientProfile>,
  isPatch = false,
): Record<string, unknown> {
  const keys: Array<keyof ClientProfile> = isPatch
    ? [...CLIENT_CREATE_KEYS.filter((k) => k !== 'phone'), 'show_trust_points']
    : CLIENT_CREATE_KEYS;
  const payload: Record<string, unknown> = {};
  keys.forEach((key) => {
    const val = form[key];
    if (isPatch) {
      if (val !== undefined) {
        payload[key] = val;
      }
    } else {
      payload[key] = val ?? null;
    }
  });
  return payload;
}

export function buildAgencyPayload(
  form: Partial<AgencyProfile>,
  isPatch = false,
): Record<string, unknown> {
  const keys = isPatch ? AGENCY_CREATE_KEYS.filter((k) => k !== 'phone') : AGENCY_CREATE_KEYS;
  const payload: Record<string, unknown> = {};
  keys.forEach((key) => {
    payload[key] = form[key] ?? null;
  });
  return payload;
}

export function normalizeMyProfile(res: unknown): NormalizedMyProfile {
  const root = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const data =
    root.data &&
    typeof root.data === 'object' &&
    ('account_type' in (root.data as object) ||
      'individual' in (root.data as object) ||
      'client' in (root.data as object) ||
      'agency' in (root.data as object))
      ? (root.data as Record<string, unknown>)
      : root;

  return {
    account_type: typeof data.account_type === 'string' ? data.account_type : null,
    individual: (data.individual as IndividualProfile) || null,
    client: (data.client as ClientProfile) || null,
    agency: (data.agency as AgencyProfile) || null,
  };
}

function appendAsset(formData: FormData, field: string, file: UploadedFileAsset) {
  formData.append(field, {
    uri: file.uri,
    name: file.name,
    type: file.type,
  } as unknown as Blob);
}

export const profileApi = {
  getProfile: (options?: { token?: string }) =>
    apiClient.get(
      ENDPOINTS.PROFILE.BASE,
      options?.token ? { headers: { Authorization: `Bearer ${options.token}` } } : undefined,
    ),

  getMyProfile: async (): Promise<NormalizedMyProfile> => {
    const res = await apiClient.get(ENDPOINTS.PROFILE.BASE);
    return normalizeMyProfile(res);
  },

  deleteProfile: (password: string) =>
    apiClient.delete(ENDPOINTS.PROFILE.BASE, { body: { password } }),

  saveIndividualProfile: (data: Partial<IndividualProfile>, isPatch = false) =>
    isPatch
      ? apiClient.patch(ENDPOINTS.PROFILE.INDIVIDUAL, buildIndividualPayload(data, true))
      : apiClient.post(ENDPOINTS.PROFILE.INDIVIDUAL, buildIndividualPayload(data, false)),

  saveClientProfile: (data: Partial<ClientProfile>, isPatch = false) =>
    isPatch
      ? apiClient.patch(ENDPOINTS.PROFILE.CLIENT, buildClientPayload(data, true))
      : apiClient.post(ENDPOINTS.PROFILE.CLIENT, buildClientPayload(data, false)),

  saveAgencyProfile: (data: Partial<AgencyProfile>, isPatch = false) =>
    isPatch
      ? apiClient.patch(ENDPOINTS.PROFILE.AGENCY, buildAgencyPayload(data, true))
      : apiClient.post(ENDPOINTS.PROFILE.AGENCY, buildAgencyPayload(data, false)),

  uploadAvatar: (file: UploadedFileAsset) => {
    const formData = new FormData();
    appendAsset(formData, 'avatar', file);
    return apiClient.upload<{ message?: string; avatar_url?: string }>(
      ENDPOINTS.PROFILE.AVATAR,
      formData,
    );
  },

  deleteAvatar: () => apiClient.delete(ENDPOINTS.PROFILE.AVATAR),

  uploadCover: (file: UploadedFileAsset) => {
    const formData = new FormData();
    appendAsset(formData, 'cover', file);
    return apiClient.upload<{ message?: string; cover_url?: string }>(
      ENDPOINTS.PROFILE.COVER,
      formData,
    );
  },

  deleteCover: () => apiClient.delete(ENDPOINTS.PROFILE.COVER),

  updateSlug: (slug: string) =>
    apiClient.patch(ENDPOINTS.PROFILE.SLUG, { slug: slug.trim() }),

  uploadLogo: (file: UploadedFileAsset) => {
    const formData = new FormData();
    appendAsset(formData, 'logo', file);
    return apiClient.upload<{ message?: string; logo_url?: string }>(
      ENDPOINTS.PROFILE.LOGO,
      formData,
    );
  },

  deleteLogo: () => apiClient.delete(ENDPOINTS.PROFILE.LOGO),

  uploadResume: (file: UploadedFileAsset) => {
    const formData = new FormData();
    appendAsset(formData, 'resume', file);
    return apiClient.upload<{ message?: string; resume_url?: string }>(
      ENDPOINTS.PROFILE.UPLOAD_RESUME,
      formData,
    );
  },

  deleteResume: () => apiClient.delete(ENDPOINTS.PROFILE.RESUME),

  checkSlug: (slug: string) =>
    apiClient.get<{ available?: boolean; alternatives?: string[] }>(
      ENDPOINTS.PROFILE.CHECK_SLUG,
      { params: { slug } },
    ),

  getPoints: (options?: { token?: string }) =>
    apiClient.get<PointsResponse>(
      ENDPOINTS.PROFILE.POINTS,
      options?.token ? { headers: { Authorization: `Bearer ${options.token}` } } : undefined,
    ),

  exportProfile: () =>
    apiClient.post<{ message?: string; download_url?: string; expires_in?: number }>(
      ENDPOINTS.PROFILE.EXPORT,
    ),

  getPublicProfile: (slug: string) =>
    apiClient.get<Record<string, unknown>>(ENDPOINTS.PROFILE.PUBLIC_PROFILE(slug)),
};

export default profileApi;

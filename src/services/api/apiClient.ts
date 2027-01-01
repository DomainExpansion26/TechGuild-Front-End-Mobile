import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import ENV from '../../config/env';
import { APP_CONFIG } from '../../constants/strings';
import { asyncStorage, keychainStorage, sessionEvents } from '../storage';
import { extractApiErrorMessage } from '../../utils/formatApiError';
import { ENDPOINTS } from './endpoints';

export const BASE_URL = ENV.API_BASE_URL;

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export interface RequestOptions extends Omit<AxiosRequestConfig, 'data' | 'url' | 'params'> {
  params?: Record<string, string | number | boolean | null | undefined>;
  body?: unknown;
}

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: ENV.API_TIMEOUT_MS,
});

// Attach Bearer token from Keychain unless explicitly overridden by caller.
axiosInstance.interceptors.request.use(async (config) => {
  if (!config.headers.Authorization) {
    const token = await keychainStorage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Single-flight 401 token refresh queue
let isRefreshing = false;
type RefreshSubscriber = (newToken: string | null, err?: unknown) => void;
let refreshSubscribers: RefreshSubscriber[] = [];

function subscribeTokenRefresh(cb: RefreshSubscriber) {
  refreshSubscribers.push(cb);
}

function notifyRefreshed(newToken: string) {
  const subs = [...refreshSubscribers];
  refreshSubscribers = [];
  subs.forEach((cb) => cb(newToken));
}

function notifyRefreshFailed(err: unknown) {
  const subs = [...refreshSubscribers];
  refreshSubscribers = [];
  subs.forEach((cb) => cb(null, err));
}

async function clearStoredSession(): Promise<void> {
  await keychainStorage.clearTokens();
  await asyncStorage.multiRemove([
    APP_CONFIG.STORAGE_KEYS.EXPIRES_AT,
    APP_CONFIG.STORAGE_KEYS.USER,
    APP_CONFIG.STORAGE_KEYS.ROLE,
    APP_CONFIG.STORAGE_KEYS.PENDING_USER,
    APP_CONFIG.STORAGE_KEYS.TWO_FA_CHALLENGE,
  ]);
  sessionEvents.emitAuthExpired();
}

function isAuthBypassEndpoint(url?: string): boolean {
  if (!url) {
    return false;
  }
  return (
    url.includes(ENDPOINTS.AUTH.LOGIN) ||
    url.includes(ENDPOINTS.AUTH.REFRESH_TOKEN) ||
    url.includes(ENDPOINTS.AUTH.REGISTER) ||
    url.includes(ENDPOINTS.AUTH.TWO_FA.VERIFY_LOGIN) ||
    url.includes(ENDPOINTS.AUTH.TWO_FA.VERIFY_RECOVERY_CODE)
  );
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableConfig | undefined;

    if (error.response) {
      const { status, data } = error.response;

      if (
        status === 401 &&
        originalRequest &&
        !originalRequest._retry &&
        !isAuthBypassEndpoint(originalRequest.url)
      ) {
        const storedRefreshToken = await keychainStorage.getRefreshToken();
        if (!storedRefreshToken) {
          await clearStoredSession();
          throw new ApiError(extractApiErrorMessage(data, status), status, data);
        }

        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            subscribeTokenRefresh((newAccessToken, refreshErr) => {
              if (refreshErr || !newAccessToken) {
                reject(new ApiError(extractApiErrorMessage(data, 401), 401, data));
                return;
              }
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
              resolve(axiosInstance(originalRequest));
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const refreshResponse = await axios.post<{
            access_token?: string;
            token?: string;
            refresh_token?: string;
            expires_in?: number;
          }>(
            `${BASE_URL}${ENDPOINTS.AUTH.REFRESH_TOKEN}`,
            { refresh_token: storedRefreshToken },
            {
              headers: { 'Content-Type': 'application/json' },
              timeout: ENV.API_TIMEOUT_MS,
            },
          );

          const newAccessToken =
            refreshResponse.data?.access_token || refreshResponse.data?.token;
          if (!newAccessToken) {
            throw new Error('No access token returned from refresh endpoint.');
          }

          await keychainStorage.saveTokens(
            newAccessToken,
            refreshResponse.data?.refresh_token ?? storedRefreshToken,
          );
          if (refreshResponse.data?.expires_in) {
            const expiresAt = Date.now() + refreshResponse.data.expires_in * 1000;
            await asyncStorage.setItem(APP_CONFIG.STORAGE_KEYS.EXPIRES_AT, String(expiresAt));
          }

          isRefreshing = false;
          notifyRefreshed(newAccessToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          isRefreshing = false;
          notifyRefreshFailed(refreshError);
          await clearStoredSession();
          throw new ApiError('Session expired. Please sign in again.', 401, null);
        }
      }

      throw new ApiError(extractApiErrorMessage(data, status), status, data);
    }

    if (error.code === 'ECONNABORTED' || error.message?.toLowerCase().includes('timeout')) {
      throw new ApiError(
        'Request timed out. Please check your connection and try again.',
        408,
        null,
      );
    }

    throw new ApiError(
      error.message || 'Network error. Please check your connection.',
      0,
      null,
    );
  },
);

async function request<T = unknown>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, body, ...rest } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const finalHeaders: Record<string, string> = {};
  if (!isFormData) {
    finalHeaders['Content-Type'] = 'application/json';
  } else {
    finalHeaders['Content-Type'] = 'multipart/form-data';
  }
  if (headers && typeof headers === 'object') {
    Object.entries(headers as Record<string, string>).forEach(([k, v]) => {
      if (v !== undefined) {
        finalHeaders[k] = v;
      }
    });
  }

  const cleanedParams: Record<string, string> = {};
  if (params) {
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        cleanedParams[key] = String(val);
      }
    });
  }

  const config: AxiosRequestConfig = {
    ...rest,
    url: endpoint,
    headers: finalHeaders,
    data: body,
    params: Object.keys(cleanedParams).length > 0 ? cleanedParams : undefined,
  };

  const response = await axiosInstance.request<T>(config);
  return response.data;
}

export const apiClient = {
  get: <T = unknown>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'GET' }),
  post: <T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'POST', body }),
  put: <T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'PUT', body }),
  patch: <T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'PATCH', body }),
  delete: <T = unknown>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
  upload: <T = unknown>(endpoint: string, formData: FormData, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'POST', body: formData }),
};

export function resetRefreshStateForTests(): void {
  isRefreshing = false;
  refreshSubscribers = [];
}

export default apiClient;

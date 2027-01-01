import { BASE_URL, apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { LoginResponse } from './authApi';

export const oauthApi = {
  getGoogleLoginUrl: () => `${BASE_URL}${ENDPOINTS.OAUTH.GOOGLE_LOGIN}`,
  getGithubLoginUrl: () => `${BASE_URL}${ENDPOINTS.OAUTH.GITHUB_LOGIN}`,

  handleGoogleCallback: (code: string, state?: string | null) =>
    apiClient.get<LoginResponse>(ENDPOINTS.OAUTH.GOOGLE_CALLBACK, {
      params: { code, state: state ?? undefined },
    }),

  handleGithubCallback: (code: string, state?: string | null) =>
    apiClient.get<LoginResponse>(ENDPOINTS.OAUTH.GITHUB_CALLBACK, {
      params: { code, state: state ?? undefined },
    }),
};

export default oauthApi;

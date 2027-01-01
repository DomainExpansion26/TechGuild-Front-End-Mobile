import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { QuestApplication } from '../../../types/models';

export const applicationsApi = {
  getMyApplications: () =>
    apiClient.get<{ applications?: QuestApplication[]; data?: QuestApplication[] }>(
      ENDPOINTS.APPLICATIONS.MY,
    ),

  applyForProject: (
    projectId: string,
    payload: {
      cover_letter: string;
      proposed_budget: number;
      currency: string;
      estimated_duration: string;
    },
  ) => apiClient.post(ENDPOINTS.APPLICATIONS.APPLY(projectId), payload),

  getProjectApplications: (projectId: string) =>
    apiClient.get(ENDPOINTS.APPLICATIONS.PROJECT_APPLICATIONS(projectId)),

  withdrawApplication: (applicationId: string) =>
    apiClient.delete(ENDPOINTS.APPLICATIONS.DETAIL(applicationId)),

  acceptApplication: (applicationId: string, message = '') =>
    apiClient.post(ENDPOINTS.APPLICATIONS.ACCEPT(applicationId), { message }),

  shortlistApplication: (applicationId: string, message = '') =>
    apiClient.post(ENDPOINTS.APPLICATIONS.SHORTLIST(applicationId), { message }),

  rejectApplication: (applicationId: string, reason = '') =>
    apiClient.post(ENDPOINTS.APPLICATIONS.REJECT(applicationId), { reason }),
};

export default applicationsApi;

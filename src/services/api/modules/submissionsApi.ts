import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';

export const submissionsApi = {
  createSubmission: (payload: {
    milestone_id: string;
    attachment_url?: string;
    message?: string;
    submission_url?: string;
  }) => apiClient.post(ENDPOINTS.SUBMISSIONS.BASE, payload),

  getSubmissionsByMilestone: (milestoneId: string) =>
    apiClient.get(ENDPOINTS.SUBMISSIONS.MILESTONE(milestoneId)),

  getSubmissionById: (id: string) => apiClient.get(ENDPOINTS.SUBMISSIONS.DETAIL(id)),

  updateSubmission: (
    id: string,
    payload: { attachment_url?: string; message?: string; submission_url?: string },
  ) => apiClient.put(ENDPOINTS.SUBMISSIONS.DETAIL(id), payload),

  deleteSubmission: (id: string) => apiClient.delete(ENDPOINTS.SUBMISSIONS.DETAIL(id)),

  approveSubmission: (id: string, message = '') =>
    apiClient.post(ENDPOINTS.SUBMISSIONS.APPROVE(id), { message }),

  rejectSubmission: (id: string, reason = '') =>
    apiClient.post(ENDPOINTS.SUBMISSIONS.REJECT(id), { reason }),
};

export default submissionsApi;

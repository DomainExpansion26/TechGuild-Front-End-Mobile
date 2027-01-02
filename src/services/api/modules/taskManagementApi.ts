import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { UploadedFileAsset } from '../../../types/models';

export const taskManagementApi = {
  // Quest marketplace & work
  listQuests: (params: Record<string, string | number | boolean | undefined> = {}) =>
    apiClient.get(ENDPOINTS.QUESTS.BASE, { params }),
  getMyWork: (params: Record<string, string | number | boolean | undefined> = {}) =>
    apiClient.get(ENDPOINTS.QUESTS.MY_WORK, { params }),
  getQuest: (questId: string) => apiClient.get(ENDPOINTS.QUESTS.DETAIL(questId)),

  // Quest milestones lifecycle
  getQuestMilestones: (questId: string) => apiClient.get(ENDPOINTS.QUESTS.MILESTONES(questId)),
  createQuestMilestone: (questId: string, data: Record<string, unknown>) =>
    apiClient.post(ENDPOINTS.QUESTS.MILESTONES(questId), data),
  getQuestMilestone: (questId: string, milestoneId: string) =>
    apiClient.get(ENDPOINTS.QUESTS.MILESTONE(questId, milestoneId)),
  updateQuestMilestone: (questId: string, milestoneId: string, data: Record<string, unknown>) =>
    apiClient.patch(ENDPOINTS.QUESTS.MILESTONE(questId, milestoneId), data),
  deleteQuestMilestone: (questId: string, milestoneId: string) =>
    apiClient.delete(ENDPOINTS.QUESTS.MILESTONE(questId, milestoneId)),
  approveQuestRoadmap: (questId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.QUESTS.APPROVE_ROADMAP(questId), data),
  submitQuestRoadmap: (questId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.QUESTS.SUBMIT_ROADMAP(questId), data),
  uploadQuestMilestoneAttachment: (questId: string, milestoneId: string, file: UploadedFileAsset) => {
    const formData = new FormData();
    formData.append('file', { uri: file.uri, name: file.name, type: file.type } as unknown as Blob);
    return apiClient.upload(
      ENDPOINTS.QUESTS.UPLOAD_MILESTONE_ATTACHMENT(questId, milestoneId),
      formData,
    );
  },
  deleteQuestMilestoneAttachment: (questId: string, milestoneId: string, attachmentId: string) =>
    apiClient.delete(
      ENDPOINTS.QUESTS.DELETE_MILESTONE_ATTACHMENT(questId, milestoneId, attachmentId),
    ),
  approveQuestMilestone: (questId: string, milestoneId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.QUESTS.APPROVE_MILESTONE(questId, milestoneId), data),
  cancelQuestMilestoneApproval: (questId: string, milestoneId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.QUESTS.CANCEL_MILESTONE_APPROVAL(questId, milestoneId), data),
  requestQuestMilestoneRevision: (questId: string, milestoneId: string, data: Record<string, unknown>) =>
    apiClient.post(ENDPOINTS.QUESTS.REQUEST_MILESTONE_REVISION(questId, milestoneId), data),
  resubmitQuestMilestone: (questId: string, milestoneId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.QUESTS.RESUBMIT_MILESTONE(questId, milestoneId), data),
  getQuestMilestoneRevisions: (questId: string, milestoneId: string) =>
    apiClient.get(ENDPOINTS.QUESTS.MILESTONE_REVISIONS(questId, milestoneId)),
  sendQuestMilestoneForReview: (questId: string, milestoneId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.QUESTS.SEND_MILESTONE_FOR_REVIEW(questId, milestoneId), data),
  submitQuestMilestoneForRelease: (questId: string, milestoneId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.QUESTS.SUBMIT_MILESTONE_FOR_RELEASE(questId, milestoneId), data),

  // Freelancer task-management endpoints (live OpenAPI 3.1.0)
  getFreelancerTaskSummary: (params: { quest_id?: string } = {}) =>
    apiClient.get(ENDPOINTS.FREELANCER_TASK_MANAGEMENT.SUMMARY, { params }),
  getFreelancerActiveQuests: (
    params: { status?: string; sort?: string; page?: number; limit?: number } = {},
  ) => apiClient.get(ENDPOINTS.FREELANCER_TASK_MANAGEMENT.ACTIVE_QUESTS, { params }),
  getFreelancerQuestDashboard: (questId: string) =>
    apiClient.get(ENDPOINTS.FREELANCER_TASK_MANAGEMENT.QUEST_DASHBOARD(questId)),
  getFreelancerActivities: (params: { days?: number; limit?: number } = {}) =>
    apiClient.get(ENDPOINTS.FREELANCER_TASK_MANAGEMENT.ACTIVITIES, { params }),
  getFreelancerExportedPackages: (
    params: { status?: string; page?: number; limit?: number } = {},
  ) => apiClient.get(ENDPOINTS.FREELANCER_TASK_MANAGEMENT.EXPORTED_PACKAGES, { params }),
  exportFreelancerMilestonePackage: (
    milestoneId: string,
    payload: {
      file_name: string;
      temp_upload_url: string;
      verification_percent: number;
      completed_items?: string[];
      pending_items?: string[];
    },
  ) => apiClient.post(ENDPOINTS.FREELANCER_TASK_MANAGEMENT.EXPORT_PACKAGE(milestoneId), payload),
  submitFreelancerMilestoneWork: (
    milestoneId: string,
    payload: { external_link?: string; media_urls?: string[]; package_id?: string },
  ) => apiClient.post(ENDPOINTS.FREELANCER_TASK_MANAGEMENT.SUBMIT_WORK(milestoneId), payload),
  verifyFreelancerMilestoneDeliverable: (milestoneId: string, file: UploadedFileAsset) => {
    const formData = new FormData();
    formData.append('file', { uri: file.uri, name: file.name, type: file.type } as unknown as Blob);
    return apiClient.upload(
      ENDPOINTS.FREELANCER_TASK_MANAGEMENT.VERIFY_MILESTONE(milestoneId),
      formData,
    );
  },

  // Client task-management endpoints (non-deprecated OpenAPI 3.1.0 paths)
  getClientTaskManagementMetrics: (params: Record<string, string | number | undefined> = {}) =>
    apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.METRICS, { params }),
  getClientActiveQuests: () => apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.ACTIVE_QUESTS),
  getClientQuestActivities: (questId: string, params: Record<string, string | number | undefined> = {}) =>
    apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.QUEST_ACTIVITIES(questId), { params }),
  approveClientQuest: (
    questId: string,
    data: { feedback: string; rating: number },
  ) => apiClient.post(ENDPOINTS.CLIENT_TASK_MANAGEMENT.APPROVE_QUEST(questId), data),
  cancelClientQuestApproval: (
    questId: string,
    data: { reason: string },
  ) => apiClient.post(ENDPOINTS.CLIENT_TASK_MANAGEMENT.CANCEL_QUEST_APPROVAL(questId), data),
  getClientQuestDashboard: (questId: string) =>
    apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.QUEST_DASHBOARD(questId)),
  getClientQuestMilestones: (questId: string) =>
    apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.QUEST_MILESTONES(questId)),
  // Migrated from deprecated POST /v1/client/task-management/quests/{id}/milestones
  addClientQuestMilestone: (questId: string, data: Record<string, unknown>) =>
    apiClient.post(ENDPOINTS.QUESTS.MILESTONES(questId), data),
  deleteClientMilestone: (milestoneId: string) =>
    apiClient.delete(ENDPOINTS.CLIENT_TASK_MANAGEMENT.MILESTONE(milestoneId)),
  // Prefer POST /v1/quests/{questId}/milestones/{milestoneId}/release over deprecated client milestone approve
  approveClientMilestone: (milestoneId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.CLIENT_TASK_MANAGEMENT.APPROVE_MILESTONE(milestoneId), data),
  cancelClientMilestoneApproval: (milestoneId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.CLIENT_TASK_MANAGEMENT.CANCEL_MILESTONE_APPROVAL(milestoneId), data),
  getClientMilestoneTasks: (milestoneId: string) =>
    apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.MILESTONE_TASKS(milestoneId)),
  createClientMilestoneTask: (milestoneId: string, data: Record<string, unknown>) =>
    apiClient.post(ENDPOINTS.CLIENT_TASK_MANAGEMENT.MILESTONE_TASKS(milestoneId), data),
  updateClientTaskStatus: (taskId: string, data: { status: string }) =>
    apiClient.patch(ENDPOINTS.CLIENT_TASK_MANAGEMENT.TASK_STATUS(taskId), data),
};

export default taskManagementApi;

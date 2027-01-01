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

  // Client task-management endpoints
  getClientTaskManagementMetrics: (params: Record<string, string | number | undefined> = {}) =>
    apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.METRICS, { params }),
  getClientActiveQuests: () => apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.ACTIVE_QUESTS),
  getClientQuestActivities: (questId: string, params: Record<string, string | number | undefined> = {}) =>
    apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.QUEST_ACTIVITIES(questId), { params }),
  approveClientQuest: (questId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.CLIENT_TASK_MANAGEMENT.APPROVE_QUEST(questId), data),
  cancelClientQuestApproval: (questId: string, data: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.CLIENT_TASK_MANAGEMENT.CANCEL_QUEST_APPROVAL(questId), data),
  getClientQuestDashboard: (questId: string) =>
    apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.QUEST_DASHBOARD(questId)),
  getClientQuestMilestones: (questId: string) =>
    apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.QUEST_MILESTONES(questId)),
  addClientQuestMilestone: (questId: string, data: Record<string, unknown>) =>
    apiClient.post(ENDPOINTS.CLIENT_TASK_MANAGEMENT.QUEST_MILESTONES(questId), data),
  deleteClientMilestone: (milestoneId: string) =>
    apiClient.delete(ENDPOINTS.CLIENT_TASK_MANAGEMENT.MILESTONE(milestoneId)),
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

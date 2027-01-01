import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { Quest, QuestApplication } from '../../../types/models';

export interface QuestsQueryParams {
  limit?: number;
  cursor?: string;
  sort?: string;
  search?: string;
  max_budget?: number;
  skills?: string;
  timeline_bucket?: string;
  quest_type?: string;
  status?: string;
  [key: string]: string | number | boolean | undefined;
}

export const questsApi = {
  getQuests: (params: QuestsQueryParams = {}) =>
    apiClient.get<{ quests?: Quest[]; items?: Quest[]; data?: Quest[]; next_cursor?: string; has_more?: boolean }>(
      ENDPOINTS.QUESTS.BASE,
      { params },
    ),

  getClientQuests: (params: QuestsQueryParams = {}) =>
    apiClient.get(ENDPOINTS.CLIENT_TASK_MANAGEMENT.ACTIVE_QUESTS, { params }),

  createQuest: (questData: Record<string, unknown>) =>
    apiClient.post<Quest>(ENDPOINTS.QUESTS.BASE, questData),

  createQuestDraft: (payload: Record<string, unknown>) =>
    apiClient.post<Quest>(ENDPOINTS.QUESTS.BASE, payload),

  getBoardSummary: () =>
    apiClient.get<Record<string, unknown>>(ENDPOINTS.QUESTS.BOARD_SUMMARY),

  getSavedQuests: (params: QuestsQueryParams = {}) =>
    apiClient.get(ENDPOINTS.QUESTS.SAVED, { params }),

  getQuestById: (questId: string) =>
    apiClient.get<Quest | { data?: Quest; quest?: Quest }>(ENDPOINTS.QUESTS.DETAIL(questId)),

  updateQuest: (questId: string, questData: Record<string, unknown>) =>
    apiClient.patch<Quest>(ENDPOINTS.QUESTS.DETAIL(questId), questData),

  updateQuestDraft: (questId: string, payload: Record<string, unknown>) =>
    apiClient.patch<Quest>(ENDPOINTS.QUESTS.DETAIL(questId), payload),

  publishQuest: (questId: string, payload: Record<string, unknown> = {}) =>
    apiClient.post(ENDPOINTS.QUESTS.PUBLISH(questId), payload),

  rejectQuest: (questId: string, payload: string | Record<string, unknown> = {}) =>
    apiClient.post(
      ENDPOINTS.QUESTS.REJECT(questId),
      typeof payload === 'string' ? { reason: payload } : payload,
    ),

  toggleSaveQuest: (questId: string) =>
    apiClient.post(ENDPOINTS.QUESTS.SAVE(questId)),

  applyToQuest: (
    questId: string,
    payload: {
      cover_letter: string;
      proposed_budget: number;
      currency: string;
      estimated_duration: string;
    },
  ) => apiClient.post(ENDPOINTS.QUESTS.APPLY(questId), payload),

  getQuestApplications: (questId: string, params: Record<string, string | number | undefined> = {}) =>
    apiClient.get<{ applications?: QuestApplication[]; data?: QuestApplication[] }>(
      ENDPOINTS.QUESTS.APPLICATIONS(questId),
      { params },
    ),

  // Live endpoint expects no request body
  acceptApplication: (questId: string, applicationId: string) =>
    apiClient.post(ENDPOINTS.QUESTS.ACCEPT_APPLICATION(questId, applicationId)),

  rejectApplication: (
    questId: string,
    applicationId: string,
    payload: string | Record<string, unknown> = {},
  ) =>
    apiClient.post(
      ENDPOINTS.QUESTS.REJECT_APPLICATION(questId, applicationId),
      typeof payload === 'string' ? { reason: payload } : payload,
    ),

  withdrawApplication: (questId: string, applicationId: string) =>
    apiClient.post(ENDPOINTS.QUESTS.WITHDRAW_APPLICATION(questId, applicationId)),

  fundQuestMilestone: (
    questId: string,
    milestoneId: string,
    payload: Record<string, unknown> = {},
  ) => apiClient.post(ENDPOINTS.QUESTS.FUND_MILESTONE(questId, milestoneId), payload),
};

export default questsApi;

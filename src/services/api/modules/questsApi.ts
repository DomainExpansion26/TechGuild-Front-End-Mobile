import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { Quest, QuestApplication } from '../../../types/models';

export interface QuestsQueryParams {
  limit?: number;
  cursor?: string;
  sort?: string;
  search?: string;
  category?: string;
  complexity?: string;
  client_rank?: string;
  min_budget?: number;
  max_budget?: number;
  skills?: string;
  timeline_bucket?: string;
  quest_type?: string;
  status?: string;
  mine?: boolean;
  page?: number;
  [key: string]: string | number | boolean | undefined;
}

export interface QuestApplyPayload {
  commitment_accepted: boolean;
  cover_letter?: string;
  proposed_budget?: number;
  currency?: string;
  estimated_duration?: string;
  availability?: string;
  highlighted_skills?: string[];
  party_id?: string;
  payment_type?: 'milestone_wise' | 'advance_plus_completion';
  advance_percentage?: number;
}

export const questsApi = {
  getQuests: (params: QuestsQueryParams = {}) =>
    apiClient.get<{ quests?: Quest[]; items?: Quest[]; data?: Quest[]; next_cursor?: string; has_more?: boolean }>(
      ENDPOINTS.QUESTS.BASE,
      { params },
    ),

  getClientQuests: (params: QuestsQueryParams = {}) =>
    apiClient.get(ENDPOINTS.QUESTS.BASE, { params: { ...params, mine: true } }),

  createQuest: (questData: Record<string, unknown>) =>
    apiClient.post<Quest>(ENDPOINTS.QUESTS.BASE, questData),

  createQuestDraft: (payload: Record<string, unknown>) =>
    apiClient.post<Quest>(ENDPOINTS.QUESTS.BASE, payload),

  deleteQuest: (questId: string) =>
    apiClient.delete(ENDPOINTS.QUESTS.DETAIL(questId)),

  getBoardSummary: () =>
    apiClient.get<Record<string, unknown>>(ENDPOINTS.QUESTS.BOARD_SUMMARY),

  getClientSummary: () =>
    apiClient.get<Record<string, unknown>>(ENDPOINTS.QUESTS.CLIENT_SUMMARY),

  getCrossQuestActivity: (params: { page?: number; limit?: number; days?: number; quest_id?: string } = {}) =>
    apiClient.get(ENDPOINTS.QUESTS.ACTIVITY, { params }),

  getQuestActivity: (questId: string, params: { page?: number; limit?: number; days?: number } = {}) =>
    apiClient.get(ENDPOINTS.QUESTS.QUEST_ACTIVITY(questId), { params }),

  getSavedQuests: (params: QuestsQueryParams = {}) =>
    apiClient.get(ENDPOINTS.QUESTS.SAVED, { params }),

  getQuestById: (questId: string) =>
    apiClient.get<Quest | { data?: Quest; quest?: Quest }>(ENDPOINTS.QUESTS.DETAIL(questId)),

  updateQuest: (questId: string, questData: Record<string, unknown>) =>
    apiClient.patch<Quest>(ENDPOINTS.QUESTS.DETAIL(questId), questData),

  updateQuestDraft: (questId: string, payload: Record<string, unknown>) =>
    apiClient.patch<Quest>(ENDPOINTS.QUESTS.DETAIL(questId), payload),

  publishQuest: (questId: string, payload: { fund_escrow_now?: boolean; funding_method?: string } = {}) =>
    apiClient.post(ENDPOINTS.QUESTS.PUBLISH(questId), payload),

  rejectQuest: (questId: string, payload: string | Record<string, unknown> = {}) =>
    apiClient.post(
      ENDPOINTS.QUESTS.REJECT(questId),
      typeof payload === 'string' ? { reason: payload } : payload,
    ),

  toggleSaveQuest: (questId: string) =>
    apiClient.post(ENDPOINTS.QUESTS.SAVE(questId)),

  applyToQuest: (questId: string, payload: QuestApplyPayload) =>
    apiClient.post(ENDPOINTS.QUESTS.APPLY(questId), {
      ...payload,
      commitment_accepted: payload.commitment_accepted,
    }),

  getQuestApplications: (
    questId: string,
    params: Record<string, string | number | undefined> = {},
  ) =>
    apiClient.get<{ applications?: QuestApplication[]; data?: QuestApplication[] }>(
      ENDPOINTS.QUESTS.APPLICATIONS(questId),
      { params },
    ),

  getApplicationDetail: (questId: string, applicationId: string) =>
    apiClient.get<QuestApplication>(ENDPOINTS.QUESTS.APPLICATION_DETAIL(questId, applicationId)),

  reviseApplication: (questId: string, applicationId: string, payload: Partial<QuestApplyPayload>) =>
    apiClient.patch(ENDPOINTS.QUESTS.APPLICATION_DETAIL(questId, applicationId), payload),

  acceptApplication: (questId: string, applicationId: string) =>
    apiClient.post(ENDPOINTS.QUESTS.ACCEPT_APPLICATION(questId, applicationId)),

  toggleShortlistApplication: (questId: string, applicationId: string) =>
    apiClient.post(ENDPOINTS.QUESTS.SHORTLIST_APPLICATION(questId, applicationId)),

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

  deleteMilestoneAttachment: (questId: string, milestoneId: string, attachmentId: string) =>
    apiClient.delete(
      ENDPOINTS.QUESTS.DELETE_MILESTONE_ATTACHMENT(questId, milestoneId, attachmentId),
    ),

  fundQuestMilestone: (
    questId: string,
    milestoneId: string,
    payload: Record<string, unknown> = {},
  ) => apiClient.post(ENDPOINTS.QUESTS.FUND_MILESTONE(questId, milestoneId), payload),
};

export default questsApi;

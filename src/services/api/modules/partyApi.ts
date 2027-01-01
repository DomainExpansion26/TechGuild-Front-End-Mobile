import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { Party, PartyMember, PartyPortfolioItem, PartySkillItem } from '../../../types/models';

export const partyApi = {
  createParty: (payload: {
    name: string;
    slug: string;
    description?: string;
    logo_url?: string;
    banner_url?: string;
    is_hiring?: boolean;
  }) =>
    apiClient.post<Party>(ENDPOINTS.PARTIES.BASE, {
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      description: (payload.description ?? '').trim(),
      logo_url: payload.logo_url ?? '',
      banner_url: payload.banner_url ?? '',
      is_hiring: Boolean(payload.is_hiring ?? true),
    }),

  getMyParties: () =>
    apiClient.get<{ parties?: Party[]; data?: Party[] } | Party[]>(ENDPOINTS.PARTIES.MY),

  getAvailableParties: (params: { search?: string; page?: number; limit?: number } = {}) =>
    apiClient.get<{ parties?: Party[]; data?: Party[]; total?: number; has_more?: boolean }>(
      ENDPOINTS.PARTIES.AVAILABLE,
      { params: { search: params.search, page: params.page ?? 1, limit: params.limit ?? 10 } },
    ),

  getPartyById: (partyId: string) => apiClient.get<Party>(ENDPOINTS.PARTIES.DETAIL(partyId)),

  updateParty: (
    partyId: string,
    payload: {
      name: string;
      description?: string;
      is_hiring?: boolean;
      logo_url?: string;
      banner_url?: string;
    },
  ) =>
    apiClient.put<Party>(ENDPOINTS.PARTIES.DETAIL(partyId), {
      name: payload.name.trim(),
      description: (payload.description ?? '').trim(),
      is_hiring: Boolean(payload.is_hiring ?? true),
      logo_url: payload.logo_url ?? '',
      banner_url: payload.banner_url ?? '',
    }),

  deleteParty: (partyId: string) => apiClient.delete(ENDPOINTS.PARTIES.DETAIL(partyId)),

  inviteMember: (partyId: string, payload: { user_id: string; message?: string }) =>
    apiClient.post(ENDPOINTS.PARTIES.INVITE(partyId), {
      user_id: payload.user_id,
      message: payload.message ?? '',
    }),

  getPartyInvitations: (partyId: string) =>
    apiClient.get(ENDPOINTS.PARTIES.INVITATIONS(partyId)),

  acceptInvitation: (invitationId: string) =>
    apiClient.post(ENDPOINTS.PARTIES.ACCEPT_INVITATION(invitationId)),

  rejectInvitation: (invitationId: string, reason = '') =>
    apiClient.post(ENDPOINTS.PARTIES.REJECT_INVITATION(invitationId), { reason }),

  getPartyMembers: (partyId: string) =>
    apiClient.get<{ members?: PartyMember[]; data?: PartyMember[] } | PartyMember[]>(
      ENDPOINTS.PARTIES.MEMBERS(partyId),
    ),

  removeMember: (partyId: string, memberId: string) =>
    apiClient.delete(ENDPOINTS.PARTIES.MEMBER(partyId, memberId)),

  leaveParty: (partyId: string, reason = '') =>
    apiClient.post(ENDPOINTS.PARTIES.LEAVE(partyId), { reason }),

  getPartyPortfolio: (partyId: string) =>
    apiClient.get<{ portfolio?: PartyPortfolioItem[]; data?: PartyPortfolioItem[] } | PartyPortfolioItem[]>(
      ENDPOINTS.PARTIES.PORTFOLIO(partyId),
    ),

  addPortfolio: (
    partyId: string,
    payload: {
      title: string;
      description?: string;
      project_url?: string | null;
      github_url?: string | null;
      image_url?: string | null;
    },
  ) =>
    apiClient.post(ENDPOINTS.PARTIES.PORTFOLIO(partyId), {
      title: payload.title,
      description: payload.description ?? '',
      project_url: payload.project_url ?? null,
      github_url: payload.github_url ?? null,
      image_url: payload.image_url ?? null,
    }),

  updatePortfolio: (
    portfolioId: string,
    payload: {
      title: string;
      description?: string;
      project_url?: string | null;
      github_url?: string | null;
      image_url?: string | null;
    },
  ) =>
    apiClient.put(ENDPOINTS.PARTIES.PORTFOLIO_DETAIL(portfolioId), {
      title: payload.title,
      description: payload.description ?? '',
      project_url: payload.project_url ?? null,
      github_url: payload.github_url ?? null,
      image_url: payload.image_url ?? null,
    }),

  deletePortfolio: (portfolioId: string) =>
    apiClient.delete(ENDPOINTS.PARTIES.PORTFOLIO_DETAIL(portfolioId)),

  getPartySkills: (partyId: string) =>
    apiClient.get<{ skills?: PartySkillItem[]; data?: PartySkillItem[] } | PartySkillItem[]>(
      ENDPOINTS.PARTIES.SKILLS(partyId),
    ),

  addSkill: (partyId: string, payload: { skill_name: string; experience_level?: string }) =>
    apiClient.post(ENDPOINTS.PARTIES.SKILLS(partyId), {
      skill_name: payload.skill_name,
      experience_level: payload.experience_level ?? 'mid',
    }),

  updateSkill: (skillId: string, payload: { skill_name: string; experience_level?: string }) =>
    apiClient.put(ENDPOINTS.PARTIES.SKILLS_DETAIL(skillId), {
      skill_name: payload.skill_name,
      experience_level: payload.experience_level ?? 'mid',
    }),

  deleteSkill: (skillId: string) => apiClient.delete(ENDPOINTS.PARTIES.SKILLS_DETAIL(skillId)),

  // Party Task Management
  getActiveQuests: () => apiClient.get(ENDPOINTS.PARTIES.TASK_MANAGEMENT.ACTIVE_QUESTS),
  getQuestDashboard: (questId: string) =>
    apiClient.get(ENDPOINTS.PARTIES.TASK_MANAGEMENT.DASHBOARD, {
      params: { quest_id: questId },
    }),
  getQuestMembers: (questId: string) =>
    apiClient.get(ENDPOINTS.PARTIES.TASK_MANAGEMENT.MEMBERS, {
      params: { quest_id: questId },
    }),
  assignMilestone: (
    milestoneId: string,
    payload: { member_ids: string[]; start_date?: string; end_date?: string; note?: string },
  ) =>
    apiClient.post(ENDPOINTS.PARTIES.TASK_MANAGEMENT.ASSIGN_MILESTONE(milestoneId), {
      member_ids: payload.member_ids,
      start_date: payload.start_date,
      end_date: payload.end_date,
      note: payload.note ?? '',
    }),
  getMilestoneAssignments: (milestoneId: string) =>
    apiClient.get(ENDPOINTS.PARTIES.TASK_MANAGEMENT.MILESTONE_ASSIGNMENTS(milestoneId)),
};

export default partyApi;

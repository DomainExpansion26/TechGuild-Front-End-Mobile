import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';

export const teamsApi = {
  getMyTeams: () => apiClient.get(ENDPOINTS.TEAMS.MY),
  createTeam: (payload: {
    name: string;
    description?: string;
    slug?: string;
    logo_url?: string;
    banner_url?: string;
    is_hiring?: boolean;
  }) => apiClient.post(ENDPOINTS.TEAMS.BASE, payload),
  getTeamById: (teamId: string) => apiClient.get(ENDPOINTS.TEAMS.DETAIL(teamId)),
  updateTeam: (teamId: string, payload: Record<string, unknown>) =>
    apiClient.put(ENDPOINTS.TEAMS.DETAIL(teamId), payload),
  deleteTeam: (teamId: string) => apiClient.delete(ENDPOINTS.TEAMS.DETAIL(teamId)),
  inviteMember: (teamId: string, payload: Record<string, unknown>) =>
    apiClient.post(ENDPOINTS.TEAMS.INVITE(teamId), payload),
  leaveTeam: (teamId: string, reason = '') =>
    apiClient.post(ENDPOINTS.TEAMS.LEAVE(teamId), { reason }),
  removeMember: (teamId: string, memberId: string) =>
    apiClient.delete(ENDPOINTS.TEAMS.MEMBER(teamId, memberId)),
};

export default teamsApi;

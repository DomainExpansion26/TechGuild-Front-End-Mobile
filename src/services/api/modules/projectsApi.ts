import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';

export const projectsApi = {
  getProjects: (filters: Record<string, string | number | boolean | undefined> = {}) =>
    apiClient.get(ENDPOINTS.PROJECTS.BASE, { params: filters }),

  createProject: (projectData: Record<string, unknown>) =>
    apiClient.post(ENDPOINTS.PROJECTS.BASE, projectData),

  getMyProjects: () => apiClient.get(ENDPOINTS.PROJECTS.MY),

  searchProjects: (filters: Record<string, string | number | boolean | undefined> = {}) =>
    apiClient.get(ENDPOINTS.PROJECTS.SEARCH, { params: filters }),

  getProjectById: (projectId: string) => apiClient.get(ENDPOINTS.PROJECTS.DETAIL(projectId)),

  updateProject: (projectId: string, projectData: Record<string, unknown>) =>
    apiClient.patch(ENDPOINTS.PROJECTS.DETAIL(projectId), projectData),

  deleteProject: (projectId: string) => apiClient.delete(ENDPOINTS.PROJECTS.DETAIL(projectId)),

  publishProject: (projectId: string) => apiClient.post(ENDPOINTS.PROJECTS.PUBLISH(projectId)),

  closeProject: (projectId: string, reason = '') =>
    apiClient.post(ENDPOINTS.PROJECTS.CLOSE(projectId), { reason }),

  reopenProject: (projectId: string, reason = '') =>
    apiClient.post(ENDPOINTS.PROJECTS.REOPEN(projectId), { reason }),
};

export default projectsApi;

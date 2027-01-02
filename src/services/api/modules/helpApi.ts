import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { UploadedFileAsset } from '../../../types/models';

export interface SupportTicket {
  id?: string;
  ticket_id?: string;
  subject?: string;
  description?: string;
  status?: 'Resolved' | 'Pending' | 'Closed' | string;
  created_at?: string;
  attachments?: Array<{ name?: string; url?: string }>;
  [key: string]: unknown;
}

/**
 * Live Help & Support + Admin Help APIs matching OpenAPI 3.1.0 (`https://api-qa.techguild.in/openapi.json`).
 */
export const helpApi = {
  createTicket: (payload: {
    subject: string;
    description: string;
    files?: UploadedFileAsset[];
  }) => {
    const formData = new FormData();
    formData.append('subject', payload.subject.trim());
    formData.append('description', payload.description.trim());
    if (payload.files && payload.files.length > 0) {
      payload.files.forEach((f) => {
        formData.append('files', {
          uri: f.uri,
          name: f.name,
          type: f.type,
        } as unknown as Blob);
      });
    }
    return apiClient.upload<SupportTicket>(ENDPOINTS.HELP.TICKET, formData);
  },

  listMyTickets: (params: { page?: number; limit?: number } = {}) =>
    apiClient.get<{ tickets?: SupportTicket[]; data?: SupportTicket[]; items?: SupportTicket[] } | SupportTicket[]>(
      ENDPOINTS.HELP.TICKETS,
      { params },
    ),

  getMyTicket: (tid: string) =>
    apiClient.get<SupportTicket>(ENDPOINTS.HELP.TICKET_DETAIL(tid)),

  submitFeedback: (payload: { feedback: string; stars: number }) =>
    apiClient.post(ENDPOINTS.HELP.FEEDBACK, {
      feedback: payload.feedback.trim(),
      stars: payload.stars,
    }),

  // Admin endpoints
  listAdminTickets: (params: { page?: number; limit?: number } = {}) =>
    apiClient.get(ENDPOINTS.ADMIN_HELP.TICKETS, { params }),

  getAdminTicket: (tid: string) =>
    apiClient.get(ENDPOINTS.ADMIN_HELP.TICKET_DETAIL(tid)),

  updateAdminTicketStatus: (tid: string, status: 'Resolved' | 'Pending' | 'Closed') =>
    apiClient.post(ENDPOINTS.ADMIN_HELP.TICKET_STATUS(tid), { status }),

  listAdminFeedback: (params: { page?: number; limit?: number } = {}) =>
    apiClient.get(ENDPOINTS.ADMIN_HELP.FEEDBACK, { params }),
};

export default helpApi;

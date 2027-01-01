import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';

export const milestonesApi = {
  createMilestone: (payload: {
    contract_id: string;
    title: string;
    description?: string;
    amount: number;
    tasks?: unknown[];
    start_date?: string;
    due_date?: string;
    status?: string;
  }) => apiClient.post(ENDPOINTS.MILESTONES.BASE, payload),

  getMilestonesByContract: (contractId: string) =>
    apiClient.get(ENDPOINTS.MILESTONES.CONTRACT(contractId)),

  getMilestoneById: (id: string) => apiClient.get(ENDPOINTS.MILESTONES.DETAIL(id)),

  updateMilestone: (id: string, payload: Record<string, unknown>) =>
    apiClient.put(ENDPOINTS.MILESTONES.DETAIL(id), payload),

  deleteMilestone: (id: string) => apiClient.delete(ENDPOINTS.MILESTONES.DETAIL(id)),

  submitMilestone: (id: string, payload: { deliverable_url?: string; notes?: string }) =>
    apiClient.post(ENDPOINTS.MILESTONES.SUBMIT(id), payload),

  approveMilestone: (id: string, note = '') =>
    apiClient.post(ENDPOINTS.MILESTONES.APPROVE(id), { note }),

  rejectMilestone: (id: string, reason = '') =>
    apiClient.post(ENDPOINTS.MILESTONES.REJECT(id), { reason }),

  payMilestone: (id: string, payment_reference: string) =>
    apiClient.post(ENDPOINTS.MILESTONES.PAY(id), { payment_reference }),
};

export default milestonesApi;

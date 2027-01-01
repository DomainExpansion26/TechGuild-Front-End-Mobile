import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';

function extractId(id: string | { id?: string; _id?: string }): string {
  if (typeof id === 'string') {
    return id;
  }
  return id.id || id._id || '';
}

export const contractsApi = {
  createContract: (contractData: Record<string, unknown>) =>
    apiClient.post(ENDPOINTS.CONTRACTS.BASE, contractData),
  getClientContracts: () => apiClient.get(ENDPOINTS.CONTRACTS.CLIENT),
  getFreelancerContracts: () => apiClient.get(ENDPOINTS.CONTRACTS.FREELANCER),
  getContractById: (id: string | { id?: string; _id?: string }) =>
    apiClient.get(ENDPOINTS.CONTRACTS.DETAIL(extractId(id))),
  signContract: (id: string | { id?: string; _id?: string }, signature: string) =>
    apiClient.put(ENDPOINTS.CONTRACTS.SIGN(extractId(id)), { signature }),
  completeContract: (id: string | { id?: string; _id?: string }, completion_note = '') =>
    apiClient.put(ENDPOINTS.CONTRACTS.COMPLETE(extractId(id)), { completion_note }),
  cancelContract: (id: string | { id?: string; _id?: string }, reason = '') =>
    apiClient.put(ENDPOINTS.CONTRACTS.CANCEL(extractId(id)), { reason }),
};

export default contractsApi;

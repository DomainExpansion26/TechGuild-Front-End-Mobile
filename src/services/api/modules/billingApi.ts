import axios from 'axios';
import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { BillingMethod, WalletTransaction } from '../../../types/models';
import { generateIdempotencyKey } from '../../../utils/validators';

export function normalizeServerMethod(raw: unknown): BillingMethod | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const item = raw as Record<string, unknown>;
  const id = String(item.id ?? item._id ?? '');
  if (!id) {
    return null;
  }
  const type = String(item.type ?? 'bank').toLowerCase();
  const status = typeof item.status === 'string' ? item.status.toLowerCase() : 'pending';
  const verified = status === 'active' || status === 'verified' || Boolean(item.verified);
  const primary = Boolean(item.isPrimary ?? item.is_primary ?? item.primary);

  if (type === 'upi') {
    const vpa = String(item.vpa ?? item.vpa_masked ?? 'UPI');
    return {
      id,
      category: 'upi',
      badge: 'UPI',
      title: 'UPI ID',
      displayValue: vpa,
      subtitle: verified ? 'Verified' : 'Pending verification',
      primary,
      isPrimary: primary,
      is_primary: primary,
      verified,
      status,
      raw: item,
    };
  }

  if (type === 'card') {
    const brand = String(item.brand ?? 'Card').toUpperCase();
    const last4 = String(item.last4 ?? '••••');
    const exp =
      item.exp_month && item.exp_year
        ? `Exp ${String(item.exp_month).padStart(2, '0')}/${String(item.exp_year).slice(-2)}`
        : undefined;
    return {
      id,
      category: 'card',
      badge: brand,
      title: `${brand} •••• ${last4}`,
      displayValue: `•••• ${last4}`,
      subtitle: exp || (verified ? 'Verified' : 'Pending'),
      primary,
      isPrimary: primary,
      is_primary: primary,
      verified,
      status,
      raw: item,
    };
  }

  const rawBank = typeof item.bank_name === 'string' ? item.bank_name : typeof item.bankName === 'string' ? item.bankName : '';
  const bankName = rawBank && rawBank.toLowerCase() !== 'bank' ? rawBank : 'Bank Account';
  const masked = String(item.masked_account ?? (item.last4 ? `•••• ${item.last4}` : '••••'));
  return {
    id,
    category: 'bank',
    badge: 'BANK',
    title: bankName,
    bankName,
    displayValue: masked,
    subtitle: typeof item.ifsc === 'string' ? item.ifsc : undefined,
    primary,
    isPrimary: primary,
    is_primary: primary,
    verified,
    status,
    raw: item,
  };
}

export function normalizeWalletTransaction(raw: unknown): WalletTransaction {
  const tx = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const type = String(tx.type ?? 'credit');
  const defaultTitle = type.charAt(0).toUpperCase() + type.slice(1).replace(/_/g, ' ');
  return {
    id: String(tx.id ?? tx._id ?? tx.reference ?? Math.random().toString(36).slice(2)),
    title: String(tx.description ?? tx.title ?? defaultTitle),
    type,
    amount: Number(tx.amount ?? 0),
    currency: String(tx.currency ?? 'INR'),
    status: typeof tx.status === 'string' ? tx.status : undefined,
    reference: typeof tx.reference === 'string' ? tx.reference : undefined,
    createdAt: typeof tx.created_at === 'string' ? tx.created_at : undefined,
    raw: tx,
  };
}

export interface FundMilestoneResponse {
  client_key_id?: string;
  key_id?: string;
  provider_order_id?: string;
  order_id?: string;
  client_charged_minor?: number;
  amount_paise?: number;
  amount?: number;
  currency?: string;
  [key: string]: unknown;
}

export interface IfscDetails {
  BANK?: string;
  BRANCH?: string;
  CITY?: string;
  STATE?: string;
  IFSC?: string;
}

export const billingApi = {
  // General billing settings
  getBillingSettings: () => apiClient.get(ENDPOINTS.BILLING.SETTINGS),

  // Client Payment Methods (distinct payload shape vs Payout Methods)
  listClientPaymentMethods: async (): Promise<BillingMethod[]> => {
    const res = await apiClient.get<{ methods?: unknown[]; data?: { methods?: unknown[] } | unknown[] }>(
      ENDPOINTS.BILLING.CLIENT_PAYMENT_METHODS,
    );
    const list = Array.isArray(res?.methods)
      ? res.methods
      : Array.isArray((res?.data as { methods?: unknown[] })?.methods)
      ? (res.data as { methods: unknown[] }).methods
      : Array.isArray(res?.data)
      ? res.data
      : [];
    return list.map(normalizeServerMethod).filter((m): m is BillingMethod => m !== null);
  },

  addClientPaymentMethod: (payload: Record<string, unknown>) =>
    apiClient.post(ENDPOINTS.BILLING.CLIENT_PAYMENT_METHODS, payload),

  setPrimaryClientPaymentMethod: (id: string) =>
    apiClient.patch(ENDPOINTS.BILLING.CLIENT_PAYMENT_METHOD_PRIMARY(id), {}),

  deleteClientPaymentMethod: (id: string) =>
    apiClient.delete(ENDPOINTS.BILLING.CLIENT_PAYMENT_METHOD_DETAIL(id)),

  // Freelancer Payout Methods (purpose: "payout", vpa, type: "bank")
  listPayoutMethods: async (): Promise<BillingMethod[]> => {
    const res = await apiClient.get<{ methods?: unknown[]; data?: { methods?: unknown[] } | unknown[] }>(
      ENDPOINTS.BILLING.PAYOUT_METHODS,
    );
    const list = Array.isArray(res?.methods)
      ? res.methods
      : Array.isArray((res?.data as { methods?: unknown[] })?.methods)
      ? (res.data as { methods: unknown[] }).methods
      : Array.isArray(res?.data)
      ? res.data
      : [];
    return list.map(normalizeServerMethod).filter((m): m is BillingMethod => m !== null);
  },

  addPayoutMethod: (payload: Record<string, unknown>) =>
    apiClient.post(ENDPOINTS.BILLING.PAYOUT_METHODS, payload),

  setPrimaryPayoutMethod: (id: string) =>
    apiClient.patch(ENDPOINTS.BILLING.PAYOUT_METHOD_PRIMARY(id), {}),

  deletePayoutMethod: (id: string) =>
    apiClient.delete(ENDPOINTS.BILLING.PAYOUT_METHOD_DETAIL(id)),

  // Wallet
  getWallet: () =>
    apiClient.get<{
      balance?: number;
      available_balance?: number;
      pending_balance?: number;
      total_earned?: number;
      total_withdrawn?: number;
      currency?: string;
      [key: string]: unknown;
    }>(ENDPOINTS.WALLET.BASE),

  listWalletTransactions: async (params: Record<string, string | number | undefined> = {}) => {
    const res = await apiClient.get<{ transactions?: unknown[]; data?: { transactions?: unknown[] } | unknown[] }>(
      ENDPOINTS.WALLET.TRANSACTIONS,
      { params },
    );
    const list = Array.isArray(res?.transactions)
      ? res.transactions
      : Array.isArray((res?.data as { transactions?: unknown[] })?.transactions)
      ? (res.data as { transactions: unknown[] }).transactions
      : Array.isArray(res?.data)
      ? res.data
      : [];
    return list.map(normalizeWalletTransaction);
  },

  requestWithdrawal: (payload: {
    amount: number;
    payout_method_id: string;
    idempotency_key: string;
  }) => apiClient.post(ENDPOINTS.WALLET.WITHDRAW, payload),

  listWithdrawals: (params: Record<string, string | number | undefined> = {}) =>
    apiClient.get(ENDPOINTS.WALLET.WITHDRAWALS, { params }),

  getWithdrawal: (payoutId: string) => apiClient.get(ENDPOINTS.WALLET.WITHDRAWAL_DETAIL(payoutId)),

  // Milestone Escrow & Razorpay
  fundMilestone: (
    questId: string,
    milestoneId: string,
    options?: { idempotency_key?: string; payment_method_id?: string },
  ) =>
    apiClient.post<FundMilestoneResponse>(ENDPOINTS.QUESTS.FUND_MILESTONE(questId, milestoneId), {
      idempotency_key: options?.idempotency_key || generateIdempotencyKey(`fund-${milestoneId}`),
      ...(options?.payment_method_id ? { payment_method_id: options.payment_method_id } : {}),
    }),

  confirmMilestoneFunding: (
    questId: string,
    milestoneId: string,
    payload: {
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
    },
  ) => apiClient.post(ENDPOINTS.QUESTS.CONFIRM_MILESTONE_FUNDING(questId, milestoneId), payload),

  getMilestonePayment: (questId: string, milestoneId: string) =>
    apiClient.get(ENDPOINTS.QUESTS.MILESTONE_PAYMENT(questId, milestoneId)),

  releaseMilestone: (
    questId: string,
    milestoneId: string,
    options?: { idempotency_key?: string; note?: string },
  ) =>
    apiClient.post(ENDPOINTS.QUESTS.RELEASE_MILESTONE(questId, milestoneId), {
      idempotency_key: options?.idempotency_key || generateIdempotencyKey(`release-${milestoneId}`),
      ...(options?.note ? { note: options.note } : {}),
    }),

  requestMilestoneRefund: (
    questId: string,
    milestoneId: string,
    options: { reason: string; idempotency_key?: string },
  ) =>
    apiClient.post(ENDPOINTS.QUESTS.MILESTONE_REFUND(questId, milestoneId), {
      reason: options.reason,
      idempotency_key: options.idempotency_key || generateIdempotencyKey(`refund-${milestoneId}`),
    }),

  getMilestoneRefund: (questId: string, milestoneId: string) =>
    apiClient.get(ENDPOINTS.QUESTS.MILESTONE_REFUND(questId, milestoneId)),

  // Public Razorpay IFSC lookup (verified in website ChangePaymentMethodModal.jsx)
  lookupIfsc: async (ifsc: string): Promise<IfscDetails> => {
    const clean = ifsc.trim().toUpperCase();
    const res = await axios.get<IfscDetails>(`https://ifsc.razorpay.com/${clean}`, {
      timeout: 10000,
    });
    return res.data;
  },
};

export default billingApi;

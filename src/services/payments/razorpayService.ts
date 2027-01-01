import RazorpayCheckout, { RazorpayErrorResponse, RazorpaySuccessResponse } from 'react-native-razorpay';
import ENV from '../../config/env';
import { COLORS } from '../../theme/colors';
import { billingApi } from '../api/modules/billingApi';

export interface InitiateMilestonePaymentParams {
  questId: string;
  milestoneId: string;
  idempotencyKey: string;
  paymentMethodId?: string;
  description?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
}

export interface MilestonePaymentResult {
  status: 'confirmed' | 'cancelled' | 'failed';
  message: string;
  orderId?: string;
  paymentId?: string;
  backendConfirmation?: unknown;
}

/**
 * Full server-verified Razorpay escrow payment flow:
 * 1. Create order on backend (`POST /v1/quests/:q/milestones/:m/fund`) with stable idempotency key.
 * 2. Launch native Razorpay SDK checkout using paise amount from backend (`client_charged_minor`).
 * 3. Verify payment signature on backend (`POST .../fund/confirm`) — NEVER trust SDK callback alone.
 */
export async function payMilestoneWithRazorpay(
  params: InitiateMilestonePaymentParams,
): Promise<MilestonePaymentResult> {
  if (!ENV.ENABLE_RAZORPAY_API) {
    throw new Error('Razorpay payments are disabled in this build environment.');
  }

  const order = await billingApi.fundMilestone(params.questId, params.milestoneId, {
    idempotency_key: params.idempotencyKey,
    payment_method_id: params.paymentMethodId,
  });

  const keyId = order.client_key_id || order.key_id || ENV.RAZORPAY_KEY_ID;
  const orderId = order.provider_order_id || order.order_id;
  const amountPaise = Number(order.client_charged_minor ?? order.amount_paise ?? order.amount ?? 0);
  const currency = order.currency || 'INR';

  if (!keyId || !orderId || !Number.isFinite(amountPaise) || amountPaise <= 0) {
    throw new Error('Invalid payment order response received from server.');
  }

  let sdkResult: RazorpaySuccessResponse;
  try {
    sdkResult = await RazorpayCheckout.open({
      key: keyId,
      order_id: orderId,
      amount: String(Math.round(amountPaise)),
      currency,
      name: 'TechGuild',
      description: params.description || 'TechGuild Milestone Escrow Payment',
      prefill: params.prefill,
      theme: { color: COLORS.brandBlue },
    });
  } catch (err) {
    const rzpErr = err as RazorpayErrorResponse;
    const desc = rzpErr?.error?.description || rzpErr?.description || 'Payment cancelled.';
    const code = Number(rzpErr?.code ?? -1);
    if (code === 0 || desc.toLowerCase().includes('cancel')) {
      return { status: 'cancelled', message: 'Payment was cancelled before completion.', orderId };
    }
    return { status: 'failed', message: desc, orderId };
  }

  if (!sdkResult.razorpay_payment_id) {
    return {
      status: 'failed',
      message: 'Payment provider did not return a payment reference.',
      orderId,
    };
  }

  // Mandatory server-side verification
  const confirmed = await billingApi.confirmMilestoneFunding(params.questId, params.milestoneId, {
    razorpay_payment_id: sdkResult.razorpay_payment_id,
    razorpay_order_id: sdkResult.razorpay_order_id || orderId,
    razorpay_signature: sdkResult.razorpay_signature || '',
  });

  return {
    status: 'confirmed',
    message: 'Payment verified and milestone escrow funded.',
    orderId,
    paymentId: sdkResult.razorpay_payment_id,
    backendConfirmation: confirmed,
  };
}

import RazorpayCheckout from 'react-native-razorpay';
import { apiClient, ApiError } from '../src/services/api/apiClient';
import { billingApi } from '../src/services/api/modules/billingApi';
import {
  notificationsApi,
  resetNotificationLatchesForTests,
} from '../src/services/api/modules/notificationsApi';
import { payMilestoneWithRazorpay } from '../src/services/payments/razorpayService';

describe('Notifications Latching & Razorpay Verification Flow', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    resetNotificationLatchesForTests();
  });

  test('latches /v1/notifications on 404 to prevent repeated session errors', async () => {
    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockRejectedValue(new ApiError('Not found', 404));

    const first = await notificationsApi.fetchNotifications({ userType: 'individual', userId: 'u1' });
    expect(first.source).toBe('cache');
    expect(getSpy).toHaveBeenCalledTimes(1);

    const second = await notificationsApi.fetchNotifications({ userType: 'individual', userId: 'u1' });
    expect(second.source).toBe('cache');
    expect(getSpy).toHaveBeenCalledTimes(1);
    expect(notificationsApi.isFeedUnavailable()).toBe(true);
  });

  test('runs server-verified Razorpay checkout flow using paise amount and confirm API', async () => {
    const fundSpy = jest.spyOn(billingApi, 'fundMilestone').mockResolvedValue({
      client_key_id: 'rzp_test_123',
      provider_order_id: 'order_abc',
      client_charged_minor: 500000,
      currency: 'INR',
    });
    const confirmSpy = jest.spyOn(billingApi, 'confirmMilestoneFunding').mockResolvedValue({ ok: true });

    const res = await payMilestoneWithRazorpay({
      questId: 'q1',
      milestoneId: 'm1',
      idempotencyKey: 'idem-stable-key',
      description: 'Milestone 1',
    });

    expect(fundSpy).toHaveBeenCalledWith('q1', 'm1', {
      idempotency_key: 'idem-stable-key',
      payment_method_id: undefined,
    });
    expect(RazorpayCheckout.open).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'rzp_test_123',
        order_id: 'order_abc',
        amount: '500000',
        currency: 'INR',
      }),
    );
    expect(confirmSpy).toHaveBeenCalledWith('q1', 'm1', {
      razorpay_payment_id: 'pay_mock_123',
      razorpay_order_id: 'order_mock_123',
      razorpay_signature: 'sig_mock_123',
    });
    expect(res.status).toBe('confirmed');
  });
});

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Chip,
  DangerButton,
  EmptyState,
  ErrorState,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { verificationApi } from '../../services/api/modules/verificationApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';

interface QueueItem {
  id: string;
  user_email?: string;
  user_name?: string;
  type?: string;
  status?: string;
  ai_score?: number;
  [key: string]: unknown;
}

const QUEUE_TABS = [
  { id: 'queue', label: 'All Pending' },
  { id: 'ai', label: 'AI Auto-Eligible' },
  { id: 'manual', label: 'Manual Review' },
] as const;

/**
 * Admin Verification Queue wired to ALL 7 live OpenAPI 3.1.0 endpoints:
 * - GET /v1/admin/verification/queue
 * - GET /v1/admin/verification/ai-auto-eligible
 * - GET /v1/admin/verification/manual-review
 * - GET /v1/admin/verification/{id}/detail
 * - POST /v1/admin/verification/bulk-approve
 * - POST /v1/admin/verification/{id}/escalate
 * - POST /v1/admin/verification/{id}/review
 */
export const AdminVerificationQueueScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [tab, setTab] = useState<'queue' | 'ai' | 'manual'>('queue');
  const [items, setItems] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<QueueItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [escalateTarget, setEscalateTarget] = useState<QueueItem | null>(null);
  const [escalateReason, setEscalateReason] = useState('');
  const [detailData, setDetailData] = useState<{ title: string; json: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res =
        tab === 'ai'
          ? await verificationApi.getAdminAiAutoEligible({ limit: 50, offset: 0 })
          : tab === 'manual'
          ? await verificationApi.getAdminManualReview({ limit: 50, offset: 0 })
          : await verificationApi.getAdminQueue({ page: 1, limit: 50 });

      const root = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
      const list = Array.isArray(res)
        ? (res as QueueItem[])
        : Array.isArray(root.queue)
        ? (root.queue as QueueItem[])
        : Array.isArray(root.records)
        ? (root.records as QueueItem[])
        : Array.isArray(root.items)
        ? (root.items as QueueItem[])
        : Array.isArray(root.data)
        ? (root.data as QueueItem[])
        : [];
      setItems(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load verification queue.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const handleReview = async (item: QueueItem, action: 'APPROVE' | 'REJECT', reason?: string) => {
    setBusy(true);
    try {
      await verificationApi.reviewAdminVerification(item.id, {
        action,
        ...(action === 'REJECT' && reason ? { rejection_reason: reason } : {}),
      });
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      setRejectTarget(null);
      setRejectReason('');
      dispatch(
        showSnackbar({
          message: action === 'APPROVE' ? 'Verification approved.' : 'Verification rejected.',
          type: 'success',
        }),
      );
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, `${action} failed.`), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleBulkApprove = async () => {
    if (items.length === 0) return;
    setBusy(true);
    try {
      await verificationApi.bulkApproveAdmin(items.map((x) => x.id));
      setItems([]);
      dispatch(showSnackbar({ message: `Approved ${items.length} record(s).`, type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Bulk approve failed.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleEscalate = async () => {
    if (!escalateTarget || !escalateReason.trim()) return;
    setBusy(true);
    try {
      await verificationApi.escalateAdmin(escalateTarget.id, escalateReason.trim());
      setItems((prev) => prev.filter((x) => x.id !== escalateTarget.id));
      setEscalateTarget(null);
      setEscalateReason('');
      dispatch(showSnackbar({ message: 'Escalated to manual review.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Escalate failed.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleOpenDetail = async (item: QueueItem) => {
    try {
      const res = await verificationApi.getAdminDetail(item.id);
      setDetailData({
        title: item.user_name || item.user_email || item.id,
        json: JSON.stringify(res, null, 2),
      });
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not load detail.'), type: 'error' }));
    }
  };

  return (
    <ScreenContainer
      scroll
      style={{ backgroundColor: COLORS.figmaBg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader title="KYC Verification Queue" onBack={() => navigation.goBack()} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
        {QUEUE_TABS.map((t) => (
          <Chip key={t.id} label={t.label} selected={tab === t.id} onPress={() => setTab(t.id)} />
        ))}
      </ScrollView>

      <View style={styles.body}>
        {tab === 'ai' && items.length > 0 ? (
          <PrimaryButton
            title={`Bulk Approve All (${items.length})`}
            size="sm"
            loading={busy}
            onPress={handleBulkApprove}
          />
        ) : null}

        {loading ? (
          <LoadingView text="Loading queue..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => load()} />
        ) : items.length === 0 ? (
          <EmptyState title="Queue is clear" message="No pending verification submissions in this queue." />
        ) : (
          items.map((item) => (
            <AppCard key={item.id} style={{ gap: SPACING.sm }} onPress={() => handleOpenDetail(item)}>
              <View style={styles.row}>
                <Text style={styles.title}>{item.user_name || item.user_email || item.id}</Text>
                <StatusBadge label={item.status || 'pending'} tone={toneForStatus(item.status || 'pending')} />
              </View>
              <Text style={styles.meta}>
                Type: {item.type || 'identity'}
                {item.ai_score != null ? ` · AI Score: ${item.ai_score}` : ''}
              </Text>
              <View style={styles.btnRow}>
                {tab === 'ai' ? (
                  <SecondaryButton
                    title="Escalate"
                    size="sm"
                    fullWidth={false}
                    style={{ flex: 1 }}
                    onPress={() => setEscalateTarget(item)}
                  />
                ) : (
                  <DangerButton
                    title="Reject"
                    size="sm"
                    fullWidth={false}
                    style={{ flex: 1 }}
                    onPress={() => setRejectTarget(item)}
                  />
                )}
                <PrimaryButton
                  title="Approve"
                  size="sm"
                  fullWidth={false}
                  style={{ flex: 1 }}
                  loading={busy}
                  onPress={() => handleReview(item, 'APPROVE')}
                />
              </View>
            </AppCard>
          ))
        )}
      </View>

      <AppModal visible={Boolean(detailData)} title={detailData?.title || 'Verification Detail'} onClose={() => setDetailData(null)}>
        <Text style={styles.monoText}>{detailData?.json}</Text>
      </AppModal>

      <AppModal visible={Boolean(rejectTarget)} title="Reject Verification" onClose={() => setRejectTarget(null)}>
        <AppTextInput label="Rejection Reason" value={rejectReason} onChangeText={setRejectReason} multiline required />
        <DangerButton
          title="Confirm Reject"
          onPress={() => {
            if (rejectTarget) {
              handleReview(rejectTarget, 'REJECT', rejectReason.trim());
            }
          }}
          loading={busy}
        />
      </AppModal>

      <AppModal visible={Boolean(escalateTarget)} title="Escalate to Manual Review" onClose={() => setEscalateTarget(null)}>
        <AppTextInput label="Escalation Reason" value={escalateReason} onChangeText={setEscalateReason} multiline required />
        <PrimaryButton title="Escalate Record" onPress={handleEscalate} loading={busy} />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  tabRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.xsMd },
  body: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl, gap: SPACING.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm },
  title: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  monoText: { fontSize: 11, color: COLORS.textBody },
  btnRow: { flexDirection: 'row', gap: SPACING.sm },
});

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  DangerButton,
  EmptyState,
  ErrorState,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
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
}

export const AdminVerificationQueueScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [items, setItems] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<QueueItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await verificationApi.getAdminQueue();
      const root = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
      const list = Array.isArray(res)
        ? (res as QueueItem[])
        : Array.isArray(root.queue)
        ? (root.queue as QueueItem[])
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
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async (item: QueueItem) => {
    setBusy(true);
    try {
      await verificationApi.approveAdminVerification(item.id);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      dispatch(showSnackbar({ message: 'Verification approved.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Approve failed.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) {
      return;
    }
    setBusy(true);
    try {
      await verificationApi.rejectAdminVerification(rejectTarget.id, rejectReason.trim());
      setItems((prev) => prev.filter((x) => x.id !== rejectTarget.id));
      setRejectTarget(null);
      setRejectReason('');
      dispatch(showSnackbar({ message: 'Verification rejected.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Reject failed.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader title="KYC Verification Queue" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        {loading ? (
          <LoadingView text="Loading queue..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => load()} />
        ) : items.length === 0 ? (
          <EmptyState title="Queue is clear" message="No pending verification submissions right now." />
        ) : (
          items.map((item) => (
            <AppCard key={item.id} style={{ gap: SPACING.sm }}>
              <View style={styles.row}>
                <Text style={styles.title}>{item.user_name || item.user_email || item.id}</Text>
                <StatusBadge label={item.status || 'pending'} tone={toneForStatus(item.status || 'pending')} />
              </View>
              <Text style={styles.meta}>Type: {item.type || 'identity'}</Text>
              <View style={styles.btnRow}>
                <DangerButton
                  title="Reject"
                  size="sm"
                  fullWidth={false}
                  style={{ flex: 1 }}
                  onPress={() => setRejectTarget(item)}
                />
                <PrimaryButton
                  title="Approve"
                  size="sm"
                  fullWidth={false}
                  style={{ flex: 1 }}
                  loading={busy}
                  onPress={() => handleApprove(item)}
                />
              </View>
            </AppCard>
          ))
        )}
      </View>

      <AppModal visible={Boolean(rejectTarget)} title="Reject Verification" onClose={() => setRejectTarget(null)}>
        <AppTextInput label="Rejection Reason" value={rejectReason} onChangeText={setRejectReason} multiline />
        <DangerButton title="Confirm Reject" onPress={handleReject} loading={busy} />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm },
  title: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  btnRow: { flexDirection: 'row', gap: SPACING.sm },
});

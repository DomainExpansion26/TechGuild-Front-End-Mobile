import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Briefcase, Clock, Layers, Calendar } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Chip,
  DangerButton,
  EmptyState,
  ErrorState,
  LoadingView,
  MetricCard,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { taskManagementApi } from '../../services/api/modules/taskManagementApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';

export const ClientTasksScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [quests, setQuests] = useState<Quest[]>([]);
  const [metrics, setMetrics] = useState({ quests: 0, milestones: 0, tasks: 0, pending: 0, deadlines: 0 });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Approve modal requires { feedback, rating } per live OpenAPI 3.1.0
  const [approveTarget, setApproveTarget] = useState<Quest | null>(null);
  const [approveFeedback, setApproveFeedback] = useState('');
  const [approveRating, setApproveRating] = useState(5);

  // Cancel approval modal requires { reason } per live OpenAPI 3.1.0
  const [cancelTarget, setCancelTarget] = useState<Quest | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const [qRes, mRes] = await Promise.allSettled([
        taskManagementApi.getClientActiveQuests(),
        taskManagementApi.getClientTaskManagementMetrics(),
      ]);
      if (qRes.status === 'fulfilled') {
        const val = qRes.value;
        const root = (val && typeof val === 'object' ? val : {}) as Record<string, unknown>;
        const list = Array.isArray(val)
          ? (val as Quest[])
          : Array.isArray(root.quests)
          ? (root.quests as Quest[])
          : Array.isArray(root.data)
          ? (root.data as Quest[])
          : [];
        setQuests(list);
      } else {
        setError(getErrorMessage(qRes.reason, 'Unable to load active quests.'));
      }
      if (mRes.status === 'fulfilled' && mRes.value && typeof mRes.value === 'object') {
        const m = mRes.value as Record<string, unknown>;
        setMetrics({
          quests: Number(m.active_quests ?? m.ACTIVE_QUEST ?? 0),
          milestones: Number(m.milestones ?? m.MILESTONES ?? 0),
          tasks: Number(m.tasks ?? m.TASKS ?? 0),
          pending: Number(m.pending_reviews ?? m.PENDING_REVIEWS ?? 0),
          deadlines: Number(m.upcoming_deadlines ?? m.UPCOMING_DEADLINES ?? 0),
        });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirmApprove = async () => {
    if (!approveTarget) return;
    if (approveFeedback.trim().length < 3) {
      dispatch(showSnackbar({ message: 'Please enter short feedback to complete the quest.', type: 'warning' }));
      return;
    }
    setBusyId(approveTarget.id);
    try {
      await taskManagementApi.approveClientQuest(approveTarget.id, {
        feedback: approveFeedback.trim(),
        rating: approveRating,
      });
      setApproveTarget(null);
      setApproveFeedback('');
      setApproveRating(5);
      dispatch(showSnackbar({ message: 'Quest approved & completed!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Approval failed.'), type: 'error' }));
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    if (cancelReason.trim().length < 3) {
      dispatch(showSnackbar({ message: 'Please enter a reason to reopen this quest.', type: 'warning' }));
      return;
    }
    setBusyId(cancelTarget.id);
    try {
      await taskManagementApi.cancelClientQuestApproval(cancelTarget.id, {
        reason: cancelReason.trim(),
      });
      setCancelTarget(null);
      setCancelReason('');
      dispatch(showSnackbar({ message: 'Quest approval cancelled.', type: 'info' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Action failed.'), type: 'error' }));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <ScreenContainer
      scroll
      style={{ backgroundColor: COLORS.figmaBg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title="Task Management"
        subtitle="Track milestones & approvals"
        onMenu={() => navigation.getParent?.()?.openDrawer?.()}
      />
      {loading ? (
        <LoadingView text="Loading task metrics..." />
      ) : error ? (
        <View style={{ padding: SPACING.lg }}>
          <ErrorState message={error} onRetry={() => load()} />
        </View>
      ) : (
        <View style={styles.body}>
          <View style={styles.gridRow}>
            <MetricCard label="Active Quests" value={metrics.quests || quests.length} icon={<Briefcase size={16} color={COLORS.brandBlue} />} />
            <MetricCard label="Milestones" value={metrics.milestones} icon={<Layers size={16} color={COLORS.info} />} accentColor={COLORS.info} />
          </View>
          <View style={styles.gridRow}>
            <MetricCard label="Tasks" value={metrics.tasks} icon={<Calendar size={16} color={COLORS.purpleAccent} />} accentColor={COLORS.purpleAccent} />
            <MetricCard label="Pending Reviews" value={metrics.pending} icon={<Clock size={16} color={COLORS.warning} />} accentColor={COLORS.warning} />
          </View>
          <View style={styles.gridRow}>
            <MetricCard label="Upcoming Deadlines" value={metrics.deadlines} icon={<Calendar size={16} color={COLORS.error} />} accentColor={COLORS.error} />
          </View>

          {quests.length === 0 ? (
            <EmptyState
              title="No active quests"
              message="Accept a proposal to start managing milestones and approving deliverables."
              actionLabel="Create Quest"
              onAction={() => navigation.navigate('CreateQuestWizard')}
            />
          ) : (
            quests.map((q) => (
              <AppCard
                key={q.id}
                onPress={() =>
                  navigation.navigate('ClientQuestDashboard', {
                    questId: q.id,
                    questTitle: q.title,
                  })
                }
              >
                <View style={styles.topRow}>
                  <Text style={styles.title} numberOfLines={2}>
                    {q.title}
                  </Text>
                  <StatusBadge label={q.status || 'active'} tone={toneForStatus(q.status)} />
                </View>
                <Text style={styles.meta}>
                  Assignee: {q.freelancer_name || 'Assigned Freelancer'}
                </Text>
                <View style={styles.questActions}>
                  {(q.status || '').toLowerCase() === 'approved' ? (
                    <DangerButton
                      title="Cancel Approval"
                      size="sm"
                      fullWidth={false}
                      loading={busyId === q.id}
                      onPress={() => setCancelTarget(q)}
                    />
                  ) : (
                    <PrimaryButton
                      title="Approve Quest"
                      size="sm"
                      fullWidth={false}
                      loading={busyId === q.id}
                      onPress={() => setApproveTarget(q)}
                    />
                  )}
                </View>
              </AppCard>
            ))
          )}
        </View>
      )}

      <AppModal
        visible={Boolean(approveTarget)}
        title="Approve & Complete Quest"
        onClose={() => setApproveTarget(null)}
      >
        <Text style={styles.label}>Rating (1–5)</Text>
        <View style={styles.chipRow}>
          {[1, 2, 3, 4, 5].map((r) => (
            <Chip
              key={r}
              label={`${r} ★`}
              selected={approveRating === r}
              onPress={() => setApproveRating(r)}
            />
          ))}
        </View>
        <AppTextInput
          label="Completion Feedback"
          placeholder="Share how the delivery went..."
          value={approveFeedback}
          onChangeText={setApproveFeedback}
          multiline
          required
        />
        <PrimaryButton
          title="Submit Final Sign-Off"
          onPress={handleConfirmApprove}
          loading={busyId !== null}
        />
      </AppModal>

      <AppModal
        visible={Boolean(cancelTarget)}
        title="Cancel Quest Approval"
        onClose={() => setCancelTarget(null)}
      >
        <AppTextInput
          label="Reason to Reopen"
          placeholder="Explain why approval is being cancelled..."
          value={cancelReason}
          onChangeText={setCancelReason}
          multiline
          required
        />
        <DangerButton
          title="Confirm Cancel Approval"
          onPress={handleConfirmCancel}
          loading={busyId !== null}
        />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  gridRow: { flexDirection: 'row', gap: SPACING.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  title: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 4 },
  label: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading, marginBottom: SPACING.xs },
  chipRow: { flexDirection: 'row', gap: SPACING.xsMd, marginBottom: SPACING.md },
  questActions: { marginTop: SPACING.sm, flexDirection: 'row', gap: SPACING.sm },
});

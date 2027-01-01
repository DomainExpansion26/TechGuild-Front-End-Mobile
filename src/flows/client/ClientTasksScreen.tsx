import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Briefcase, Clock, Layers, Calendar } from 'lucide-react-native';
import {
  AppCard,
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

  const handleQuestApproval = async (q: Quest, cancel: boolean) => {
    setBusyId(q.id);
    try {
      if (cancel) {
        await taskManagementApi.cancelClientQuestApproval(q.id, {});
        dispatch(showSnackbar({ message: 'Quest approval cancelled.', type: 'info' }));
      } else {
        await taskManagementApi.approveClientQuest(q.id, {});
        dispatch(showSnackbar({ message: 'Quest approved!', type: 'success' }));
      }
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
                      onPress={() => handleQuestApproval(q, true)}
                    />
                  ) : (
                    <PrimaryButton
                      title="Approve Quest"
                      size="sm"
                      fullWidth={false}
                      loading={busyId === q.id}
                      onPress={() => handleQuestApproval(q, false)}
                    />
                  )}
                </View>
              </AppCard>
            ))
          )}
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  gridRow: { flexDirection: 'row', gap: SPACING.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  title: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 4 },
  questActions: { marginTop: SPACING.sm, flexDirection: 'row', gap: SPACING.sm },
});

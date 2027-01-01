import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Plus, Trash2 } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Chip,
  ConfirmModal,
  DangerButton,
  EmptyState,
  IconButton,
  LoadingView,
  MetricCard,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { taskManagementApi } from '../../services/api/modules/taskManagementApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { Milestone, MilestoneTask } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatDate, formatINR, getErrorMessage, toIsoDateString } from '../../utils';

export const ClientQuestDashboardScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const { questId, questTitle } = route.params;
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [activities, setActivities] = useState<Array<{ title?: string; message?: string; created_at?: string }>>([]);
  const [overview, setOverview] = useState<{ progress: number; totalMilestones: number; completedMilestones: number }>({
    progress: 0,
    totalMilestones: 0,
    completedMilestones: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [revTarget, setRevTarget] = useState<Milestone | null>(null);
  const [revNote, setRevNote] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Milestone | null>(null);

  const [createMsOpen, setCreateMsOpen] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msAmount, setMsAmount] = useState('');
  const [msDueDate, setMsDueDate] = useState(toIsoDateString(new Date(Date.now() + 7 * 86400000)));

  const [tasksModalMs, setTasksModalMs] = useState<Milestone | null>(null);
  const [tasks, setTasks] = useState<MilestoneTask[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const [msRes, dashRes, actRes] = await Promise.allSettled([
        taskManagementApi.getClientQuestMilestones(questId),
        taskManagementApi.getClientQuestDashboard(questId),
        taskManagementApi.getClientQuestActivities(questId, { days: 7, limit: 10 }),
      ]);

      if (msRes.status === 'fulfilled') {
        const res = msRes.value;
        const root = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
        const list = Array.isArray(res)
          ? (res as Milestone[])
          : Array.isArray(root.milestones)
          ? (root.milestones as Milestone[])
          : Array.isArray(root.data)
          ? (root.data as Milestone[])
          : [];
        setMilestones(list);
      } else {
        dispatch(showSnackbar({ message: getErrorMessage(msRes.reason, 'Could not load milestones.'), type: 'error' }));
      }

      if (dashRes.status === 'fulfilled' && dashRes.value && typeof dashRes.value === 'object') {
        const d = dashRes.value as Record<string, unknown>;
        const data = (d.data && typeof d.data === 'object' ? d.data : d) as Record<string, unknown>;
        const questObj = (data.quest && typeof data.quest === 'object' ? data.quest : data) as Record<string, unknown>;
        const mo = (data.milestones_overview && typeof data.milestones_overview === 'object'
          ? data.milestones_overview
          : {}) as Record<string, unknown>;
        setOverview({
          progress: Number(questObj.progress ?? questObj.completion_percentage ?? 0),
          totalMilestones: Number(mo.total ?? 0),
          completedMilestones: Number(mo.completed ?? mo.approved ?? 0),
        });
      }

      if (actRes.status === 'fulfilled') {
        const raw = actRes.value;
        const root = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
        const list = Array.isArray(raw)
          ? raw
          : Array.isArray(root.activities)
          ? root.activities
          : Array.isArray(root.events)
          ? root.events
          : Array.isArray(root.data)
          ? root.data
          : [];
        setActivities(list as Array<{ title?: string; message?: string; created_at?: string }>);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [questId, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const handleApproveRoadmap = async () => {
    setBusy(true);
    try {
      await taskManagementApi.approveQuestRoadmap(questId, {});
      dispatch(showSnackbar({ message: 'Roadmap approved!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not approve roadmap.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleCreateMilestone = async () => {
    const amt = Number(msAmount);
    if (!msTitle.trim() || !Number.isFinite(amt) || amt <= 0) {
      dispatch(showSnackbar({ message: 'Enter a valid title and amount.', type: 'warning' }));
      return;
    }
    setBusy(true);
    try {
      await taskManagementApi.addClientQuestMilestone(questId, {
        title: msTitle.trim(),
        description: msDesc.trim(),
        amount: amt,
        start_date: toIsoDateString(new Date()),
        due_date: msDueDate.trim() || toIsoDateString(new Date(Date.now() + 7 * 86400000)),
      });
      setCreateMsOpen(false);
      setMsTitle('');
      setMsDesc('');
      setMsAmount('');
      dispatch(showSnackbar({ message: 'Milestone added!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not add milestone.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMilestone = async () => {
    if (!deleteTarget) {
      return;
    }
    setBusy(true);
    try {
      await taskManagementApi.deleteClientMilestone(deleteTarget.id);
      setMilestones((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      dispatch(showSnackbar({ message: 'Milestone deleted.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not delete milestone.'), type: 'error' }));
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  };

  const handleApprove = async (m: Milestone) => {
    setBusy(true);
    try {
      await taskManagementApi.approveQuestMilestone(questId, m.id, { feedback: 'Approved' });
      dispatch(showSnackbar({ message: 'Milestone approved!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Approval failed.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleCancelApproval = async (m: Milestone) => {
    setBusy(true);
    try {
      await taskManagementApi.cancelQuestMilestoneApproval(questId, m.id, {});
      dispatch(showSnackbar({ message: 'Approval cancelled.', type: 'info' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not cancel approval.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleRequestRevision = async () => {
    if (!revTarget || revNote.trim().length < 5) {
      dispatch(showSnackbar({ message: 'Enter revision feedback (min 5 chars).', type: 'warning' }));
      return;
    }
    setBusy(true);
    try {
      await taskManagementApi.requestQuestMilestoneRevision(questId, revTarget.id, {
        note: revNote.trim(),
      });
      setRevTarget(null);
      setRevNote('');
      dispatch(showSnackbar({ message: 'Revision requested.', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not request revision.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const openTasks = async (m: Milestone) => {
    setTasksModalMs(m);
    try {
      const res = await taskManagementApi.getClientMilestoneTasks(m.id);
      const list = Array.isArray(res)
        ? (res as MilestoneTask[])
        : ((res as { tasks?: MilestoneTask[]; data?: MilestoneTask[] })?.tasks ||
            (res as { data?: MilestoneTask[] })?.data ||
            []);
      setTasks(list);
    } catch {
      setTasks(m.tasks || []);
    }
  };

  const handleCreateTask = async () => {
    if (!tasksModalMs || !newTaskTitle.trim()) {
      return;
    }
    setBusy(true);
    try {
      const res = await taskManagementApi.createClientMilestoneTask(tasksModalMs.id, {
        title: newTaskTitle.trim(),
        start_date: toIsoDateString(new Date()),
        end_date: tasksModalMs.due_date || toIsoDateString(new Date(Date.now() + 7 * 86400000)),
      });
      const created = ((res as { task?: MilestoneTask; data?: MilestoneTask })?.task ||
        (res as { data?: MilestoneTask })?.data ||
        res) as MilestoneTask;
      setTasks((prev) => [...prev, created?.id ? created : { id: String(Date.now()), title: newTaskTitle.trim(), status: 'pending' }]);
      setNewTaskTitle('');
      dispatch(showSnackbar({ message: 'Task added!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not add task.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const cycleTaskStatus = async (task: MilestoneTask) => {
    const next =
      task.status === 'completed'
        ? 'pending'
        : task.status === 'in_progress'
        ? 'completed'
        : 'in_progress';
    try {
      await taskManagementApi.updateClientTaskStatus(task.id, { status: next });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: next } : t)));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not update task.'), type: 'error' }));
    }
  };

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title="Quest Milestones"
        subtitle={questTitle}
        onBack={() => navigation.goBack()}
        right={
          <IconButton
            icon={<Plus size={22} color={COLORS.brandBlue} />}
            onPress={() => setCreateMsOpen(true)}
            accessibilityLabel="Add milestone"
          />
        }
      />
      <View style={styles.body}>
        {loading ? (
          <LoadingView text="Loading milestones..." />
        ) : (
          <>
            <View style={styles.gridRow}>
              <MetricCard label="Progress" value={`${Math.round(overview.progress)}%`} />
              <MetricCard
                label="Completed"
                value={`${overview.completedMilestones}/${overview.totalMilestones || milestones.length}`}
              />
            </View>

            {milestones.length > 0 ? (
              <SecondaryButton
                title="Approve Full Roadmap"
                size="sm"
                loading={busy}
                onPress={handleApproveRoadmap}
              />
            ) : null}

            {milestones.length === 0 ? (
              <EmptyState
                title="No milestones yet"
                message="Create a milestone or wait for the freelancer to submit a roadmap."
                actionLabel="Add Milestone"
                onAction={() => setCreateMsOpen(true)}
              />
            ) : (
              milestones.map((m) => {
                const st = (m.status || 'pending').toLowerCase();
                const isApproved = st === 'approved' || st === 'completed' || st === 'agreed';
                return (
                  <AppCard key={m.id} style={{ gap: SPACING.sm }}>
                    <View style={styles.topRow}>
                      <Text style={styles.title}>{m.title}</Text>
                      <StatusBadge label={st} tone={toneForStatus(st)} />
                      <IconButton
                        icon={<Trash2 size={15} color={COLORS.error} />}
                        onPress={() => setDeleteTarget(m)}
                        accessibilityLabel="Delete milestone"
                      />
                    </View>
                    <Text style={styles.amount}>
                      {formatINR(m.amount ?? (m.amount_minor ? m.amount_minor / 100 : 0))}
                    </Text>
                    <View style={styles.btnRow}>
                      <SecondaryButton
                        title="Tasks"
                        size="sm"
                        fullWidth={false}
                        style={{ flex: 1 }}
                        onPress={() => openTasks(m)}
                      />
                      {isApproved ? (
                        <DangerButton
                          title="Cancel Approval"
                          size="sm"
                          fullWidth={false}
                          style={{ flex: 1 }}
                          loading={busy}
                          onPress={() => handleCancelApproval(m)}
                        />
                      ) : (
                        <>
                          <SecondaryButton
                            title="Revision"
                            size="sm"
                            fullWidth={false}
                            style={{ flex: 1 }}
                            onPress={() => setRevTarget(m)}
                          />
                          <PrimaryButton
                            title="Approve"
                            size="sm"
                            fullWidth={false}
                            style={{ flex: 1 }}
                            loading={busy}
                            onPress={() => handleApprove(m)}
                          />
                        </>
                      )}
                    </View>
                  </AppCard>
                );
              })
            )}

            {activities.length > 0 ? (
              <>
                <SectionHeader title="Recent Activities" />
                <AppCard style={{ gap: SPACING.xsMd }}>
                  {activities.map((a, idx) => (
                    <Text key={idx} style={styles.muted}>
                      • {a.title || a.message || 'Activity'} ({formatDate(a.created_at)})
                    </Text>
                  ))}
                </AppCard>
              </>
            ) : null}
          </>
        )}
      </View>

      <AppModal visible={createMsOpen} title="Add Milestone" onClose={() => setCreateMsOpen(false)}>
        <AppTextInput label="Title" value={msTitle} onChangeText={setMsTitle} required />
        <AppTextInput label="Description" value={msDesc} onChangeText={setMsDesc} multiline />
        <AppTextInput label="Amount (INR)" value={msAmount} onChangeText={setMsAmount} keyboardType="numeric" required />
        <AppTextInput label="Due Date (YYYY-MM-DD)" value={msDueDate} onChangeText={setMsDueDate} />
        <PrimaryButton title="Create Milestone" onPress={handleCreateMilestone} loading={busy} />
      </AppModal>

      <AppModal
        visible={Boolean(revTarget)}
        title="Request Revision"
        onClose={() => setRevTarget(null)}
      >
        <AppTextInput
          label="Feedback / Changes Needed"
          placeholder="Explain clearly what should be updated..."
          value={revNote}
          onChangeText={setRevNote}
          multiline
          required
        />
        <PrimaryButton title="Send Revision Request" onPress={handleRequestRevision} loading={busy} />
      </AppModal>

      <AppModal
        visible={Boolean(tasksModalMs)}
        title={`Tasks — ${tasksModalMs?.title || ''}`}
        onClose={() => setTasksModalMs(null)}
      >
        {tasks.length === 0 ? (
          <Text style={styles.muted}>No tasks recorded for this milestone.</Text>
        ) : (
          tasks.map((t) => (
            <View key={t.id} style={styles.taskRow}>
              <Text style={styles.taskTitle}>{t.title}</Text>
              <Chip
                label={(t.status || 'pending').replace(/_/g, ' ')}
                selected={t.status === 'completed'}
                onPress={() => cycleTaskStatus(t)}
              />
            </View>
          ))
        )}
        <View style={styles.addTaskRow}>
          <AppTextInput
            placeholder="New task title..."
            value={newTaskTitle}
            onChangeText={setNewTaskTitle}
            containerStyle={{ flex: 1, marginBottom: 0 }}
          />
          <PrimaryButton title="Add" onPress={handleCreateTask} loading={busy} fullWidth={false} size="sm" />
        </View>
      </AppModal>

      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title="Delete Milestone"
        message={`Delete "${deleteTarget?.title || 'this milestone'}"?`}
        confirmLabel="Delete"
        destructive
        loading={busy}
        onConfirm={handleDeleteMilestone}
        onCancel={() => setDeleteTarget(null)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  gridRow: { flexDirection: 'row', gap: SPACING.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm },
  title: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  amount: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  btnRow: { flexDirection: 'row', gap: SPACING.sm },
  muted: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  taskRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.sm, gap: SPACING.sm },
  taskTitle: { flex: 1, fontSize: FONT_SIZE.sm, color: COLORS.textPrimary },
  addTaskRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.md },
});

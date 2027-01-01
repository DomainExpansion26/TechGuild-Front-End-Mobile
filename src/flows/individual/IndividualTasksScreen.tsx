import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Plus, Layers, CheckCircle2, Clock } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  EmptyState,
  ErrorState,
  LoadingView,
  MetricCard,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { taskManagementApi } from '../../services/api/modules/taskManagementApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { Milestone, Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatINR, getErrorMessage, toIsoDateString } from '../../utils';

export const IndividualTasksScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [quests, setQuests] = useState<Quest[]>([]);
  const [milestonesByQuest, setMilestonesByQuest] = useState<Record<string, Milestone[]>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [createForQuest, setCreateForQuest] = useState<Quest | null>(null);
  const [msTitle, setMsTitle] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msAmount, setMsAmount] = useState('');
  const [msStartDate, setMsStartDate] = useState(toIsoDateString(new Date()));
  const [msDueDate, setMsDueDate] = useState(toIsoDateString(new Date(Date.now() + 7 * 86400000)));
  const [firstTaskTitle, setFirstTaskTitle] = useState('');
  const [msError, setMsError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [roadmapBusyId, setRoadmapBusyId] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await taskManagementApi.getMyWork();
      const root = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
      const list = Array.isArray(res)
        ? (res as Quest[])
        : Array.isArray(root.quests)
        ? (root.quests as Quest[])
        : Array.isArray(root.data)
        ? (root.data as Quest[])
        : [];
      setQuests(list);

      const entries = await Promise.allSettled(
        list.map(async (q) => {
          const qId = q.quest_id || q.id;
          const msRes = await taskManagementApi.getQuestMilestones(qId);
          const msRoot = (msRes && typeof msRes === 'object' ? msRes : {}) as Record<string, unknown>;
          const msList = Array.isArray(msRes)
            ? (msRes as Milestone[])
            : Array.isArray(msRoot.milestones)
            ? (msRoot.milestones as Milestone[])
            : Array.isArray(msRoot.data)
            ? (msRoot.data as Milestone[])
            : [];
          return [qId, msList] as const;
        }),
      );
      const map: Record<string, Milestone[]> = {};
      entries.forEach((e) => {
        if (e.status === 'fulfilled') {
          map[e.value[0]] = e.value[1];
        }
      });
      setMilestonesByQuest(map);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load active quests.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const allMilestones = Object.values(milestonesByQuest).flat();
  const pendingReviews = allMilestones.filter((m) =>
    ['submitted', 'in_review', 'pending_review', 'under_review', 'pending_approval'].includes(
      (m.status || '').toLowerCase(),
    ),
  ).length;
  const approvedTotal = allMilestones
    .filter((m) => ['approved', 'completed'].includes((m.status || '').toLowerCase()))
    .reduce((sum, m) => sum + Number(m.amount ?? (m.amount_minor ? m.amount_minor / 100 : 0)), 0);

  const handleCreateMilestone = async () => {
    if (!createForQuest) {
      return;
    }
    setMsError(null);
    const amountNum = Number(msAmount);
    if (!msTitle.trim()) {
      setMsError('Milestone title is required.');
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum < 0.01) {
      setMsError('Enter a valid amount (>= 0.01).');
      return;
    }
    if (!firstTaskTitle.trim()) {
      setMsError('At least one task is required.');
      return;
    }

    const qId = createForQuest.contract_id || createForQuest.quest_id || createForQuest.id;
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    const startDate = msStartDate.trim() || toIsoDateString(new Date());
    const dueDate = msDueDate.trim() || toIsoDateString(new Date(Date.now() + 7 * 86400000));
    if (!dateRegex.test(startDate) || !dateRegex.test(dueDate)) {
      setMsError('Use YYYY-MM-DD format for start and due dates.');
      return;
    }
    if (dueDate < startDate) {
      setMsError('Due date must be on or after the start date.');
      return;
    }

    setCreating(true);
    try {
      await taskManagementApi.createQuestMilestone(qId, {
        title: msTitle.trim(),
        description: msDesc.trim().slice(0, 36),
        amount: amountNum,
        start_date: startDate,
        due_date: dueDate,
        tasks: [{ title: firstTaskTitle.trim(), start_date: startDate, end_date: dueDate }],
      });
      setCreateForQuest(null);
      setMsTitle('');
      setMsDesc('');
      setMsAmount('');
      setFirstTaskTitle('');
      dispatch(showSnackbar({ message: 'Milestone created!', type: 'success' }));
      load(true);
    } catch (err) {
      setMsError(getErrorMessage(err, 'Could not create milestone.'));
    } finally {
      setCreating(false);
    }
  };

  const handleSubmitRoadmap = async (qId: string) => {
    setRoadmapBusyId(qId);
    try {
      await taskManagementApi.submitQuestRoadmap(qId, {});
      dispatch(showSnackbar({ message: 'Milestone roadmap submitted for client approval!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not submit roadmap.'), type: 'error' }));
    } finally {
      setRoadmapBusyId(null);
    }
  };

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title="Task Management"
        subtitle="Active quests & milestones"
        onMenu={() => navigation.getParent?.()?.openDrawer?.()}
      />

      {loading ? (
        <LoadingView text="Loading active quests..." />
      ) : error ? (
        <View style={styles.pad}>
          <ErrorState message={error} onRetry={() => load()} />
        </View>
      ) : (
        <View style={styles.body}>
          <View style={styles.gridRow}>
            <MetricCard
              label="Active Quests"
              value={quests.length}
              icon={<Layers size={16} color={COLORS.brandBlue} />}
            />
            <MetricCard
              label="Pending Review"
              value={pendingReviews}
              icon={<Clock size={16} color={COLORS.warning} />}
              accentColor={COLORS.warning}
            />
          </View>
          <View style={styles.gridRow}>
            <MetricCard
              label="Milestones"
              value={allMilestones.length}
              icon={<CheckCircle2 size={16} color={COLORS.info} />}
              accentColor={COLORS.info}
            />
            <MetricCard
              label="Approved"
              value={formatINR(approvedTotal)}
              icon={<CheckCircle2 size={16} color={COLORS.success} />}
              accentColor={COLORS.success}
            />
          </View>

          {quests.length === 0 ? (
            <EmptyState
              title="No active quests yet"
              message="When a client accepts your proposal, your quest milestones and deliverables appear here."
              actionLabel="Browse Quests"
              onAction={() => navigation.navigate('QuestBoardTab')}
            />
          ) : (
            quests.map((q) => {
              const qId = q.quest_id || q.id;
              const msList = milestonesByQuest[qId] || [];
              return (
                <AppCard key={qId} style={styles.questCard}>
                  <View style={styles.questHeader}>
                    <Text style={styles.questTitle} numberOfLines={2}>
                      {q.title}
                    </Text>
                    <StatusBadge label={q.status || 'active'} tone={toneForStatus(q.status)} />
                  </View>

                  {msList.length === 0 ? (
                    <Text style={styles.emptyMs}>No milestones created yet.</Text>
                  ) : (
                    msList.map((m) => (
                      <AppCard
                        key={m.id}
                        style={styles.msCard}
                        onPress={() =>
                          navigation.navigate('MilestoneDetail', {
                            questId: qId,
                            milestone: m,
                            questTitle: q.title,
                          })
                        }
                      >
                        <View style={styles.msRow}>
                          <Text style={styles.msTitle} numberOfLines={1}>
                            {m.title}
                          </Text>
                          <StatusBadge label={m.status || 'draft'} tone={toneForStatus(m.status)} />
                        </View>
                        <Text style={styles.msAmt}>
                          {formatINR(m.amount ?? (m.amount_minor ? m.amount_minor / 100 : 0))}
                        </Text>
                      </AppCard>
                    ))
                  )}

                  <View style={styles.questActions}>
                    <SecondaryButton
                      title="Add Milestone"
                      icon={<Plus size={16} color={COLORS.brandBlue} />}
                      size="sm"
                      fullWidth={false}
                      style={{ flex: 1 }}
                      onPress={() => setCreateForQuest(q)}
                    />
                    {msList.length > 0 ? (
                      <PrimaryButton
                        title="Submit Roadmap"
                        size="sm"
                        fullWidth={false}
                        style={{ flex: 1 }}
                        loading={roadmapBusyId === qId}
                        onPress={() => handleSubmitRoadmap(qId)}
                      />
                    ) : null}
                  </View>
                </AppCard>
              );
            })
          )}
        </View>
      )}

      <AppModal
        visible={Boolean(createForQuest)}
        title="Create Milestone"
        onClose={() => setCreateForQuest(null)}
      >
        {msError ? <NoticeBanner tone="error" message={msError} /> : null}
        <AppTextInput
          label="Milestone Title"
          placeholder="e.g. UI Wireframes & Architecture"
          value={msTitle}
          onChangeText={setMsTitle}
          required
        />
        <AppTextInput
          label="Short Description (max 36 chars)"
          placeholder="Brief summary"
          value={msDesc}
          onChangeText={setMsDesc}
          maxLength={36}
        />
        <AppTextInput
          label="Amount (INR)"
          placeholder="e.g. 15000"
          value={msAmount}
          onChangeText={setMsAmount}
          keyboardType="numeric"
          required
        />
        <AppTextInput
          label="Start Date (YYYY-MM-DD)"
          placeholder="2026-12-31"
          value={msStartDate}
          onChangeText={setMsStartDate}
          required
        />
        <AppTextInput
          label="Due Date (YYYY-MM-DD)"
          placeholder="2027-01-07"
          value={msDueDate}
          onChangeText={setMsDueDate}
          required
        />
        <AppTextInput
          label="Initial Task Title"
          placeholder="e.g. Deliver Figma screens"
          value={firstTaskTitle}
          onChangeText={setFirstTaskTitle}
          required
        />
        <PrimaryButton title="Create Milestone" onPress={handleCreateMilestone} loading={creating} />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  pad: { padding: SPACING.lg },
  body: { padding: SPACING.lg, gap: SPACING.md },
  gridRow: { flexDirection: 'row', gap: SPACING.md },
  questCard: { gap: SPACING.sm },
  questActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  questHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  questTitle: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  emptyMs: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, paddingVertical: SPACING.xs },
  msCard: { backgroundColor: COLORS.slate50, padding: SPACING.md, elevation: 0, shadowOpacity: 0 },
  msRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm },
  msTitle: { flex: 1, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  msAmt: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue, marginTop: 4 },
});

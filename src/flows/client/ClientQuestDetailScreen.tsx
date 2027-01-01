import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  DangerButton,
  ErrorState,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { questsApi, taskManagementApi } from '../../services/api/modules';
import { showSnackbar, useAppDispatch } from '../../store';
import { Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { extractQuestBudget, formatDate, getErrorMessage } from '../../utils';

export const ClientQuestDetailScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const questId: string = route.params.questId;
  const [quest, setQuest] = useState<Quest | null>(null);
  const [activities, setActivities] = useState<Array<{ title?: string; message?: string; created_at?: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [qRes, aRes] = await Promise.allSettled([
          questsApi.getQuestById(questId),
          taskManagementApi.getClientQuestActivities(questId, { limit: 10 }),
        ]);
        if (qRes.status === 'fulfilled') {
          const val = qRes.value;
          const unwrapped =
            (val as { quest?: Quest; data?: Quest })?.quest ||
            (val as { data?: Quest })?.data ||
            (val as Quest);
          setQuest(unwrapped);
        } else {
          setError(getErrorMessage(qRes.reason, 'Could not load quest.'));
        }
        if (aRes.status === 'fulfilled') {
          const list = Array.isArray(aRes.value)
            ? aRes.value
            : Array.isArray((aRes.value as { activities?: unknown[] })?.activities)
            ? (aRes.value as { activities: unknown[] }).activities
            : [];
          setActivities(list as Array<{ title?: string; message?: string; created_at?: string }>);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [questId]);

  const handlePublishDraft = async () => {
    setBusy(true);
    try {
      await questsApi.publishQuest(questId);
      setQuest((q) => (q ? { ...q, status: 'published' } : q));
      dispatch(showSnackbar({ message: 'Quest published!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not publish quest.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleCancelQuest = async () => {
    setBusy(true);
    try {
      await questsApi.rejectQuest(questId, { reason: cancelReason.trim() });
      setCancelOpen(false);
      dispatch(showSnackbar({ message: 'Quest cancelled.', type: 'success' }));
      navigation.goBack();
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not cancel quest.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Quest Details" onBack={() => navigation.goBack()} />
      {loading ? (
        <LoadingView text="Loading quest..." />
      ) : error || !quest ? (
        <View style={{ padding: SPACING.lg }}>
          <ErrorState message={error || 'Not found'} onRetry={() => navigation.goBack()} />
        </View>
      ) : (
        <View style={styles.body}>
          <AppCard style={{ gap: SPACING.xs }}>
            <StatusBadge label={quest.status || 'open'} tone={toneForStatus(quest.status)} />
            <Text style={styles.title}>{quest.title}</Text>
            <Text style={styles.budget}>{extractQuestBudget(quest)}</Text>
            <Text style={styles.meta}>
              {quest.category || 'General'} · {quest.timeline_days ? `${quest.timeline_days} days` : 'Flexible'}
            </Text>
            <Text style={styles.desc}>{quest.description || 'No description.'}</Text>
          </AppCard>

          <View style={styles.actions}>
            {(quest.status || '').toLowerCase() === 'draft' ? (
              <>
                <PrimaryButton
                  title="Publish Quest"
                  loading={busy}
                  onPress={handlePublishDraft}
                />
                <SecondaryButton
                  title="Edit Draft"
                  onPress={() => navigation.navigate('CreateQuestWizard', { questId })}
                />
              </>
            ) : null}
            <PrimaryButton
              title="View Applications"
              onPress={() => navigation.navigate('ClientApplications', { questId })}
            />
            <SecondaryButton
              title="Task Dashboard & Milestones"
              onPress={() => navigation.navigate('ClientQuestDashboard', { questId, questTitle: quest.title })}
            />
            <SecondaryButton
              title="Escrow & Payments"
              onPress={() => navigation.navigate('ClientFinance', { initialTab: 'escrow' })}
            />
            <DangerButton
              title="Cancel Quest"
              onPress={() => setCancelOpen(true)}
            />
          </View>

          {activities.length > 0 ? (
            <AppCard style={{ gap: SPACING.xsMd }}>
              <Text style={styles.heading}>Recent Activity</Text>
              {activities.map((a, i) => (
                <Text key={i} style={styles.meta}>
                  • {a.title || a.message || 'Activity'} ({formatDate(a.created_at)})
                </Text>
              ))}
            </AppCard>
          ) : null}
        </View>
      )}

      <AppModal visible={cancelOpen} title="Cancel Quest" onClose={() => setCancelOpen(false)}>
        <AppTextInput
          label="Reason (Optional)"
          placeholder="Explain why you're cancelling this quest..."
          value={cancelReason}
          onChangeText={setCancelReason}
          multiline
          maxLength={1000}
        />
        <DangerButton title="Confirm Cancellation" onPress={handleCancelQuest} loading={busy} />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  title: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginTop: SPACING.xs },
  budget: { fontSize: FONT_SIZE.xxl, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20, marginTop: SPACING.xs },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  actions: { gap: SPACING.sm },
});

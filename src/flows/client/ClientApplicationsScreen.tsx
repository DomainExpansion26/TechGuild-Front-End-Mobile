import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Chip,
  ConfirmModal,
  DangerButton,
  EmptyState,
  ErrorState,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SearchBar,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { questsApi } from '../../services/api/modules/questsApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { Quest, QuestApplication } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatCurrency, getErrorMessage } from '../../utils';

interface GroupedApp extends QuestApplication {
  _questId: string;
  _questTitle: string;
}

export const ClientApplicationsScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const focusQuestId: string | undefined = route?.params?.questId;
  const [apps, setApps] = useState<GroupedApp[]>([]);
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<'all' | 'pending' | 'shortlisted' | 'accepted' | 'rejected'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'budget_desc' | 'budget_asc'>('newest');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [acceptTarget, setAcceptTarget] = useState<GroupedApp | null>(null);
  const [rejectTarget, setRejectTarget] = useState<GroupedApp | null>(null);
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
      let targetQuests: Quest[] = [];
      if (focusQuestId) {
        targetQuests = [{ id: focusQuestId, title: 'Quest' }];
      } else {
        const qRes = await questsApi.getClientQuests({ status: 'all', sort: 'default' });
        const root = (qRes && typeof qRes === 'object' ? qRes : {}) as Record<string, unknown>;
        targetQuests = Array.isArray(qRes)
          ? (qRes as Quest[])
          : Array.isArray(root.quests)
          ? (root.quests as Quest[])
          : Array.isArray(root.data)
          ? (root.data as Quest[])
          : [];
      }

      const settled = await Promise.allSettled(
        targetQuests.map(async (q) => {
          const res = await questsApi.getQuestApplications(q.id);
          const list = Array.isArray(res)
            ? res
            : Array.isArray(res?.applications)
            ? res.applications
            : Array.isArray(res?.data)
            ? res.data
            : [];
          return list.map((a: QuestApplication) => ({
            ...a,
            _questId: q.id,
            _questTitle: q.title || 'Quest',
          }));
        }),
      );
      const merged: GroupedApp[] = [];
      settled.forEach((s) => {
        if (s.status === 'fulfilled') {
          merged.push(...s.value);
        }
      });
      setApps(merged);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load applications.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [focusQuestId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAccept = async () => {
    if (!acceptTarget) {
      return;
    }
    setBusy(true);
    try {
      await questsApi.acceptApplication(acceptTarget._questId, acceptTarget.id);
      setApps((prev) =>
        prev.map((a) => (a.id === acceptTarget.id ? { ...a, status: 'accepted' } : a)),
      );
      dispatch(showSnackbar({ message: 'Application accepted!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Accept failed.'), type: 'error' }));
    } finally {
      setBusy(false);
      setAcceptTarget(null);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) {
      return;
    }
    setBusy(true);
    try {
      await questsApi.rejectApplication(rejectTarget._questId, rejectTarget.id, {
        reason: rejectReason.trim(),
      });
      setApps((prev) =>
        prev.map((a) => (a.id === rejectTarget.id ? { ...a, status: 'rejected' } : a)),
      );
      dispatch(showSnackbar({ message: 'Application rejected.', type: 'success' }));
      setRejectReason('');
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Reject failed.'), type: 'error' }));
    } finally {
      setBusy(false);
      setRejectTarget(null);
    }
  };

  const filtered = apps
    .filter((a) => {
      if (statusTab === 'all') {
        return true;
      }
      const st = (a.status || 'pending').toLowerCase();
      if (statusTab === 'pending') {
        return st === 'pending' || st === 'submitted' || st === 'under_review';
      }
      return st === statusTab;
    })
    .filter((a) => {
      if (!search.trim()) {
        return true;
      }
      const q = search.toLowerCase();
      return (
        (a.applicant_name || '').toLowerCase().includes(q) ||
        (a._questTitle || '').toLowerCase().includes(q) ||
        (a.cover_letter || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'budget_desc') {
        return Number(b.proposed_budget ?? b.proposed_rate ?? 0) - Number(a.proposed_budget ?? a.proposed_rate ?? 0);
      }
      if (sortBy === 'budget_asc') {
        return Number(a.proposed_budget ?? a.proposed_rate ?? 0) - Number(b.proposed_budget ?? b.proposed_rate ?? 0);
      }
      return String(b.created_at || '').localeCompare(String(a.created_at || ''));
    });

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader title="Applications Received" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search applicants or quests..." />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {(['all', 'pending', 'shortlisted', 'accepted', 'rejected'] as const).map((t) => (
            <Chip
              key={t}
              label={t.charAt(0).toUpperCase() + t.slice(1)}
              selected={statusTab === t}
              onPress={() => setStatusTab(t)}
            />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {([
            { id: 'newest', label: 'Newest' },
            { id: 'budget_desc', label: 'Budget High → Low' },
            { id: 'budget_asc', label: 'Budget Low → High' },
          ] as const).map((opt) => (
            <Chip key={opt.id} label={opt.label} selected={sortBy === opt.id} onPress={() => setSortBy(opt.id)} />
          ))}
        </ScrollView>
        {loading ? (
          <LoadingView text="Loading applications..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => load()} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No applications yet"
            message="Applications submitted to your quests will appear here for review."
          />
        ) : (
          filtered.map((app) => {
            const st = (app.status || 'pending').toLowerCase();
            const actionable = ['submitted', 'pending', 'shortlisted', 'under_review'].includes(st);
            return (
              <AppCard key={`${app._questId}-${app.id}`} style={{ gap: SPACING.xs }}>
                <View style={styles.topRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{app.applicant_name || app.applicant_email || 'Applicant'}</Text>
                    <Text style={styles.quest}>{app._questTitle}</Text>
                  </View>
                  <StatusBadge label={st} tone={toneForStatus(st)} />
                </View>
                <Text style={styles.budget}>
                  {formatCurrency(app.proposed_budget ?? app.proposed_rate ?? 0, app.currency || 'INR')}
                  {app.estimated_duration ? ` · ${app.estimated_duration}` : ''}
                </Text>
                {app.cover_letter ? (
                  <Text style={styles.cover} numberOfLines={4}>
                    {app.cover_letter}
                  </Text>
                ) : null}
                {actionable ? (
                  <View style={styles.btnRow}>
                    <DangerButton
                      title="Reject"
                      size="sm"
                      fullWidth={false}
                      style={{ flex: 1 }}
                      onPress={() => setRejectTarget(app)}
                    />
                    <PrimaryButton
                      title="Accept"
                      size="sm"
                      fullWidth={false}
                      style={{ flex: 1 }}
                      onPress={() => setAcceptTarget(app)}
                    />
                  </View>
                ) : null}
              </AppCard>
            );
          })
        )}
      </View>

      <ConfirmModal
        visible={Boolean(acceptTarget)}
        title="Accept Application"
        message={`Accept ${acceptTarget?.applicant_name || 'this applicant'} for "${acceptTarget?._questTitle}"?`}
        confirmLabel="Accept"
        loading={busy}
        onConfirm={handleAccept}
        onCancel={() => setAcceptTarget(null)}
      />

      <AppModal visible={Boolean(rejectTarget)} title="Reject Application" onClose={() => setRejectTarget(null)}>
        <AppTextInput
          label="Reason (Optional)"
          placeholder="Share brief feedback..."
          value={rejectReason}
          onChangeText={setRejectReason}
          multiline
          maxLength={500}
        />
        <DangerButton title="Confirm Rejection" onPress={handleReject} loading={busy} />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  name: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  quest: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  budget: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  cover: { fontSize: FONT_SIZE.xs, color: COLORS.textBody, lineHeight: 18 },
  btnRow: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.sm },
  chipRow: { gap: SPACING.xsMd, paddingVertical: 2 },
});

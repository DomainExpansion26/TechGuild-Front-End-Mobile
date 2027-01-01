import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  Chip,
  ConfirmModal,
  DangerButton,
  EmptyState,
  ErrorState,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { applicationsApi } from '../../services/api/modules/applicationsApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { QuestApplication } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils';

const TABS = ['All', 'Pending', 'Shortlisted', 'Accepted'] as const;

export const MyApplicationsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [items, setItems] = useState<QuestApplication[]>([]);
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<QuestApplication | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await applicationsApi.getMyApplications();
      const list = Array.isArray(res)
        ? res
        : Array.isArray(res?.applications)
        ? res.applications
        : Array.isArray(res?.data)
        ? res.data
        : [];
      setItems(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load applications.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Fixes web bug where Pending tab excluded "submitted" status
  const filtered = items.filter((item) => {
    if (tab === 'All') {
      return true;
    }
    const status = (item.status || '').toLowerCase();
    if (tab === 'Pending') {
      return status === 'pending' || status === 'submitted' || status === 'under_review';
    }
    return status === tab.toLowerCase();
  });

  const confirmWithdraw = async () => {
    if (!withdrawTarget) {
      return;
    }
    setWithdrawing(true);
    try {
      await applicationsApi.withdrawApplication(withdrawTarget.id);
      setItems((prev) => prev.filter((a) => a.id !== withdrawTarget.id));
      dispatch(showSnackbar({ message: 'Application withdrawn.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not withdraw application.'), type: 'error' }));
    } finally {
      setWithdrawing(false);
      setWithdrawTarget(null);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader title="My Applications" onBack={() => navigation.goBack()} />
      <View style={styles.tabRow}>
        {TABS.map((t) => (
          <Chip key={t} label={t} selected={tab === t} onPress={() => setTab(t)} />
        ))}
      </View>

      {loading ? (
        <LoadingView text="Loading applications..." fullScreen />
      ) : error ? (
        <View style={styles.pad}>
          <ErrorState message={error} onRetry={() => load()} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item, idx) => item.id || String(idx)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
          ListEmptyComponent={
            <EmptyState
              title="No applications here"
              message={`You don't have any ${tab === 'All' ? '' : tab.toLowerCase() + ' '}applications yet.`}
              actionLabel="Browse Quests"
              onAction={() => navigation.navigate('QuestBoardTab')}
            />
          }
          renderItem={({ item }) => {
            const st = (item.status || 'pending').toLowerCase();
            const canWithdraw = ['pending', 'submitted', 'under_review'].includes(st);
            return (
              <AppCard style={styles.card}>
                <View style={styles.topRow}>
                  <Text style={styles.title} numberOfLines={2}>
                    {item.quest_title || item.project_title || 'Quest Application'}
                  </Text>
                  <StatusBadge label={st} tone={toneForStatus(st)} />
                </View>
                <Text style={styles.budget}>
                  {formatCurrency(item.proposed_budget ?? item.proposed_rate ?? 0, item.currency || 'INR')}
                  {item.estimated_duration ? ` · ${item.estimated_duration}` : ''}
                </Text>
                {item.cover_letter ? (
                  <Text style={styles.cover} numberOfLines={3}>
                    {item.cover_letter}
                  </Text>
                ) : null}
                <Text style={styles.date}>Applied {formatDate(item.created_at)}</Text>
                {canWithdraw ? (
                  <DangerButton
                    title="Withdraw Application"
                    size="sm"
                    fullWidth={false}
                    onPress={() => setWithdrawTarget(item)}
                    style={{ alignSelf: 'flex-start', marginTop: SPACING.sm }}
                  />
                ) : null}
              </AppCard>
            );
          }}
        />
      )}

      <ConfirmModal
        visible={Boolean(withdrawTarget)}
        title="Withdraw Application"
        message="Are you sure you want to withdraw this proposal? You may not be able to re-apply."
        confirmLabel="Withdraw"
        destructive
        loading={withdrawing}
        onConfirm={confirmWithdraw}
        onCancel={() => setWithdrawTarget(null)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  tabRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd, padding: SPACING.lg, paddingBottom: SPACING.sm },
  pad: { padding: SPACING.lg },
  list: { padding: SPACING.lg, gap: SPACING.md },
  card: { gap: SPACING.xs },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  title: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  budget: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.brandBlue },
  cover: { fontSize: FONT_SIZE.xs, color: COLORS.textBody, lineHeight: 18 },
  date: { fontSize: FONT_SIZE.caption, color: COLORS.textSecondary },
});

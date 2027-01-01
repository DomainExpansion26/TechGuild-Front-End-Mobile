import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import {
  AppCard,
  Chip,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { questsApi } from '../../services/api/modules/questsApi';
import { Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { extractQuestBudget, getErrorMessage } from '../../utils';

const TABS = ['All', 'Created', 'Active', 'Drafts', 'Completed'] as const;

export const ClientQuestBoardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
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
      const res = await questsApi.getClientQuests({ status: 'all', sort: 'default' });
      const root = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
      const list = Array.isArray(res)
        ? (res as Quest[])
        : Array.isArray(root.quests)
        ? (root.quests as Quest[])
        : Array.isArray(root.data)
        ? (root.data as Quest[])
        : [];
      setQuests(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load your quests.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = quests.filter((q) => {
    const st = (q.status || '').toLowerCase();
    if (tab === 'All') {
      return true;
    }
    if (tab === 'Completed') {
      return st === 'completed';
    }
    if (tab === 'Drafts') {
      return st === 'draft';
    }
    if (tab === 'Created') {
      return st === 'open' || st === 'published';
    }
    return !['completed', 'draft', 'open', 'published', 'cancelled', 'closed'].includes(st);
  });

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Quest Board"
        subtitle="Manage your posted quests"
        onMenu={() => navigation.getParent?.()?.openDrawer?.()}
        right={
          <IconButton
            icon={<Plus size={22} color={COLORS.brandBlue} />}
            onPress={() => navigation.navigate('CreateQuestWizard')}
            accessibilityLabel="Create new quest"
          />
        }
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabRow}
      >
        {TABS.map((t) => (
          <Chip key={t} label={t} selected={tab === t} onPress={() => setTab(t)} />
        ))}
      </ScrollView>

      {loading ? (
        <LoadingView text="Loading quests..." fullScreen />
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
              title="No quests yet"
              message="Create your first quest to start receiving proposals from TechGuild talent."
              actionLabel="Create Quest"
              onAction={() => navigation.navigate('CreateQuestWizard')}
            />
          }
          renderItem={({ item }) => (
            <AppCard
              style={{ gap: SPACING.xs }}
              onPress={() => navigation.navigate('ClientQuestDetail', { questId: item.id })}
            >
              <View style={styles.topRow}>
                <Text style={styles.title} numberOfLines={2}>
                  {item.title}
                </Text>
                <StatusBadge label={item.status || 'open'} tone={toneForStatus(item.status)} />
              </View>
              <Text style={styles.budget}>{extractQuestBudget(item)}</Text>
              <Text style={styles.meta}>
                {item.category || 'General'} · {item.timeline_days ? `${item.timeline_days} days` : 'Flexible'}
              </Text>
            </AppCard>
          )}
        />
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  tabRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.xsMd },
  pad: { padding: SPACING.lg },
  list: { padding: SPACING.lg, gap: SPACING.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  title: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  budget: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
});

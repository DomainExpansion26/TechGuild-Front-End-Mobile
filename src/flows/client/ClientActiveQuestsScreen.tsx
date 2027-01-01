import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { RefreshCw } from 'lucide-react-native';
import {
  AppCard,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { taskManagementApi } from '../../services/api/modules/taskManagementApi';
import { Milestone, Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { formatDate, formatINR, getErrorMessage } from '../../utils';

interface ActiveQuestWithMilestones extends Quest {
  milestones: Milestone[];
}

function extractQuestsList(response: unknown): Quest[] {
  if (Array.isArray(response)) {
    return response as Quest[];
  }
  const obj = (response && typeof response === 'object' ? response : {}) as Record<string, unknown>;
  if (Array.isArray(obj.quests)) {
    return obj.quests as Quest[];
  }
  if (Array.isArray(obj.active_quests)) {
    return obj.active_quests as Quest[];
  }
  if (Array.isArray(obj.data)) {
    return obj.data as Quest[];
  }
  return [];
}

function extractMilestonesList(response: unknown): Milestone[] {
  if (Array.isArray(response)) {
    return response as Milestone[];
  }
  const obj = (response && typeof response === 'object' ? response : {}) as Record<string, unknown>;
  if (Array.isArray(obj.milestones)) {
    return obj.milestones as Milestone[];
  }
  if (Array.isArray(obj.data)) {
    return obj.data as Milestone[];
  }
  return [];
}

export const ClientActiveQuestsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [quests, setQuests] = useState<ActiveQuestWithMilestones[]>([]);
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
      const response = await taskManagementApi.getClientActiveQuests();
      const activeQuests = extractQuestsList(response);

      const enriched = await Promise.all(
        activeQuests.map(async (quest) => {
          const questId = String(quest.id || quest.quest_id || '');
          if (!questId) {
            return { ...quest, id: questId, milestones: [] };
          }
          try {
            const msRes = await taskManagementApi.getClientQuestMilestones(questId);
            return { ...quest, id: questId, milestones: extractMilestonesList(msRes) };
          } catch {
            return { ...quest, id: questId, milestones: [] };
          }
        }),
      );
      setQuests(enriched);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load active quests.'));
      setQuests([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title="Active Quests"
        subtitle="Track hired quests & milestones"
        onBack={() => navigation.goBack()}
        right={
          <IconButton
            icon={<RefreshCw size={18} color={COLORS.brandBlue} />}
            onPress={() => load(true)}
            accessibilityLabel="Refresh active quests"
          />
        }
      />

      <View style={styles.body}>
        {loading ? (
          <LoadingView text="Loading active quests..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => load()} />
        ) : quests.length === 0 ? (
          <EmptyState
            title="No Active Quests"
            message="Once you hire a freelancer or party for a quest, it will appear here with milestone progress."
            actionLabel="View Quest Board"
            onAction={() => navigation.navigate('QuestBoardTab')}
          />
        ) : (
          quests.map((quest) => {
            const freelancerObj = quest.freelancer as { full_name?: string; name?: string } | undefined;
            const freelancerName =
              freelancerObj?.full_name ||
              freelancerObj?.name ||
              quest.freelancer_name ||
              (typeof quest.assignee_name === 'string' ? quest.assignee_name : '');
            const startedAt =
              typeof quest.accepted_at === 'string'
                ? quest.accepted_at
                : typeof quest.started_at === 'string'
                ? quest.started_at
                : undefined;

            return (
              <AppCard
                key={quest.id}
                style={{ gap: SPACING.sm }}
                onPress={() =>
                  navigation.navigate('ClientQuestDashboard', {
                    questId: quest.id,
                    questTitle: quest.title,
                  })
                }
              >
                <View style={styles.topRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{quest.title || 'Active Quest'}</Text>
                    {freelancerName ? (
                      <Text style={styles.meta}>Freelancer: {freelancerName}</Text>
                    ) : null}
                    {startedAt ? (
                      <Text style={styles.meta}>Started {formatDate(startedAt)}</Text>
                    ) : null}
                  </View>
                  <StatusBadge label={quest.status || 'active'} tone={toneForStatus(quest.status || 'active')} />
                </View>

                <Text style={styles.sectionLabel}>MILESTONES ({quest.milestones.length})</Text>
                {quest.milestones.length === 0 ? (
                  <Text style={styles.emptyMs}>No milestones configured for this quest.</Text>
                ) : (
                  <View style={styles.msList}>
                    {quest.milestones.map((ms, idx) => {
                      const amt = ms.amount ?? (ms.amount_minor != null ? ms.amount_minor / 100 : null);
                      return (
                        <View key={ms.id || `${quest.id}-${idx}`} style={styles.msRow}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.msTitle}>
                              {ms.title || (typeof ms.name === 'string' ? ms.name : `Milestone ${idx + 1}`)}
                            </Text>
                            {amt != null ? (
                              <Text style={styles.msAmt}>{formatINR(amt)}</Text>
                            ) : null}
                          </View>
                          <StatusBadge
                            label={ms.status || 'pending'}
                            tone={toneForStatus(ms.status || 'pending')}
                          />
                        </View>
                      );
                    })}
                  </View>
                )}
              </AppCard>
            );
          })
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  title: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 2 },
  sectionLabel: {
    fontSize: FONT_SIZE.micro,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
    marginTop: SPACING.xs,
  },
  emptyMs: { fontSize: FONT_SIZE.xs, color: COLORS.textMuted },
  msList: { gap: SPACING.xsMd },
  msRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.slate50,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  msTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  msAmt: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold, color: COLORS.successDark, marginTop: 2 },
});

import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bookmark, Compass, RefreshCw, Search, Trophy, SlidersHorizontal } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Chip,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingView,
  MetricCard,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SearchBar,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { questsApi } from '../../services/api/modules/questsApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { extractQuestBudget, getErrorMessage } from '../../utils';

const BOARD_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'explore', label: 'Explore' },
  { id: 'saved', label: 'Saved' },
] as const;

const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Budget High → Low', value: 'budget_desc' },
  { label: 'Budget Low → High', value: 'budget_asc' },
  { label: 'Emergency First', value: 'emergency_first' },
];

const TYPE_OPTIONS = [
  { label: 'Standard', value: 'standard' },
  { label: 'Emergency', value: 'emergency' },
  { label: 'Long-term', value: 'long_term' },
  { label: 'Multi-skill', value: 'multi_skill' },
];

const TIMELINE_OPTIONS = [
  { label: 'Under 7 Days', value: 'under_7' },
  { label: '7–15 Days', value: '7_15' },
  { label: '15–30 Days', value: '15_30' },
  { label: '30+ Days', value: '30_plus' },
];

const HOW_IT_WORKS = [
  { icon: Search, title: 'Discover', desc: 'Explore quests matching your skills and rank.' },
  { icon: RefreshCw, title: 'Review', desc: 'Check requirements, budget, timeline, and client trust.' },
  { icon: Compass, title: 'Apply', desc: 'Submit a clear proposal with your rate and duration.' },
  { icon: Trophy, title: 'Deliver & Grow', desc: 'Complete milestones, earn escrow payouts, and gain TP.' },
];

export const IndividualQuestBoardScreen: React.FC<{ navigation: any; route?: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const [boardTab, setBoardTab] = useState<'overview' | 'explore' | 'saved'>('explore');

  // Explore list
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(route?.params?.initialQuery || '');

  useEffect(() => {
    if (typeof route?.params?.initialQuery === 'string') {
      setSearch(route.params.initialQuery);
      setBoardTab('explore');
    }
  }, [route?.params?.initialQuery]);
  const [sort, setSort] = useState('newest');
  const [questType, setQuestType] = useState<string | undefined>();
  const [timelineBucket, setTimelineBucket] = useState<string | undefined>();
  const [maxBudget, setMaxBudget] = useState('');
  const [skillsFilter, setSkillsFilter] = useState('');
  const [cursor, setCursor] = useState<string | undefined>();
  const [hasMore, setHasMore] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  // Overview summary
  const [summary, setSummary] = useState<{
    openCount: number;
    appliedCount: number;
    savedCount: number;
    recommended: Quest[];
  }>({ openCount: 0, appliedCount: 0, savedCount: 0, recommended: [] });
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Saved quests
  const [savedQuests, setSavedQuests] = useState<Quest[]>([]);
  const [savedLoading, setSavedLoading] = useState(false);

  const extractList = (res: unknown): Quest[] => {
    const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
    if (Array.isArray(res)) {
      return res as Quest[];
    }
    if (Array.isArray(obj.quests)) {
      return obj.quests as Quest[];
    }
    if (Array.isArray(obj.items)) {
      return obj.items as Quest[];
    }
    if (Array.isArray(obj.data)) {
      return obj.data as Quest[];
    }
    return [];
  };

  const fetchQuests = useCallback(
    async (opts?: { reset?: boolean; refresh?: boolean; nextCursor?: string }) => {
      if (opts?.refresh) {
        setRefreshing(true);
      } else if (opts?.reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);
      try {
        const budgetNum = Number(maxBudget);
        const res = await questsApi.getQuests({
          limit: 12,
          sort,
          cursor: opts?.nextCursor,
          search: search.trim() || undefined,
          quest_type: questType,
          timeline_bucket: timelineBucket,
          max_budget: Number.isFinite(budgetNum) && budgetNum > 0 ? budgetNum : undefined,
          skills: skillsFilter.trim() || undefined,
        });
        const list = extractList(res);
        setQuests((prev) => (opts?.reset || opts?.refresh ? list : [...prev, ...list]));
        setCursor(res?.next_cursor);
        setHasMore(Boolean(res?.has_more && res?.next_cursor));
      } catch (err) {
        setError(getErrorMessage(err, 'Unable to load quests.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [sort, search, questType, timelineBucket, maxBudget, skillsFilter],
  );

  const fetchSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const res = await questsApi.getBoardSummary();
      const s = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
      setSummary({
        openCount: Number(s.open_quests_count ?? s.available_quests ?? s.total_quests ?? 0),
        appliedCount: Number(s.applied_count ?? s.applications_sent ?? 0),
        savedCount: Number(s.saved_count ?? s.saved_quests_count ?? 0),
        recommended: Array.isArray(s.recommended_quests) ? (s.recommended_quests as Quest[]) : [],
      });
    } catch {
      // Non-blocking overview fallback
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const fetchSaved = useCallback(async () => {
    setSavedLoading(true);
    try {
      const res = await questsApi.getSavedQuests();
      setSavedQuests(extractList(res));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not load saved quests.'), type: 'error' }));
    } finally {
      setSavedLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    if (boardTab === 'explore') {
      fetchQuests({ reset: true });
    } else if (boardTab === 'overview') {
      fetchSummary();
    } else {
      fetchSaved();
    }
  }, [boardTab, fetchQuests, fetchSummary, fetchSaved]);

  const handleToggleSave = async (questId: string) => {
    const updateList = (list: Quest[]) =>
      list.map((q) => (q.id === questId ? { ...q, is_saved: !q.is_saved, saved: !q.saved } : q));
    setQuests(updateList);
    try {
      await questsApi.toggleSaveQuest(questId);
      if (boardTab === 'saved') {
        setSavedQuests((prev) => prev.filter((q) => q.id !== questId));
      }
    } catch (err) {
      setQuests(updateList);
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not update bookmark.'), type: 'error' }));
    }
  };

  const activeFiltersCount = [questType, timelineBucket, maxBudget.trim(), skillsFilter.trim()].filter(Boolean).length;

  const renderQuestCard = (item: Quest) => {
    const saved = Boolean(item.is_saved ?? item.saved ?? boardTab === 'saved');
    return (
      <AppCard
        key={item.id}
        style={styles.card}
        onPress={() => navigation.navigate('QuestDetail', { questId: item.id, quest: item })}
      >
        <View style={styles.cardTop}>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          <IconButton
            icon={
              <Bookmark
                size={18}
                color={saved ? COLORS.brandBlue : COLORS.textSecondary}
                fill={saved ? COLORS.brandBlue : 'none'}
              />
            }
            onPress={() => handleToggleSave(item.id)}
            accessibilityLabel={saved ? 'Unsave quest' : 'Save quest'}
          />
        </View>
        {item.description ? (
          <Text style={styles.desc} numberOfLines={2}>
            {item.description}
          </Text>
        ) : null}
        <View style={styles.metaRow}>
          <Text style={styles.budget}>{extractQuestBudget(item)}</Text>
          <StatusBadge label={item.quest_type || item.status || 'open'} tone={toneForStatus(item.status || 'open')} />
        </View>
      </AppCard>
    );
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Quest Board"
        subtitle="Discover & manage opportunities"
        onMenu={() => navigation.getParent?.()?.openDrawer?.()}
        right={
          boardTab === 'explore' ? (
            <IconButton
              icon={<SlidersHorizontal size={20} color={activeFiltersCount > 0 ? COLORS.brandBlue : COLORS.textHeading} />}
              onPress={() => setFilterOpen(true)}
              accessibilityLabel="Filter quests"
            />
          ) : undefined
        }
      />

      <View style={styles.topControls}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipBar}>
          {BOARD_TABS.map((t) => (
            <Chip
              key={t.id}
              label={t.label}
              selected={boardTab === t.id}
              onPress={() => setBoardTab(t.id)}
            />
          ))}
          <Chip label="My Applications" onPress={() => navigation.navigate('MyApplications')} />
        </ScrollView>

        {boardTab === 'explore' ? (
          <>
            <SearchBar
              value={search}
              onChangeText={setSearch}
              placeholder="Search quests by title or skill..."
              onSubmitEditing={() => fetchQuests({ reset: true })}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipBar}>
              {SORT_OPTIONS.map((opt) => (
                <Chip
                  key={opt.value}
                  label={opt.label}
                  selected={sort === opt.value}
                  onPress={() => setSort(opt.value)}
                />
              ))}
              {activeFiltersCount > 0 ? (
                <Chip label={`Filters (${activeFiltersCount})`} selected onPress={() => setFilterOpen(true)} />
              ) : null}
            </ScrollView>
          </>
        ) : null}
      </View>

      {boardTab === 'overview' ? (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={summaryLoading} onRefresh={fetchSummary} />}
        >
          {summaryLoading ? (
            <LoadingView text="Loading board summary..." />
          ) : (
            <>
              <View style={styles.gridRow}>
                <MetricCard label="Open Quests" value={summary.openCount} onPress={() => setBoardTab('explore')} />
                <MetricCard label="Applied" value={summary.appliedCount} onPress={() => navigation.navigate('MyApplications')} />
                <MetricCard label="Saved" value={summary.savedCount} onPress={() => setBoardTab('saved')} />
              </View>

              <SectionHeader title="How Quests Work" />
              <AppCard style={{ gap: SPACING.md }}>
                {HOW_IT_WORKS.map((step) => {
                  const Icon = step.icon;
                  return (
                    <View key={step.title} style={styles.stepRow}>
                      <Icon size={18} color={COLORS.brandBlue} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.stepTitle}>{step.title}</Text>
                        <Text style={styles.stepDesc}>{step.desc}</Text>
                      </View>
                    </View>
                  );
                })}
              </AppCard>

              <SectionHeader
                title="Recommended Quests"
                actionLabel="Explore All"
                onAction={() => setBoardTab('explore')}
              />
              {summary.recommended.length === 0 ? (
                <EmptyState
                  title="No recommendations yet"
                  message="Explore all open quests to find opportunities matching your skills."
                  actionLabel="Explore Quests"
                  onAction={() => setBoardTab('explore')}
                />
              ) : (
                summary.recommended.map(renderQuestCard)
              )}
            </>
          )}
        </ScrollView>
      ) : boardTab === 'saved' ? (
        <FlatList
          data={savedQuests}
          keyExtractor={(item, idx) => item.id || String(idx)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={savedLoading} onRefresh={fetchSaved} />}
          ListEmptyComponent={
            savedLoading ? (
              <LoadingView text="Loading saved quests..." />
            ) : (
              <EmptyState
                title="No saved quests"
                message="Bookmark quests from Explore to review and apply later."
                actionLabel="Explore Quests"
                onAction={() => setBoardTab('explore')}
              />
            )
          }
          renderItem={({ item }) => renderQuestCard(item)}
        />
      ) : loading ? (
        <LoadingView text="Fetching open quests..." fullScreen />
      ) : error ? (
        <View style={styles.pad}>
          <ErrorState message={error} onRetry={() => fetchQuests({ reset: true })} />
        </View>
      ) : (
        <FlatList
          data={quests}
          keyExtractor={(item, idx) => item.id || String(idx)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => fetchQuests({ refresh: true })} />
          }
          onEndReached={() => {
            if (hasMore && !loadingMore && cursor) {
              fetchQuests({ nextCursor: cursor });
            }
          }}
          onEndReachedThreshold={0.3}
          ListFooterComponent={loadingMore ? <LoadingView text="Loading more quests..." /> : undefined}
          ListEmptyComponent={
            <EmptyState
              title="No quests found"
              message="Try adjusting your search or filters to discover more opportunities."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearch('');
                setSort('newest');
                setQuestType(undefined);
                setTimelineBucket(undefined);
                setMaxBudget('');
                setSkillsFilter('');
              }}
            />
          }
          renderItem={({ item }) => renderQuestCard(item)}
        />
      )}

      <AppModal visible={filterOpen} title="Filter Quests" onClose={() => setFilterOpen(false)}>
        <Text style={styles.filterHeading}>Quest Type</Text>
        <View style={styles.filterChips}>
          <Chip label="All" selected={!questType} onPress={() => setQuestType(undefined)} />
          {TYPE_OPTIONS.map((t) => (
            <Chip
              key={t.value}
              label={t.label}
              selected={questType === t.value}
              onPress={() => setQuestType(t.value)}
            />
          ))}
        </View>

        <Text style={[styles.filterHeading, { marginTop: SPACING.md }]}>Timeline</Text>
        <View style={styles.filterChips}>
          <Chip label="Any" selected={!timelineBucket} onPress={() => setTimelineBucket(undefined)} />
          {TIMELINE_OPTIONS.map((tl) => (
            <Chip
              key={tl.value}
              label={tl.label}
              selected={timelineBucket === tl.value}
              onPress={() => setTimelineBucket(tl.value)}
            />
          ))}
        </View>

        <View style={{ marginTop: SPACING.md }}>
          <AppTextInput
            label="Max Budget (INR)"
            placeholder="e.g. 50000"
            value={maxBudget}
            onChangeText={(v) => setMaxBudget(v.replace(/\D/g, ''))}
            keyboardType="numeric"
          />
          <AppTextInput
            label="Skills (comma-separated)"
            placeholder="e.g. React Native, TypeScript"
            value={skillsFilter}
            onChangeText={setSkillsFilter}
          />
        </View>

        <View style={styles.modalActions}>
          <SecondaryButton
            title="Clear"
            onPress={() => {
              setQuestType(undefined);
              setTimelineBucket(undefined);
              setMaxBudget('');
              setSkillsFilter('');
              setSort('newest');
              setFilterOpen(false);
            }}
            fullWidth={false}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            title="Apply"
            onPress={() => setFilterOpen(false)}
            fullWidth={false}
            style={{ flex: 1 }}
          />
        </View>
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  topControls: { padding: SPACING.lg, paddingBottom: SPACING.sm, gap: SPACING.sm },
  chipBar: { gap: SPACING.xsMd, paddingVertical: 4 },
  pad: { padding: SPACING.lg },
  list: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: SPACING.xxxl },
  gridRow: { flexDirection: 'row', gap: SPACING.sm },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  stepTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  stepDesc: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 2 },
  card: { gap: SPACING.xs },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.xs },
  title: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.xs },
  budget: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  filterHeading: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginBottom: SPACING.sm },
  filterChips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  modalActions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md },
});

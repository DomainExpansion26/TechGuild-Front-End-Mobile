import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppCard,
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
import { Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { extractQuestBudget, getErrorMessage } from '../../utils';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'PublicQuestBoard'>;

export const PublicQuestBoardScreen: React.FC<Props> = ({ navigation }) => {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await questsApi.getQuests({ limit: 15, sort: 'newest', search: search.trim() || undefined });
      const list = Array.isArray(res?.quests)
        ? res.quests
        : Array.isArray(res?.items)
        ? res.items
        : Array.isArray(res?.data)
        ? res.data
        : [];
      setQuests(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load public quests.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Quest Board"
        subtitle="Public preview"
        onBack={() => navigation.goBack()}
      />
      <View style={styles.searchBox}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search open quests..."
          onSubmitEditing={() => load()}
        />
      </View>

      {loading ? (
        <LoadingView text="Loading quests..." fullScreen />
      ) : error ? (
        <View style={styles.pad}>
          <ErrorState message={error} onRetry={() => load()} />
        </View>
      ) : (
        <FlatList
          data={quests}
          keyExtractor={(item, idx) => item.id || String(idx)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
          ListEmptyComponent={
            <EmptyState
              title="No open quests right now"
              message="Check back soon or create an account to post your own quest."
              actionLabel="Sign In"
              onAction={() => navigation.navigate('Login')}
            />
          }
          renderItem={({ item }) => (
            <AppCard style={styles.card}>
              <View style={styles.topRow}>
                <Text style={styles.title} numberOfLines={2}>
                  {item.title}
                </Text>
                <StatusBadge
                  label={item.status || 'open'}
                  tone={toneForStatus(item.status || 'open')}
                />
              </View>
              {item.description ? (
                <Text style={styles.desc} numberOfLines={3}>
                  {item.description}
                </Text>
              ) : null}
              <View style={styles.metaRow}>
                <Text style={styles.budget}>{extractQuestBudget(item)}</Text>
                <Text style={styles.category}>{item.category || item.quest_type || 'Standard'}</Text>
              </View>
              <PrimaryButton
                title="Sign In to Apply"
                size="sm"
                onPress={() => navigation.navigate('Login', { message: 'Sign in to view details and apply.' })}
                style={{ marginTop: SPACING.md }}
              />
            </AppCard>
          )}
        />
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  searchBox: { padding: SPACING.lg, paddingBottom: SPACING.sm },
  pad: { padding: SPACING.lg },
  list: { padding: SPACING.lg, gap: SPACING.md },
  card: { gap: SPACING.xs },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  title: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.xs },
  budget: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  category: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
});

import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  EmptyState,
  ErrorState,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  SearchBar,
  StatusBadge,
} from '../../../components';
import { partyApi } from '../../../services/api/modules/partyApi';
import { Party } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { getErrorMessage } from '../../../utils';

export const JoinPartyBrowseScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const [search, setSearch] = useState(route?.params?.search || '');
  const [parties, setParties] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await partyApi.getAvailableParties({
          search: search.trim() || undefined,
          page: 1,
          limit: 20,
        });
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.parties)
          ? res.parties
          : Array.isArray(res?.data)
          ? res.data
          : [];
        setParties(list);
      } catch (err) {
        setError(getErrorMessage(err, 'Unable to load available parties.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      load();
    }, 300);
    return () => clearTimeout(timer);
  }, [load]);

  return (
    <ScreenContainer>
      <ScreenHeader title="Browse Parties" onBack={() => navigation.goBack()} />
      <View style={styles.searchBox}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search parties..." />
      </View>

      {loading ? (
        <LoadingView text="Finding parties..." fullScreen />
      ) : error ? (
        <View style={styles.pad}>
          <ErrorState message={error} onRetry={() => load()} />
        </View>
      ) : (
        <FlatList
          data={parties}
          keyExtractor={(item, idx) => item.id || String(idx)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
          ListEmptyComponent={
            <EmptyState
              title="No parties found"
              message="Try a different search keyword or create your own party!"
              actionLabel="Create Party"
              onAction={() => navigation.navigate('CreateParty')}
            />
          }
          renderItem={({ item }) => (
            <AppCard
              style={{ gap: SPACING.xs }}
              onPress={() => navigation.navigate('PartyDetail', { partyId: item.id })}
            >
              <View style={styles.topRow}>
                <Text style={styles.name}>{item.name}</Text>
                {item.is_hiring ? <StatusBadge label="Hiring" tone="success" /> : null}
              </View>
              <Text style={styles.slug}>@{item.slug || 'party'}</Text>
              {item.description ? (
                <Text style={styles.desc} numberOfLines={2}>
                  {item.description}
                </Text>
              ) : null}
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
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm },
  name: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  slug: { fontSize: FONT_SIZE.xs, color: COLORS.brandBlue },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
});

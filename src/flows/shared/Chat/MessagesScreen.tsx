import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { MessageSquarePlus, VolumeX } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Avatar,
  Chip,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SearchBar,
} from '../../../components';
import { communicationApi } from '../../../services/api/modules/communicationApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { CommunicationChannel } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { getErrorMessage } from '../../../utils';

export const MessagesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [dmChannels, setDmChannels] = useState<CommunicationChannel[]>([]);
  const [partyChannels, setPartyChannels] = useState<CommunicationChannel[]>([]);
  const [questChannels, setQuestChannels] = useState<CommunicationChannel[]>([]);
  const [tab, setTab] = useState<'all' | 'dm' | 'party' | 'quest'>('all');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ id?: string; channel_id?: string; content_text?: string; sender_name?: string }>>([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newOpen, setNewOpen] = useState(false);
  const [recipientId, setRecipientId] = useState('');
  const [creating, setCreating] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await communicationApi.getChannels();
      setDmChannels((res?.dm || []).map((c) => ({ ...c, type: 'dm' as const })));
      setPartyChannels((res?.party || []).map((c) => ({ ...c, type: 'party' as const })));
      setQuestChannels((res?.quest || []).map((c) => ({ ...c, type: 'quest' as const })));
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load conversations.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const q = search.trim();
    if (q.length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await communicationApi.searchMessages(q);
        const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
        const list = Array.isArray(res)
          ? res
          : Array.isArray(obj.messages)
          ? obj.messages
          : Array.isArray(obj.results)
          ? obj.results
          : Array.isArray(obj.data)
          ? obj.data
          : [];
        setSearchResults(
          list as Array<{ id?: string; channel_id?: string; content_text?: string; sender_name?: string }>,
        );
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const all = [
    ...dmChannels,
    ...partyChannels,
    ...questChannels,
  ];
  const filtered = all
    .filter((c) => (tab === 'all' ? true : c.type === tab))
    .filter((c) => {
      if (!search.trim()) {
        return true;
      }
      const q = search.toLowerCase();
      return (c.name || c.title || c.id).toLowerCase().includes(q);
    });

  const handleCreateDm = async () => {
    if (!recipientId.trim()) {
      return;
    }
    setCreating(true);
    try {
      const ch = await communicationApi.createDirectMessageChannel(recipientId.trim());
      setNewOpen(false);
      setRecipientId('');
      load(true);
      if (ch?.id) {
        navigation.navigate('ChatRoom', { channel: { ...ch, type: 'dm' } });
      }
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not start conversation.'), type: 'error' }));
    } finally {
      setCreating(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Messages"
        subtitle="Real-time chat"
        onMenu={() => navigation.getParent?.()?.openDrawer?.()}
        right={
          <IconButton
            icon={<MessageSquarePlus size={20} color={COLORS.brandBlue} />}
            onPress={() => setNewOpen(true)}
            accessibilityLabel="Start new conversation"
          />
        }
      />

      <View style={styles.controls}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search channels or messages..." />
        <View style={styles.chipRow}>
          {(['all', 'dm', 'party', 'quest'] as const).map((t) => (
            <Chip
              key={t}
              label={t === 'dm' ? 'Direct' : t.charAt(0).toUpperCase() + t.slice(1)}
              selected={tab === t}
              onPress={() => setTab(t)}
            />
          ))}
        </View>
        {searching ? <Text style={styles.preview}>Searching messages...</Text> : null}
        {searchResults.length > 0 ? (
          <AppCard style={{ gap: SPACING.xs, padding: SPACING.sm }}>
            <Text style={[styles.preview, { fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading }]}>
              Matching Messages ({searchResults.length})
            </Text>
            {searchResults.slice(0, 4).map((hit, idx) => (
              <AppCard
                key={hit.id || idx}
                style={{ padding: SPACING.sm, backgroundColor: COLORS.slate50, elevation: 0, shadowOpacity: 0 }}
                onPress={() => {
                  const ch = all.find((c) => c.id === hit.channel_id);
                  if (ch) {
                    navigation.navigate('ChatRoom', { channel: ch });
                  }
                }}
              >
                <Text style={styles.name} numberOfLines={1}>
                  {hit.sender_name || 'Message'}
                </Text>
                <Text style={styles.preview} numberOfLines={2}>
                  {hit.content_text || ''}
                </Text>
              </AppCard>
            ))}
          </AppCard>
        ) : null}
      </View>

      {loading ? (
        <LoadingView text="Loading conversations..." fullScreen />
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
              title="No conversations yet"
              message="Start a direct message or join a quest/party channel to chat in real time."
              actionLabel="New Direct Message"
              onAction={() => setNewOpen(true)}
            />
          }
          renderItem={({ item }) => (
            <AppCard
              style={styles.rowCard}
              onPress={() => navigation.navigate('ChatRoom', { channel: item })}
            >
              <Avatar name={item.name || item.title || item.id} uri={item.avatar_url} size={42} />
              <View style={styles.flex}>
                <View style={styles.titleRow}>
                  <Text style={styles.name} numberOfLines={1}>
                    {item.name || item.title || item.id}
                  </Text>
                  {item.muted ? <VolumeX size={14} color={COLORS.textMuted} /> : null}
                </View>
                <Text style={styles.preview} numberOfLines={1}>
                  {item.last_message || `${(item.type || 'chat').toUpperCase()} channel`}
                </Text>
              </View>
              {item.unread_count ? (
                <View style={styles.unread}>
                  <Text style={styles.unreadText}>{item.unread_count}</Text>
                </View>
              ) : null}
            </AppCard>
          )}
        />
      )}

      <AppModal visible={newOpen} title="New Direct Message" onClose={() => setNewOpen(false)}>
        <AppTextInput
          label="Recipient User ID"
          placeholder="Paste recipient UUID"
          value={recipientId}
          onChangeText={setRecipientId}
          autoCapitalize="none"
          required
        />
        <PrimaryButton title="Start Chat" onPress={handleCreateDm} loading={creating} />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  controls: { padding: SPACING.lg, paddingBottom: SPACING.sm, gap: SPACING.sm },
  chipRow: { flexDirection: 'row', gap: SPACING.xsMd },
  pad: { padding: SPACING.lg },
  list: { padding: SPACING.lg, gap: SPACING.sm },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.md },
  flex: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, flex: 1 },
  preview: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 2 },
  unread: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadText: { color: COLORS.white, fontSize: 10, fontWeight: FONT_WEIGHT.bold },
});

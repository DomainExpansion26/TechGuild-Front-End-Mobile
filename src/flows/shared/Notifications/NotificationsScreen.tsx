import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, SectionList, StyleSheet, Text, View } from 'react-native';
import { CheckCheck, Settings, Trash2 } from 'lucide-react-native';
import {
  AppCard,
  Chip,
  EmptyState,
  IconButton,
  LoadingView,
  MetricCard,
  NoticeBanner,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
} from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { notificationsApi } from '../../../services/api/modules/notificationsApi';
import { useAppDispatch, useAppSelector } from '../../../store';
import { setNotifications, setNotificationItems } from '../../../store/slices/notificationsSlice';
import { NotificationItem } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { resolveNotificationUserType } from '../../../utils';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'messages', label: 'Messages' },
  { id: 'support', label: 'Support' },
] as const;

const GROUP_LABELS: Array<{ id: 'today' | 'yesterday' | 'week'; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'week', label: 'This Week' },
];

const ROLE_CATEGORIES: Record<string, string[]> = {
  individual: ['all', 'quest', 'task', 'messages', 'party', 'finance', 'verification', 'rank', 'guild', 'support'],
  client: ['all', 'quest', 'task', 'messages', 'finance', 'verification', 'guild', 'support'],
  agency: ['all', 'quest', 'messages', 'finance', 'support'],
  admin: ['all', 'verification', 'finance', 'quest', 'messages', 'support'],
};

function mapActionUrlToScreen(url: string, userType: string): string | null {
  const path = url.toLowerCase();
  if (path.includes('messages') || path.includes('communication')) {
    return 'Messages';
  }
  if (path.includes('notification')) {
    return 'Notifications';
  }
  if (path.includes('settings')) {
    return 'SettingsHub';
  }
  if (path.includes('help') || path.includes('support')) {
    return 'HelpSupport';
  }
  if (userType === 'client') {
    if (path.includes('application')) return 'ClientApplications';
    if (path.includes('finance') || path.includes('payment')) return 'ClientFinance';
    if (path.includes('verification')) return 'VerificationHub';
    if (path.includes('guild')) return 'GuildHall';
    if (path.includes('profile')) return 'ClientProfile';
    if (path.includes('reputation') || path.includes('analytics')) return 'CompanyReputation';
    if (path.includes('active-quest')) return 'ClientActiveQuests';
    return null;
  }
  if (userType === 'individual') {
    if (path.includes('application')) return 'MyApplications';
    if (path.includes('party')) return 'PartyFormation';
    if (path.includes('finance') || path.includes('earning')) return 'IndividualFinance';
    if (path.includes('verification')) return 'IndividualVerification';
    if (path.includes('rank') || path.includes('reputation')) return 'RankProgression';
    if (path.includes('guild')) return 'GuildHall';
    if (path.includes('profile')) return 'IndividualProfile';
    if (path.includes('task')) return 'TasksTab';
    return null;
  }
  if (userType === 'admin') {
    if (path.includes('payment') || path.includes('escrow')) return 'AdminEscrowLedger';
    if (path.includes('verification')) return 'AdminVerificationQueue';
    return null;
  }
  return null;
}

export const NotificationsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { role, user } = useAuth();
  const { items, source } = useAppSelector((s) => s.notifications);
  const userType = resolveNotificationUserType(role);
  const userId = String(user?.user_id || user?.id || user?.email || '');
  const categories = ROLE_CATEGORIES[userType] || ROLE_CATEGORIES.individual;

  const [tab, setTab] = useState<'all' | 'unread' | 'messages' | 'support'>('all');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const res = await notificationsApi.fetchNotifications({ userType, userId });
    dispatch(setNotifications({ items: res.notifications, source: res.source }));
    setLoading(false);
    setRefreshing(false);
  }, [userType, userId, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleRead = async (item: NotificationItem) => {
    const next = await notificationsApi.markRead({
      userType,
      userId,
      id: item.id,
      read: !item.read,
    });
    dispatch(setNotificationItems(next));
  };

  const handlePressNotification = async (item: NotificationItem) => {
    if (!item.read) {
      const next = await notificationsApi.markRead({ userType, userId, id: item.id, read: true });
      dispatch(setNotificationItems(next));
    }
    if (item.actionUrl) {
      const target = mapActionUrlToScreen(item.actionUrl, userType);
      if (target) {
        navigation.navigate(target);
      }
    }
  };

  const handleMarkAll = async () => {
    const next = await notificationsApi.markAllRead({ userType, userId });
    dispatch(setNotificationItems(next));
  };

  const handleDelete = async (id: string) => {
    const next = await notificationsApi.deleteNotification({ userType, userId, id });
    dispatch(setNotificationItems(next));
  };

  const counts = useMemo(
    () => ({
      total: items.length,
      unread: items.filter((n) => !n.read).length,
      thisWeek: items.filter((n) => n.group !== 'today').length,
    }),
    [items],
  );

  const sections = useMemo(() => {
    const filtered = items
      .filter((n) => {
        if (tab === 'unread') return !n.read;
        if (tab === 'messages') return n.type === 'messages';
        if (tab === 'support') return n.type === 'support';
        return true;
      })
      .filter((n) => (category === 'all' ? true : n.type === category));

    return GROUP_LABELS.map((g) => ({
      title: g.label,
      data: filtered.filter((n) => n.group === g.id),
    })).filter((sec) => sec.data.length > 0);
  }, [items, tab, category]);

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Notifications"
        onBack={() => navigation.goBack()}
        right={
          <>
            <IconButton
              icon={<Settings size={19} color={COLORS.textHeading} />}
              onPress={() => navigation.navigate('NotificationsSetting')}
              accessibilityLabel="Notification preferences"
            />
            <IconButton
              icon={<CheckCheck size={20} color={COLORS.brandBlue} />}
              onPress={handleMarkAll}
              accessibilityLabel="Mark all read"
            />
          </>
        }
      />

      <View style={styles.filterWrap}>
        <View style={styles.kpiRow}>
          <MetricCard label="Total" value={counts.total} />
          <MetricCard label="Unread" value={counts.unread} accentColor={COLORS.error} />
          <MetricCard label="This Week" value={counts.thisWeek} accentColor={COLORS.info} />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {TABS.map((t) => (
            <Chip key={t.id} label={t.label} selected={tab === t.id} onPress={() => setTab(t.id)} />
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {categories.map((c) => (
            <Chip
              key={c}
              label={c.charAt(0).toUpperCase() + c.slice(1)}
              selected={category === c}
              onPress={() => setCategory(c)}
            />
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <LoadingView text="Loading notifications..." fullScreen />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
          ListHeaderComponent={
            source === 'cache' ? (
              <NoticeBanner
                tone="info"
                message="Notifications feed API is currently unavailable. Showing locally cached notifications without repeated network polling."
              />
            ) : undefined
          }
          ListEmptyComponent={
            <EmptyState
              title="All caught up"
              message="New quest, milestone, message, and payment alerts will appear here."
            />
          }
          renderSectionHeader={({ section: { title } }) => (
            <Text style={styles.sectionHeader}>{title}</Text>
          )}
          renderItem={({ item }) => (
            <AppCard style={[styles.card, !item.read && styles.unreadCard]}>
              <Pressable
                onPress={() => handlePressNotification(item)}
                onLongPress={() => handleToggleRead(item)}
                style={{ flex: 1, gap: 4 }}
              >
                <View style={styles.row}>
                  <StatusBadge label={item.type} tone={item.read ? 'neutral' : 'primary'} />
                  <Text style={styles.time}>{item.time || item.group}</Text>
                </View>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.desc}>{item.description}</Text>
                {item.actionUrl ? (
                  <Text style={styles.actionHint}>{item.actionLabel || 'Tap to view →'}</Text>
                ) : null}
              </Pressable>
              <IconButton
                icon={<Trash2 size={16} color={COLORS.error} />}
                onPress={() => handleDelete(item.id)}
                accessibilityLabel="Delete notification"
              />
            </AppCard>
          )}
        />
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  filterWrap: { padding: SPACING.lg, paddingBottom: SPACING.sm, gap: SPACING.sm },
  kpiRow: { flexDirection: 'row', gap: SPACING.sm },
  chipRow: { gap: SPACING.xsMd, paddingVertical: 2 },
  list: { padding: SPACING.lg, gap: SPACING.sm },
  sectionHeader: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: SPACING.sm,
    marginBottom: 4,
  },
  card: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.xs },
  unreadCard: { borderColor: COLORS.borderBlue, backgroundColor: COLORS.iceBlue },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  time: { fontSize: FONT_SIZE.caption, color: COLORS.textSecondary },
  title: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.xs, color: COLORS.textBody },
  actionHint: { fontSize: FONT_SIZE.caption, fontWeight: FONT_WEIGHT.semibold, color: COLORS.brandBlue, marginTop: 2 },
});

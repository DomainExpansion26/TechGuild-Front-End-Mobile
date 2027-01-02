import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, SectionList, StyleSheet, Text, View } from 'react-native';
import {
  Bell,
  Briefcase,
  Building2,
  CheckCheck,
  CheckSquare,
  Headphones,
  MessageSquare,
  Settings,
  ShieldCheck,
  Square,
  Star,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react-native';
import {
  AppCard,
  EmptyState,
  LoadingView,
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
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../../theme';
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

const CATEGORY_META: Record<
  string,
  { label: string; bg: string; fg: string; icon: React.ComponentType<{ size?: number; color?: string }> }
> = {
  all: { label: 'All Notifications', bg: COLORS.paleBlue, fg: COLORS.blue, icon: Bell },
  quest: { label: 'Quest Board', bg: COLORS.softBlue, fg: COLORS.brandBlue, icon: Briefcase },
  task: { label: 'Task Management', bg: COLORS.amberPale, fg: COLORS.warningStrong, icon: CheckSquare },
  messages: { label: 'Messages', bg: COLORS.iceBlue, fg: COLORS.blue, icon: MessageSquare },
  party: { label: 'Party Formation', bg: COLORS.purplePale, fg: COLORS.violet, icon: Users },
  finance: { label: 'Finance', bg: COLORS.greenPale, fg: COLORS.successDark, icon: Wallet },
  verification: { label: 'Verification', bg: COLORS.greenLight, fg: COLORS.greenDark, icon: ShieldCheck },
  rank: { label: 'Rank Progression', bg: COLORS.amberLight, fg: COLORS.orangeBrown, icon: Star },
  guild: { label: 'Guild Hall', bg: COLORS.purplePale, fg: COLORS.violet, icon: Building2 },
  support: { label: 'Help & Support', bg: COLORS.slate100, fg: COLORS.slate700, icon: Headphones },
};

function mapActionUrlToScreen(url: string, userType: string): string | null {
  const path = url.toLowerCase();
  if (path.includes('messages') || path.includes('communication')) return 'Messages';
  if (path.includes('notification')) return 'Notifications';
  if (path.includes('settings')) return 'SettingsHub';
  if (path.includes('help') || path.includes('support')) return 'HelpSupport';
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

/**
 * Notifications screen aligned to Figma node `139:4693` ("Notifications").
 */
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
      messages: items.filter((n) => n.type === 'messages').length,
      support: items.filter((n) => n.type === 'support').length,
      thisWeek: items.filter((n) => n.group !== 'today').length,
      thisMonth: items.length,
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

  const tabCount = (id: string) => {
    if (id === 'all') return counts.total;
    if (id === 'unread') return counts.unread;
    if (id === 'messages') return counts.messages;
    if (id === 'support') return counts.support;
    return 0;
  };

  return (
    <ScreenContainer style={{ backgroundColor: COLORS.figmaBg }}>
      <ScreenHeader
        title="Notifications"
        subtitle="Stay updated on your TechGuild activity."
        onBack={() => navigation.goBack()}
      />

      <View style={styles.filterWrap}>
        {/* Action strip matching Figma 139:4693 */}
        <View style={styles.actionRow}>
          <Pressable onPress={handleMarkAll} style={styles.actionBtn}>
            <CheckCheck size={15} color={COLORS.brandBlue} />
            <Text style={styles.actionBtnText}>Mark all as read</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('NotificationsSetting')}
            style={styles.actionBtn}
          >
            <Settings size={15} color={COLORS.textHeading} />
            <Text style={[styles.actionBtnText, { color: COLORS.textHeading }]}>
              Notification Settings
            </Text>
          </Pressable>
        </View>

        {/* Tinted 4-tile Overview Strip matching Figma 139:4693 */}
        <View style={styles.overviewCard}>
          <Text style={styles.overviewTitle}>Notification Overview</Text>
          <View style={styles.overviewGrid}>
            <View style={[styles.ovTile, { backgroundColor: COLORS.paleBlue }]}>
              <Text style={[styles.ovNum, { color: COLORS.brandBlue }]}>{counts.total}</Text>
              <Text style={styles.ovLabel}>Total</Text>
            </View>
            <View style={[styles.ovTile, { backgroundColor: COLORS.redPale }]}>
              <Text style={[styles.ovNum, { color: COLORS.figmaError }]}>{counts.unread}</Text>
              <Text style={styles.ovLabel}>Unread</Text>
            </View>
            <View style={[styles.ovTile, { backgroundColor: COLORS.softBlue }]}>
              <Text style={[styles.ovNum, { color: COLORS.blueDark }]}>{counts.thisWeek}</Text>
              <Text style={styles.ovLabel}>This Week</Text>
            </View>
            <View style={[styles.ovTile, { backgroundColor: COLORS.greenPale }]}>
              <Text style={[styles.ovNum, { color: COLORS.figmaSuccess }]}>{counts.thisMonth}</Text>
              <Text style={styles.ovLabel}>This Month</Text>
            </View>
          </View>
        </View>

        {/* Pill tabs with counts */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setTab(t.id)}
                style={[styles.pillTab, active && styles.pillTabActive]}
              >
                <Text style={[styles.pillTabText, active && styles.pillTabTextActive]}>
                  {t.label} ({tabCount(t.id)})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Filter by Type */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {categories.map((c) => {
            const meta = CATEGORY_META[c] || CATEGORY_META.all;
            const Icon = meta.icon;
            const selected = category === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                style={[styles.catChip, selected && styles.catChipSelected]}
              >
                {selected ? (
                  <CheckSquare size={14} color={COLORS.brandBlue} />
                ) : (
                  <Square size={14} color={COLORS.textMuted} />
                )}
                <Icon size={13} color={selected ? COLORS.brandBlue : COLORS.slate500} />
                <Text style={[styles.catChipText, selected && { color: COLORS.brandBlue, fontWeight: FONT_WEIGHT.semibold }]}>
                  {meta.label}
                </Text>
              </Pressable>
            );
          })}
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
            <View style={styles.caughtUpCard}>
              <View style={styles.caughtUpBell}>
                <Bell size={28} color={COLORS.white} />
              </View>
              <Text style={styles.caughtUpTitle}>You're all caught up!</Text>
              <Text style={styles.caughtUpSub}>
                We'll notify you about new updates, messages, quest activities and more.
              </Text>
            </View>
          }
          renderSectionHeader={({ section: { title } }) => (
            <Text style={styles.sectionHeader}>{title}</Text>
          )}
          renderItem={({ item }) => {
            const meta = CATEGORY_META[item.type] || CATEGORY_META.all;
            const Icon = meta.icon;
            return (
              <AppCard style={[styles.card, !item.read && styles.unreadCard]}>
                <View style={[styles.catIconBox, { backgroundColor: meta.bg }]}>
                  <Icon size={18} color={meta.fg} />
                </View>
                <Pressable
                  onPress={() => handlePressNotification(item)}
                  onLongPress={() => handleToggleRead(item)}
                  style={{ flex: 1, gap: 3 }}
                >
                  <View style={styles.row}>
                    {!item.read ? <View style={styles.unreadDot} /> : null}
                    <Text style={styles.title} numberOfLines={2}>
                      {item.title}
                    </Text>
                  </View>
                  <Text style={styles.desc} numberOfLines={2}>
                    {item.description}
                  </Text>
                  <View style={styles.metaLine}>
                    <Text style={styles.time}>
                      {item.time || item.group} · {meta.label}
                    </Text>
                    {!item.read ? <StatusBadge label="Unread" tone="primary" /> : null}
                  </View>
                  <View style={styles.itemActions}>
                    {item.actionUrl ? (
                      <Pressable
                        onPress={() => handlePressNotification(item)}
                        style={styles.ctaPill}
                      >
                        <Text style={styles.ctaPillText}>
                          {item.actionLabel || 'View →'}
                        </Text>
                      </Pressable>
                    ) : null}
                    <Pressable
                      onPress={() => handleDelete(item.id)}
                      hitSlop={8}
                      accessibilityLabel="Delete notification"
                      style={styles.trashBtn}
                    >
                      <Trash2 size={15} color={COLORS.textMuted} />
                    </Pressable>
                  </View>
                </Pressable>
              </AppCard>
            );
          }}
        />
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  filterWrap: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: SPACING.smMd,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.smMd,
  },
  actionBtnText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.brandBlue,
  },
  overviewCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    gap: SPACING.sm,
    ...SHADOWS.xs,
  },
  overviewTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
  },
  overviewGrid: {
    flexDirection: 'row',
    gap: SPACING.xsMd,
  },
  ovTile: {
    flex: 1,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.smMd,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
  },
  ovNum: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
  },
  ovLabel: {
    fontSize: FONT_SIZE.micro,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  chipRow: { gap: SPACING.xsMd, paddingVertical: 2 },
  pillTab: {
    paddingHorizontal: SPACING.mdLg,
    paddingVertical: SPACING.xsMd,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.slate100,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  pillTabActive: {
    backgroundColor: COLORS.brandBlue,
    borderColor: COLORS.brandBlue,
  },
  pillTabText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textBody,
  },
  pillTabTextActive: {
    color: COLORS.white,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.smMd,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  catChipSelected: {
    borderColor: COLORS.brandBlue,
    backgroundColor: COLORS.paleBlue,
  },
  catChipText: {
    fontSize: FONT_SIZE.caption,
    color: COLORS.textBody,
  },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl, gap: SPACING.sm },
  sectionHeader: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
    marginTop: SPACING.sm,
    marginBottom: 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginBottom: SPACING.xs,
    padding: SPACING.md,
    borderColor: COLORS.figmaBorderSubtle,
  },
  unreadCard: { borderColor: COLORS.borderBlue, backgroundColor: '#F8FBFF' },
  catIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.brandBlue,
  },
  title: { flex: 1, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.xs, color: COLORS.textBody, lineHeight: 17 },
  metaLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  time: { fontSize: FONT_SIZE.caption, color: COLORS.textSecondary },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xsMd,
  },
  ctaPill: {
    backgroundColor: COLORS.brandBlue,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.md,
  },
  ctaPillText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.semibold,
  },
  trashBtn: {
    padding: 4,
    marginLeft: 'auto',
  },
  caughtUpCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: SPACING.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  caughtUpBell: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
    ...SHADOWS.primaryBtn,
  },
  caughtUpTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
  },
  caughtUpSub: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});

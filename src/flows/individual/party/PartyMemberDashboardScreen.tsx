import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  Avatar,
  Chip,
  DangerButton,
  EmptyState,
  LoadingView,
  NoticeBanner,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../../components';
import { partyApi } from '../../../services/api/modules/partyApi';
import { Party, PartyMember, Quest } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';

const TABS = ['Overview', 'Quests', 'Members', 'Activity'] as const;

export const PartyMemberDashboardScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const [party, setParty] = useState<Party | null>(null);
  const [members, setMembers] = useState<PartyMember[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      let id = route.params?.partyId || '';
      if (!id) {
        const my = await partyApi.getMyParties();
        const list = Array.isArray(my) ? my : my?.parties || my?.data || [];
        id = list[0]?.id || '';
      }
      if (!id) {
        return;
      }
      const [pRes, mRes, qRes] = await Promise.allSettled([
        partyApi.getPartyById(id),
        partyApi.getPartyMembers(id),
        partyApi.getActiveQuests(),
      ]);
      if (pRes.status === 'fulfilled') {
        setParty(pRes.value);
      }
      if (mRes.status === 'fulfilled') {
        const v = mRes.value;
        setMembers(Array.isArray(v) ? v : v.members || v.data || []);
      }
      if (qRes.status === 'fulfilled') {
        const v = qRes.value as { quests?: Quest[]; data?: Quest[] } | Quest[];
        setQuests(Array.isArray(v) ? v : v?.quests || v?.data || []);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [route.params?.partyId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title={party?.name || 'Party Dashboard'}
        subtitle="Member view"
        onBack={() => navigation.goBack()}
      />
      <View style={styles.tabRow}>
        {TABS.map((t) => (
          <Chip key={t} label={t} selected={tab === t} onPress={() => setTab(t)} />
        ))}
      </View>

      {loading ? (
        <LoadingView text="Loading party..." />
      ) : !party ? (
        <View style={styles.body}>
          <EmptyState title="No party found" message="Join a party to collaborate on team quests." />
        </View>
      ) : (
        <View style={styles.body}>
          {tab === 'Overview' ? (
            <>
              <AppCard>
                <Text style={styles.title}>{party.name}</Text>
                <Text style={styles.slug}>@{party.slug}</Text>
                <Text style={styles.desc}>{party.description || 'No description.'}</Text>
              </AppCard>
              <View style={styles.btnRow}>
                <SecondaryButton
                  title="Party Chat"
                  onPress={() => navigation.navigate('MessagesTab')}
                  fullWidth={false}
                  size="sm"
                  style={{ flex: 1 }}
                />
                <DangerButton
                  title="Leave Party"
                  onPress={() =>
                    navigation.navigate('LeaveParty', {
                      partyId: party.id,
                      partyName: party.name,
                      isLead: false,
                    })
                  }
                  fullWidth={false}
                  size="sm"
                  style={{ flex: 1 }}
                />
              </View>
            </>
          ) : null}

          {tab === 'Quests' ? (
            quests.length === 0 ? (
              <EmptyState title="No active party quests" message="Assigned quests will show up here." />
            ) : (
              quests.map((q) => (
                <AppCard key={q.id}>
                  <Text style={styles.memberName}>{q.title}</Text>
                  <Text style={styles.muted}>{q.status || 'active'}</Text>
                </AppCard>
              ))
            )
          ) : null}

          {tab === 'Members' ? (
            <AppCard>
              {members.map((m) => (
                <View key={m.id} style={styles.memberRow}>
                  <Avatar name={m.name || m.display_name || m.email} uri={m.avatar_url} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{m.name || m.display_name || m.email || 'Member'}</Text>
                    <Text style={styles.muted}>{m.role || 'member'}</Text>
                  </View>
                </View>
              ))}
            </AppCard>
          ) : null}

          {tab === 'Activity' ? (
            <NoticeBanner
              tone="info"
              message="Party activity feed is not integrated in the backend API yet."
            />
          ) : null}
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  tabRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd, padding: SPACING.lg, paddingBottom: 0 },
  body: { padding: SPACING.lg, gap: SPACING.md },
  title: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  slug: { fontSize: FONT_SIZE.xs, color: COLORS.brandBlue, marginTop: 2 },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, marginTop: SPACING.sm },
  btnRow: { flexDirection: 'row', gap: SPACING.md },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.xsMd },
  memberName: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  muted: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
});

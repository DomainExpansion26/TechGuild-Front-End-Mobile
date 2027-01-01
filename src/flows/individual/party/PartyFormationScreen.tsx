import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Users, PlusCircle, Search, Layers } from 'lucide-react-native';
import {
  AppCard,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SearchBar,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
} from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { partyApi } from '../../../services/api/modules/partyApi';
import { Party, PartyMember } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';

export const PartyFormationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [myParty, setMyParty] = useState<Party | null>(null);
  const [isLead, setIsLead] = useState(false);
  const [query, setQuery] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const res = await partyApi.getMyParties();
      const list = Array.isArray(res)
        ? res
        : Array.isArray((res as { parties?: Party[] })?.parties)
        ? (res as { parties: Party[] }).parties
        : Array.isArray((res as { data?: Party[] })?.data)
        ? (res as { data: Party[] }).data
        : [];
      const first = list[0] || null;
      setMyParty(first);

      if (first?.id) {
        const myId = String(user?.user_id || user?.id || '');
        if (first.leader_id && myId && String(first.leader_id) === myId) {
          setIsLead(true);
        } else {
          const mRes = await partyApi.getPartyMembers(first.id).catch(() => []);
          const members = Array.isArray(mRes)
            ? mRes
            : Array.isArray((mRes as { members?: PartyMember[] })?.members)
            ? (mRes as { members: PartyMember[] }).members
            : [];
          const me = members.find((m) => String(m.user_id || m.id) === myId);
          setIsLead(/(lead|leader|owner|admin)/i.test(me?.role || ''));
        }
      }
    } catch {
      setMyParty(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id, user?.user_id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title="Party Formation"
        subtitle="Team up on bigger quests"
        onBack={() => navigation.goBack()}
      />

      {loading ? (
        <LoadingView text="Checking your party..." />
      ) : (
        <View style={styles.body}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search parties by name or skill..."
            onSubmitEditing={() => navigation.navigate('JoinPartyBrowse', { search: query.trim() })}
          />

          {myParty ? (
            <AppCard style={styles.activeParty}>
              <View style={styles.partyTop}>
                <Users size={22} color={COLORS.brandBlue} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.partyName}>{myParty.name}</Text>
                  <Text style={styles.partySlug}>@{myParty.slug || 'party'}</Text>
                </View>
                <StatusBadge label={isLead ? 'Lead' : 'Member'} tone={isLead ? 'primary' : 'success'} />
              </View>
              <PrimaryButton
                title={isLead ? 'Open Party Lead Dashboard' : 'Open Member Dashboard'}
                onPress={() =>
                  navigation.navigate(isLead ? 'PartyLeadDashboard' : 'PartyMemberDashboard', {
                    partyId: myParty.id,
                  })
                }
                style={{ marginTop: SPACING.md }}
              />
            </AppCard>
          ) : (
            <AppCard style={{ gap: SPACING.md }}>
              <Text style={styles.heroTitle}>Collaborate like a studio</Text>
              <Text style={styles.heroSub}>
                Create a specialized party to pitch on multi-skill quests, share milestones, and grow collective trust rank.
              </Text>
              <PrimaryButton
                title="Create a Party"
                icon={<PlusCircle size={18} color={COLORS.white} />}
                onPress={() => navigation.navigate('CreateParty')}
              />
              <SecondaryButton
                title="Browse & Join Parties"
                icon={<Search size={18} color={COLORS.brandBlue} />}
                onPress={() => navigation.navigate('JoinPartyBrowse')}
              />
            </AppCard>
          )}

          <SectionHeader title="More Party Actions" />
          <View style={styles.grid}>
            <SecondaryButton
              title="Applied Parties"
              onPress={() => navigation.navigate('AppliedParties')}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
            <SecondaryButton
              title="Legacy Teams"
              icon={<Layers size={15} color={COLORS.brandBlue} />}
              onPress={() => navigation.navigate('LegacyTeams')}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  activeParty: { backgroundColor: COLORS.iceBlue, borderColor: COLORS.borderBlue },
  partyTop: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  partyName: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.deepNavy },
  partySlug: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  heroTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  heroSub: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  grid: { flexDirection: 'row', gap: SPACING.md },
});

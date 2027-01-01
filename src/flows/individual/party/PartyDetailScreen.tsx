import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, XCircle } from 'lucide-react-native';
import {
  AppCard,
  Avatar,
  Chip,
  ErrorState,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
} from '../../../components';
import { partyApi } from '../../../services/api/modules/partyApi';
import { profileApi } from '../../../services/api/modules/profileApi';
import { verificationApi } from '../../../services/api/modules/verificationApi';
import { Party, PartyMember, PartyPortfolioItem, PartySkillItem } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { getErrorMessage } from '../../../utils';

export const PartyDetailScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const partyId: string = route.params.partyId;
  const [party, setParty] = useState<Party | null>(null);
  const [members, setMembers] = useState<PartyMember[]>([]);
  const [skills, setSkills] = useState<PartySkillItem[]>([]);
  const [portfolio, setPortfolio] = useState<PartyPortfolioItem[]>([]);
  const [eligibility, setEligibility] = useState({ profile: false, verified: false, portfolio: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [pRes, mRes, sRes, pfRes, meRes, verRes] = await Promise.allSettled([
          partyApi.getPartyById(partyId),
          partyApi.getPartyMembers(partyId),
          partyApi.getPartySkills(partyId),
          partyApi.getPartyPortfolio(partyId),
          profileApi.getMyProfile(),
          verificationApi.getStatus(),
        ]);

        if (pRes.status === 'fulfilled') {
          setParty(pRes.value);
        } else {
          setError(getErrorMessage(pRes.reason, 'Could not load party details.'));
        }
        if (mRes.status === 'fulfilled') {
          const v = mRes.value;
          setMembers(Array.isArray(v) ? v : v.members || v.data || []);
        }
        if (sRes.status === 'fulfilled') {
          const v = sRes.value;
          setSkills(Array.isArray(v) ? v : v.skills || v.data || []);
        }
        if (pfRes.status === 'fulfilled') {
          const v = pfRes.value;
          setPortfolio(Array.isArray(v) ? v : v.portfolio || v.data || []);
        }
        if (meRes.status === 'fulfilled') {
          const ind = meRes.value.individual;
          setEligibility((prev) => ({
            ...prev,
            profile: Boolean(ind?.headline && ind?.bio),
            portfolio: Boolean(ind?.portfolio_url),
          }));
        }
        if (verRes.status === 'fulfilled') {
          const st = (verRes.value.status || verRes.value.verification_status || '').toLowerCase();
          setEligibility((prev) => ({
            ...prev,
            verified: Boolean(verRes.value.is_verified || st === 'verified' || st === 'approved'),
          }));
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [partyId]);

  const CheckRow = ({ label, ok }: { label: string; ok: boolean }) => (
    <View style={styles.checkRow}>
      {ok ? (
        <CheckCircle2 size={16} color={COLORS.success} />
      ) : (
        <XCircle size={16} color={COLORS.textMuted} />
      )}
      <Text style={styles.checkText}>{label}</Text>
    </View>
  );

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Party Details" onBack={() => navigation.goBack()} />
      {loading ? (
        <LoadingView text="Loading party..." />
      ) : error || !party ? (
        <View style={{ padding: SPACING.lg }}>
          <ErrorState message={error || 'Party not found.'} onRetry={() => navigation.goBack()} />
        </View>
      ) : (
        <View style={styles.body}>
          <AppCard>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{party.name}</Text>
                <Text style={styles.slug}>@{party.slug || 'party'}</Text>
              </View>
              {party.is_hiring ? <StatusBadge label="Hiring" tone="success" /> : null}
            </View>
            <Text style={styles.desc}>{party.description || 'No description provided.'}</Text>
          </AppCard>

          <AppCard>
            <Text style={styles.sectionTitle}>Eligibility Checklist</Text>
            <CheckRow label="Profile Completed" ok={eligibility.profile} />
            <CheckRow label="Identity Verified (KYC)" ok={eligibility.verified} />
            <CheckRow label="Portfolio Link Added" ok={eligibility.portfolio} />
          </AppCard>

          {skills.length > 0 ? (
            <AppCard>
              <Text style={styles.sectionTitle}>Skills</Text>
              <View style={styles.chipWrap}>
                {skills.map((s) => (
                  <Chip key={s.id} label={s.skill_name} selected />
                ))}
              </View>
            </AppCard>
          ) : null}

          <AppCard>
            <Text style={styles.sectionTitle}>Members ({members.length})</Text>
            {members.length === 0 ? (
              <Text style={styles.muted}>No members listed yet.</Text>
            ) : (
              members.map((m) => (
                <View key={m.id} style={styles.memberRow}>
                  <Avatar name={m.name || m.display_name || m.email} uri={m.avatar_url} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{m.name || m.display_name || m.email || 'Member'}</Text>
                    <Text style={styles.muted}>{m.role || 'member'}</Text>
                  </View>
                </View>
              ))
            )}
          </AppCard>

          {portfolio.length > 0 ? (
            <AppCard>
              <Text style={styles.sectionTitle}>Portfolio ({portfolio.length})</Text>
              {portfolio.map((item) => (
                <View key={item.id} style={{ marginTop: SPACING.sm }}>
                  <Text style={styles.memberName}>{item.title}</Text>
                  {item.description ? <Text style={styles.muted}>{item.description}</Text> : null}
                </View>
              ))}
            </AppCard>
          ) : null}

          <PrimaryButton
            title="Request to Join Party"
            onPress={() =>
              navigation.navigate('RequestJoinParty', { partyId: party.id, partyName: party.name })
            }
          />
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  title: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  slug: { fontSize: FONT_SIZE.xs, color: COLORS.brandBlue, marginTop: 2 },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20, marginTop: SPACING.sm },
  sectionTitle: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginBottom: SPACING.sm },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingVertical: 4 },
  checkText: { fontSize: FONT_SIZE.sm, color: COLORS.textBody },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.xsMd },
  memberName: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  muted: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
});

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  EmptyState,
  NoticeBanner,
  ScreenContainer,
  ScreenHeader,
  SectionHeader,
} from '../../../components';
import { partyApi } from '../../../services/api/modules/partyApi';
import { Party } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';

export const AppliedPartiesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [recommended, setRecommended] = useState<Party[]>([]);

  useEffect(() => {
    partyApi
      .getAvailableParties({ page: 1, limit: 3 })
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.parties || res?.data || [];
        setRecommended(list);
      })
      .catch(() => undefined);
  }, []);

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Applied Parties" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <NoticeBanner
          tone="info"
          message="Party application and invitee inbox tracking is not available in the backend API yet."
        />
        <EmptyState
          title="No tracked applications"
          message="Explore open parties below while the invitations inbox endpoint is finalized."
          actionLabel="Browse All Parties"
          onAction={() => navigation.navigate('JoinPartyBrowse')}
        />
        {recommended.length > 0 ? (
          <>
            <SectionHeader title="Recommended Parties" />
            {recommended.map((p) => (
              <AppCard
                key={p.id}
                onPress={() => navigation.navigate('PartyDetail', { partyId: p.id })}
              >
                <Text style={styles.name}>{p.name}</Text>
                <Text style={styles.desc} numberOfLines={2}>
                  {p.description || `@${p.slug}`}
                </Text>
              </AppCard>
            ))}
          </>
        ) : null}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  name: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 4 },
});

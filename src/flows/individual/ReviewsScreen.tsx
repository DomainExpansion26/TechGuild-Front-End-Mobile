import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { EmptyState, NoticeBanner, ScreenContainer, ScreenHeader } from '../../components';
import { COLORS, SPACING } from '../../theme';

export const ReviewsScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <ScreenContainer scroll>
    <ScreenHeader title="Reviews & Feedback" onBack={() => navigation.goBack()} />
    <View style={styles.body}>
      <NoticeBanner
        tone="info"
        message="Client reviews endpoint is not yet exposed by the backend API. Completed quest feedback will appear here once enabled."
      />
      <EmptyState
        title="No client feedback yet"
        message="Complete quests on time and delight clients to earn verified reviews and Trust Points."
        icon={<Star size={28} color={COLORS.warning} />}
        actionLabel="Browse Quests"
        onAction={() => navigation.navigate('QuestBoardTab')}
      />
    </View>
  </ScreenContainer>
);

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
});

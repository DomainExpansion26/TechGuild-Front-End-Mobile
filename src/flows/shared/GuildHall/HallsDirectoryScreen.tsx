import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppCard, NoticeBanner, ScreenContainer, ScreenHeader, SecondaryButton } from '../../../components';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';

const HALLS = [
  { id: 'ai-builders', name: 'AI Builders Hall', desc: 'LLMs, agents, automation, and ML engineering.' },
  { id: 'mobile-craft', name: 'Mobile Craft Hall', desc: 'React Native, iOS, Android, and performance.' },
  { id: 'design-systems', name: 'Design Systems Hall', desc: 'UI/UX, Figma tokens, and accessibility.' },
  { id: 'founders-clients', name: 'Founders & Clients Hall', desc: 'Scoping quests, hiring tips, and milestone reviews.' },
];

export const HallsDirectoryScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [joined, setJoined] = useState<string[]>([]);

  const toggle = (id: string) => {
    setJoined((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Halls Directory" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <NoticeBanner
          tone="info"
          message="Hall directory membership is session-preview only; matching backend API endpoints are pending."
        />
        {HALLS.map((hall) => {
          const isJoined = joined.includes(hall.id);
          return (
            <AppCard key={hall.id} style={{ gap: SPACING.sm }}>
              <Text style={styles.title}>{hall.name}</Text>
              <Text style={styles.desc}>{hall.desc}</Text>
              <SecondaryButton
                title={isJoined ? 'Joined (Preview)' : 'Join Hall'}
                size="sm"
                fullWidth={false}
                onPress={() => toggle(hall.id)}
              />
            </AppCard>
          );
        })}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  title: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, lineHeight: 18 },
});

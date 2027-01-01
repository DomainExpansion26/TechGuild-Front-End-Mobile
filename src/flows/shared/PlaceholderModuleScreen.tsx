import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Construction } from 'lucide-react-native';
import { EmptyState, NoticeBanner, ScreenContainer, ScreenHeader } from '../../components';
import { COLORS, SPACING } from '../../theme';

export const PlaceholderModuleScreen: React.FC<{
  navigation: any;
  title: string;
  subtitle?: string;
  moduleNote: string;
  showMenu?: boolean;
}> = ({ navigation, title, subtitle, moduleNote, showMenu = false }) => (
  <ScreenContainer scroll>
    <ScreenHeader
      title={title}
      subtitle={subtitle}
      onMenu={showMenu ? () => navigation.getParent?.()?.openDrawer?.() : undefined}
      onBack={!showMenu && navigation.canGoBack?.() ? () => navigation.goBack() : undefined}
    />
    <View style={styles.body}>
      <NoticeBanner
        tone="info"
        title="Pending Website & Backend Implementation"
        message={moduleNote}
      />
      <EmptyState
        title={`${title} — Pending`}
        message="This module is currently a placeholder stub on the existing TechGuild website. No business logic has been invented on mobile."
        icon={<Construction size={28} color={COLORS.brandBlue} />}
      />
    </View>
  </ScreenContainer>
);

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
});

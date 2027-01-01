import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Bell, Building2, Settings } from 'lucide-react-native';
import {
  AppCard,
  IconButton,
  NoticeBanner,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';

export const AgencyDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, role } = useAuth();
  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Agency Dashboard"
        subtitle={role === 'agency_admin' ? 'Agency Admin' : 'Agency'}
        onMenu={() => navigation.getParent?.()?.openDrawer?.()}
        right={
          <IconButton
            icon={<Bell size={22} color={COLORS.textHeading} />}
            onPress={() => navigation.navigate('Notifications')}
            accessibilityLabel="Notifications"
          />
        }
      />
      <View style={styles.body}>
        <AppCard style={{ gap: SPACING.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.sm }}>
            <Building2 size={24} color={COLORS.brandBlue} />
            <Text style={styles.title}>{user?.name || user?.email || 'Agency Account'}</Text>
          </View>
          <Text style={styles.sub}>Role: {role}</Text>
        </AppCard>
        <NoticeBanner
          tone="info"
          title="Agency Modules Status"
          message="Agency Dashboard, Projects, Clients, Team, Payments, and Reports are currently placeholder stubs on the existing TechGuild website. Navigation is preserved so modules can be plugged in once website/backend logic ships."
        />
        <SecondaryButton
          title="Open Account Settings"
          icon={<Settings size={16} color={COLORS.brandBlue} />}
          onPress={() => navigation.navigate('SettingsHub')}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  title: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, flex: 1 },
  sub: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
});

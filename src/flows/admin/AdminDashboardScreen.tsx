import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Bell, ShieldCheck, IndianRupee, Settings } from 'lucide-react-native';
import {
  AppCard,
  IconButton,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../components';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';

export const AdminDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <ScreenContainer scroll>
    <ScreenHeader
      title="Admin Dashboard"
      subtitle="Platform governance"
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
      <AppCard style={{ gap: SPACING.md }}>
        <Text style={styles.title}>Operational Tools</Text>
        <PrimaryButton
          title="Payments Escrow Ledger"
          icon={<IndianRupee size={18} color={COLORS.white} />}
          onPress={() => navigation.navigate('AdminEscrowLedger')}
        />
        <PrimaryButton
          title="KYC Verification Queue"
          icon={<ShieldCheck size={18} color={COLORS.white} />}
          onPress={() => navigation.navigate('AdminVerificationQueue')}
        />
        <SecondaryButton
          title="Admin Settings"
          icon={<Settings size={16} color={COLORS.brandBlue} />}
          onPress={() => navigation.navigate('SettingsHub')}
        />
      </AppCard>
      <NoticeBanner
        tone="info"
        title="Placeholder Admin Pages"
        message="Users, Agencies, Clients, Freelancers, Projects, Reports, Analytics, and CMS are placeholder stubs in the existing website and are preserved with honest pending status."
      />
    </View>
  </ScreenContainer>
);

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  title: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
});

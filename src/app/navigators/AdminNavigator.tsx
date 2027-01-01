import React from 'react';
import { View } from 'react-native';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  BarChart3,
  Building2,
  Files,
  IndianRupee,
  LayoutDashboard,
  NotebookText,
  Settings,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react-native';
import { BrandLogo } from '../../components';
import { COLORS, SPACING } from '../../theme';
import { AdminDashboardScreen } from '../../flows/admin/AdminDashboardScreen';
import { AdminEscrowLedgerScreen } from '../../flows/admin/AdminEscrowLedgerScreen';
import { AdminVerificationQueueScreen } from '../../flows/admin/AdminVerificationQueueScreen';
import { PlaceholderModuleScreen } from '../../flows/shared/PlaceholderModuleScreen';
import { NotificationsScreen } from '../../flows/shared/Notifications/NotificationsScreen';
import { SettingsHubScreen } from '../../flows/shared/Settings/SettingsHubScreen';
import { AccountSecurityScreen } from '../../flows/shared/Settings/AccountSecurityScreen';
import { TwoFactorSetupScreen } from '../../flows/shared/Settings/TwoFactorSetupScreen';
import { NotificationsSettingScreen } from '../../flows/shared/Settings/NotificationsSettingScreen';
import { PrivacySettingScreen } from '../../flows/shared/Settings/PrivacySettingScreen';
import { DeactivateAccountScreen } from '../../flows/shared/Settings/DeactivateAccountScreen';
import { SignOutConfirmScreen } from '../../flows/shared/Settings/SignOutConfirmScreen';
import { HelpSupportScreen } from '../../flows/shared/HelpSupportScreen';
import { LegalInfoScreen } from '../../flows/auth/LegalInfoScreen';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

const makePlaceholder = (title: string) => (props: any) => (
  <PlaceholderModuleScreen
    {...props}
    title={title}
    subtitle="Admin module"
    showMenu
    moduleNote={`Admin "${title}" is a placeholder stub on the existing website (zero APIs wired).`}
  />
);

const AdminUsers = makePlaceholder('Users');
const AdminAgencies = makePlaceholder('Agencies');
const AdminClients = makePlaceholder('Clients');
const AdminFreelancers = makePlaceholder('Freelancers');
const AdminProjects = makePlaceholder('Projects');
const AdminReports = makePlaceholder('Reports');
const AdminAnalytics = makePlaceholder('Analytics');
const AdminCms = makePlaceholder('CMS');

const AdminStack: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
    <Stack.Screen name="AdminUsers" component={AdminUsers} />
    <Stack.Screen name="AdminAgencies" component={AdminAgencies} />
    <Stack.Screen name="AdminClients" component={AdminClients} />
    <Stack.Screen name="AdminFreelancers" component={AdminFreelancers} />
    <Stack.Screen name="AdminProjects" component={AdminProjects} />
    <Stack.Screen name="AdminEscrowLedger" component={AdminEscrowLedgerScreen} />
    <Stack.Screen name="AdminVerificationQueue" component={AdminVerificationQueueScreen} />
    <Stack.Screen name="AdminReports" component={AdminReports} />
    <Stack.Screen name="AdminAnalytics" component={AdminAnalytics} />
    <Stack.Screen name="AdminCms" component={AdminCms} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
    <Stack.Screen name="SettingsHub" component={SettingsHubScreen} />
    <Stack.Screen name="AccountSecurity" component={AccountSecurityScreen} />
    <Stack.Screen name="TwoFactorSetup" component={TwoFactorSetupScreen} />
    <Stack.Screen name="NotificationsSetting" component={NotificationsSettingScreen} />
    <Stack.Screen name="PrivacySetting" component={PrivacySettingScreen} />
    <Stack.Screen name="DeactivateAccount" component={DeactivateAccountScreen} />
    <Stack.Screen name="SignOutConfirm" component={SignOutConfirmScreen} />
    <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
    <Stack.Screen name="LegalInfo" component={LegalInfoScreen} />
  </Stack.Navigator>
);

const AdminDrawerContent = (props: any) => {
  const go = (screen: string) => {
    props.navigation.closeDrawer();
    props.navigation.navigate('AdminHome', { screen });
  };
  return (
    <DrawerContentScrollView {...props}>
      <View style={{ padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.borderSoft, marginBottom: SPACING.sm }}>
        <BrandLogo size={26} />
      </View>
      <DrawerItem label="Dashboard" icon={({ color }) => <LayoutDashboard size={18} color={color} />} onPress={() => go('AdminDashboard')} />
      <DrawerItem label="Escrow Ledger" icon={({ color }) => <IndianRupee size={18} color={color} />} onPress={() => go('AdminEscrowLedger')} />
      <DrawerItem label="KYC Queue" icon={({ color }) => <ShieldCheck size={18} color={color} />} onPress={() => go('AdminVerificationQueue')} />
      <DrawerItem label="Users" icon={({ color }) => <User size={18} color={color} />} onPress={() => go('AdminUsers')} />
      <DrawerItem label="Agencies" icon={({ color }) => <Building2 size={18} color={color} />} onPress={() => go('AdminAgencies')} />
      <DrawerItem label="Clients" icon={({ color }) => <Files size={18} color={color} />} onPress={() => go('AdminClients')} />
      <DrawerItem label="Freelancers" icon={({ color }) => <Users size={18} color={color} />} onPress={() => go('AdminFreelancers')} />
      <DrawerItem label="Projects" icon={({ color }) => <Files size={18} color={color} />} onPress={() => go('AdminProjects')} />
      <DrawerItem label="Reports" icon={({ color }) => <BarChart3 size={18} color={color} />} onPress={() => go('AdminReports')} />
      <DrawerItem label="Analytics" icon={({ color }) => <BarChart3 size={18} color={color} />} onPress={() => go('AdminAnalytics')} />
      <DrawerItem label="CMS" icon={({ color }) => <NotebookText size={18} color={color} />} onPress={() => go('AdminCms')} />
      <DrawerItem label="Settings" icon={({ color }) => <Settings size={18} color={color} />} onPress={() => go('SettingsHub')} />
    </DrawerContentScrollView>
  );
};

export const AdminNavigator: React.FC = () => (
  <Drawer.Navigator
    screenOptions={{ headerShown: false, drawerActiveTintColor: COLORS.brandBlue }}
    drawerContent={(props) => <AdminDrawerContent {...props} />}
  >
    <Drawer.Screen name="AdminHome" component={AdminStack} />
  </Drawer.Navigator>
);

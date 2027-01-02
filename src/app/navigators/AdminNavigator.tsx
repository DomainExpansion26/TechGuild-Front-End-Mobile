import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  BarChart3,
  Bell,
  Building2,
  Files,
  HelpCircle,
  IndianRupee,
  LayoutDashboard,
  NotebookText,
  Settings,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react-native';
import { FigmaDrawerItem, FigmaNavDrawer } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../theme';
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

const ADMIN_DRAWER_ITEMS: FigmaDrawerItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, target: 'AdminDashboard' },
  { label: 'Escrow Ledger', icon: IndianRupee, target: 'AdminEscrowLedger' },
  { label: 'KYC Queue', icon: ShieldCheck, target: 'AdminVerificationQueue' },
  { label: 'Users', icon: User, target: 'AdminUsers' },
  { label: 'Agencies', icon: Building2, target: 'AdminAgencies' },
  { label: 'Clients', icon: Files, target: 'AdminClients' },
  { label: 'Freelancers', icon: Users, target: 'AdminFreelancers' },
  { label: 'Projects', icon: Files, target: 'AdminProjects' },
  { label: 'Reports', icon: BarChart3, target: 'AdminReports' },
  { label: 'Analytics', icon: BarChart3, target: 'AdminAnalytics' },
  { label: 'CMS', icon: NotebookText, target: 'AdminCms' },
  { label: 'Notifications', icon: Bell, target: 'Notifications' },
  { label: 'Settings', icon: Settings, target: 'SettingsHub' },
  { label: 'Help & Support', icon: HelpCircle, target: 'HelpSupport' },
];

const AdminDrawerContent = (props: any) => {
  const { user } = useAuth();
  const homeRoute = props.state?.routes?.[0];
  const nestedState = homeRoute?.state;
  const activeStackRoute =
    nestedState && Array.isArray(nestedState.routes)
      ? nestedState.routes[nestedState.index ?? 0]?.name
      : 'AdminDashboard';

  const displayName = user?.name || user?.email || 'Admin';
  const go = (screen: string) => {
    props.navigation.closeDrawer();
    props.navigation.navigate('AdminHome', { screen });
  };

  return (
    <FigmaNavDrawer
      items={ADMIN_DRAWER_ITEMS}
      activeRoute={activeStackRoute || 'AdminDashboard'}
      userName={displayName}
      userRole="Administrator"
      onNavigate={go}
      onClose={() => props.navigation.closeDrawer()}
      onPressProfile={() => go('SettingsHub')}
    />
  );
};

export const AdminNavigator: React.FC = () => (
  <Drawer.Navigator
    screenOptions={{
      headerShown: false,
      drawerActiveTintColor: COLORS.blue,
      drawerStyle: { width: 320, backgroundColor: COLORS.white },
    }}
    drawerContent={(props) => <AdminDrawerContent {...props} />}
  >
    <Drawer.Screen name="AdminHome" component={AdminStack} />
  </Drawer.Navigator>
);

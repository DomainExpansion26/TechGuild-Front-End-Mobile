import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  BarChart3,
  Bell,
  Building2,
  ClipboardCheck,
  Compass,
  CreditCard,
  FileText,
  HelpCircle,
  IndianRupee,
  LayoutDashboard,
  MessageSquare,
  MoreHorizontal,
  NotebookText,
  Settings,
  ShieldCheck,
  User,
} from 'lucide-react-native';
import { FigmaDrawerItem, FigmaNavDrawer } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONT_SIZE } from '../../theme';

import { ClientDashboardScreen } from '../../flows/client/ClientDashboardScreen';
import { ClientProfileScreen } from '../../flows/client/ClientProfileScreen';
import { ClientProfileWizardScreen } from '../../flows/client/ClientProfileWizardScreen';
import { ClientQuestBoardScreen } from '../../flows/client/ClientQuestBoardScreen';
import { ClientActiveQuestsScreen } from '../../flows/client/ClientActiveQuestsScreen';
import { CreateQuestWizardScreen } from '../../flows/client/CreateQuestWizardScreen';
import { ClientQuestDetailScreen } from '../../flows/client/ClientQuestDetailScreen';
import { ClientApplicationsScreen } from '../../flows/client/ClientApplicationsScreen';
import { ClientTasksScreen } from '../../flows/client/ClientTasksScreen';
import { ClientQuestDashboardScreen } from '../../flows/client/ClientQuestDashboardScreen';
import { CompanyReputationScreen } from '../../flows/client/CompanyReputationScreen';
import { ClientFinanceScreen } from '../../flows/client/ClientFinanceScreen';
import { VerificationHubScreen } from '../../flows/client/VerificationHubScreen';
import { BusinessVerificationScreen } from '../../flows/client/BusinessVerificationScreen';
import { IndividualVerificationScreen } from '../../flows/individual/IndividualVerificationScreen';

import { MessagesScreen } from '../../flows/shared/Chat/MessagesScreen';
import { ChatRoomScreen } from '../../flows/shared/Chat/ChatRoomScreen';
import { GuildHallScreen } from '../../flows/shared/GuildHall/GuildHallScreen';
import { PostCommentsScreen } from '../../flows/shared/GuildHall/PostCommentsScreen';
import { HallsDirectoryScreen } from '../../flows/shared/GuildHall/HallsDirectoryScreen';
import { NotificationsScreen } from '../../flows/shared/Notifications/NotificationsScreen';
import { SubscriptionScreen } from '../../flows/shared/Subscription/SubscriptionScreen';
import { SettingsHubScreen } from '../../flows/shared/Settings/SettingsHubScreen';
import { AccountSecurityScreen } from '../../flows/shared/Settings/AccountSecurityScreen';
import { TwoFactorSetupScreen } from '../../flows/shared/Settings/TwoFactorSetupScreen';
import { NotificationsSettingScreen } from '../../flows/shared/Settings/NotificationsSettingScreen';
import { PrivacySettingScreen } from '../../flows/shared/Settings/PrivacySettingScreen';
import { DeactivateAccountScreen } from '../../flows/shared/Settings/DeactivateAccountScreen';
import { SignOutConfirmScreen } from '../../flows/shared/Settings/SignOutConfirmScreen';
import { BillingPaymentsScreen } from '../../flows/shared/Finance/BillingPaymentsScreen';
import { TransactionDetailScreen } from '../../flows/shared/Finance/TransactionDetailScreen';
import { HelpSupportScreen } from '../../flows/shared/HelpSupportScreen';
import { LegalInfoScreen } from '../../flows/auth/LegalInfoScreen';
import { MenuEntry, RoleMoreScreen } from '../../flows/shared/RoleMoreScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

const MORE_ENTRIES: MenuEntry[] = [
  { label: 'Company Profile', desc: 'Organization & hiring preferences', icon: User, target: 'ClientProfile' },
  { label: 'Active Quests', desc: 'Monitor hired quests & milestones', icon: NotebookText, target: 'ClientActiveQuests' },
  { label: 'Applications', desc: 'Review & accept proposals', icon: FileText, target: 'ClientApplications' },
  { label: 'Analytics & Reputation', desc: 'Trust score & verification', icon: BarChart3, target: 'CompanyReputation' },
  { label: 'Finance & Escrow', desc: 'Razorpay funding, release & refunds', icon: IndianRupee, target: 'ClientFinance' },
  { label: 'Guild Hall', desc: 'Community feed & polls', icon: Building2, target: 'GuildHall' },
  { label: 'Subscription (Preview)', desc: 'Plans & add-ons preview', icon: CreditCard, target: 'Subscription' },
  { label: 'Verification Hub', desc: 'Business & individual KYC', icon: ShieldCheck, target: 'VerificationHub' },
  { label: 'Notifications', desc: 'Recent alerts & updates', icon: Bell, target: 'Notifications' },
  { label: 'Settings', desc: 'Security, 2FA, billing & sign out', icon: Settings, target: 'SettingsHub' },
  { label: 'Help & Support', desc: 'FAQs & contact options', icon: HelpCircle, target: 'HelpSupport' },
];

const DRAWER_PRIMARY_ITEMS: FigmaDrawerItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, target: 'ClientTabs', params: { screen: 'DashboardTab' } },
  { label: 'Company Profile', icon: User, target: 'ClientProfile' },
  { label: 'Quest Board', icon: Compass, target: 'ClientTabs', params: { screen: 'QuestBoardTab' } },
  { label: 'Applications', icon: FileText, target: 'ClientApplications' },
  { label: 'Active Quests', icon: ClipboardCheck, target: 'ClientActiveQuests' },
  { label: 'Analytics & Reputation', icon: BarChart3, target: 'CompanyReputation' },
  { label: 'Verification Hub', icon: ShieldCheck, target: 'VerificationHub' },
  { label: 'Finance & Escrow', icon: IndianRupee, target: 'ClientFinance' },
  { label: 'Notifications', icon: Bell, target: 'Notifications' },
  { label: 'Settings', icon: Settings, target: 'SettingsHub' },
  { label: 'Help & Support', icon: HelpCircle, target: 'HelpSupport' },
];

const DRAWER_SECONDARY_ITEMS: FigmaDrawerItem[] = [
  { label: 'Guild Hall', icon: Building2, target: 'GuildHall' },
  { label: 'Subscription (Preview)', icon: CreditCard, target: 'Subscription' },
];

const ClientMoreScreen = (props: any) => (
  <RoleMoreScreen {...props} title="More" entries={MORE_ENTRIES} />
);

const ClientTabs: React.FC = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: COLORS.blue,
      tabBarInactiveTintColor: COLORS.textSecondary,
      tabBarLabelStyle: { fontSize: FONT_SIZE.micro, fontWeight: '600' },
      tabBarStyle: { backgroundColor: COLORS.white, borderTopColor: COLORS.borderSoft },
    }}
  >
    <Tab.Screen
      name="DashboardTab"
      component={ClientDashboardScreen}
      options={{ tabBarLabel: 'Dashboard', tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} /> }}
    />
    <Tab.Screen
      name="QuestBoardTab"
      component={ClientQuestBoardScreen}
      options={{ tabBarLabel: 'Quests', tabBarIcon: ({ color, size }) => <Compass size={size} color={color} /> }}
    />
    <Tab.Screen
      name="MessagesTab"
      component={MessagesScreen}
      options={{ tabBarLabel: 'Messages', tabBarIcon: ({ color, size }) => <MessageSquare size={size} color={color} /> }}
    />
    <Tab.Screen
      name="TasksTab"
      component={ClientTasksScreen}
      options={{ tabBarLabel: 'Tasks', tabBarIcon: ({ color, size }) => <NotebookText size={size} color={color} /> }}
    />
    <Tab.Screen
      name="MoreTab"
      component={ClientMoreScreen}
      options={{ tabBarLabel: 'More', tabBarIcon: ({ color, size }) => <MoreHorizontal size={size} color={color} /> }}
    />
  </Tab.Navigator>
);

const ClientStack: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ClientTabs" component={ClientTabs} />
    <Stack.Screen name="ClientProfile" component={ClientProfileScreen} />
    <Stack.Screen name="ClientProfileWizard" component={ClientProfileWizardScreen} />
    <Stack.Screen name="CreateQuestWizard" component={CreateQuestWizardScreen} />
    <Stack.Screen name="ClientActiveQuests" component={ClientActiveQuestsScreen} />
    <Stack.Screen name="ClientQuestDetail" component={ClientQuestDetailScreen} />
    <Stack.Screen name="ClientApplications" component={ClientApplicationsScreen} />
    <Stack.Screen name="ClientQuestDashboard" component={ClientQuestDashboardScreen} />
    <Stack.Screen name="CompanyReputation" component={CompanyReputationScreen} />
    <Stack.Screen name="ClientFinance" component={ClientFinanceScreen} />
    <Stack.Screen name="VerificationHub" component={VerificationHubScreen} />
    <Stack.Screen name="BusinessVerification" component={BusinessVerificationScreen} />
    <Stack.Screen name="IndividualVerification" component={IndividualVerificationScreen} />
    <Stack.Screen name="Messages" component={MessagesScreen} />
    <Stack.Screen name="ChatRoom" component={ChatRoomScreen} />
    <Stack.Screen name="GuildHall" component={GuildHallScreen} />
    <Stack.Screen name="PostComments" component={PostCommentsScreen} />
    <Stack.Screen name="HallsDirectory" component={HallsDirectoryScreen} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
    <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    <Stack.Screen name="SettingsHub" component={SettingsHubScreen} />
    <Stack.Screen name="AccountSecurity" component={AccountSecurityScreen} />
    <Stack.Screen name="TwoFactorSetup" component={TwoFactorSetupScreen} />
    <Stack.Screen name="NotificationsSetting" component={NotificationsSettingScreen} />
    <Stack.Screen name="PrivacySetting" component={PrivacySettingScreen} />
    <Stack.Screen name="BillingPayments" component={BillingPaymentsScreen} />
    <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
    <Stack.Screen name="DeactivateAccount" component={DeactivateAccountScreen} />
    <Stack.Screen name="SignOutConfirm" component={SignOutConfirmScreen} />
    <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
    <Stack.Screen name="LegalInfo" component={LegalInfoScreen} />
  </Stack.Navigator>
);

const CustomDrawerContent = (props: any) => {
  const { user } = useAuth();
  const homeRoute = props.state?.routes?.[0];
  const nestedState = homeRoute?.state;
  const activeStackRoute =
    nestedState && Array.isArray(nestedState.routes)
      ? nestedState.routes[nestedState.index ?? 0]?.name
      : 'ClientTabs';

  const displayName =
    user?.name ||
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
    user?.email ||
    'Client';

  const go = (screen: string, params?: Record<string, unknown>) => {
    props.navigation.closeDrawer();
    props.navigation.navigate('ClientHome', { screen, params });
  };

  return (
    <FigmaNavDrawer
      items={DRAWER_PRIMARY_ITEMS}
      secondaryItems={DRAWER_SECONDARY_ITEMS}
      activeRoute={activeStackRoute || 'ClientTabs'}
      userName={displayName}
      userRole="Client"
      onNavigate={go}
      onClose={() => props.navigation.closeDrawer()}
      onPressProfile={() => go('ClientProfile')}
    />
  );
};

export const ClientNavigator: React.FC = () => (
  <Drawer.Navigator
    screenOptions={{
      headerShown: false,
      drawerActiveTintColor: COLORS.blue,
      drawerStyle: { width: 320, backgroundColor: COLORS.white },
    }}
    drawerContent={(props) => <CustomDrawerContent {...props} />}
  >
    <Drawer.Screen name="ClientHome" component={ClientStack} />
  </Drawer.Navigator>
);

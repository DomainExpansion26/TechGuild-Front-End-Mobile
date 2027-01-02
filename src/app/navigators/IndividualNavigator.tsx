import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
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
  Shield,
  ShieldCheck,
  Star,
  User,
  Users,
} from 'lucide-react-native';
import { FigmaDrawerItem, FigmaNavDrawer } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONT_SIZE } from '../../theme';

import { IndividualDashboardScreen } from '../../flows/individual/IndividualDashboardScreen';
import { IndividualProfileScreen } from '../../flows/individual/IndividualProfileScreen';
import { IndividualProfileWizardScreen } from '../../flows/individual/IndividualProfileWizardScreen';
import { IndividualQuestBoardScreen } from '../../flows/individual/IndividualQuestBoardScreen';
import { QuestDetailScreen } from '../../flows/individual/QuestDetailScreen';
import { MyApplicationsScreen } from '../../flows/individual/MyApplicationsScreen';
import { IndividualTasksScreen } from '../../flows/individual/IndividualTasksScreen';
import { MilestoneDetailScreen } from '../../flows/individual/MilestoneDetailScreen';
import { RankProgressionScreen } from '../../flows/individual/RankProgressionScreen';
import { ReviewsScreen } from '../../flows/individual/ReviewsScreen';
import { IndividualFinanceScreen } from '../../flows/individual/IndividualFinanceScreen';
import { IndividualVerificationScreen } from '../../flows/individual/IndividualVerificationScreen';
import { PartyFormationScreen } from '../../flows/individual/party/PartyFormationScreen';
import { CreatePartyScreen } from '../../flows/individual/party/CreatePartyScreen';
import { JoinPartyBrowseScreen } from '../../flows/individual/party/JoinPartyBrowseScreen';
import { PartyDetailScreen } from '../../flows/individual/party/PartyDetailScreen';
import { RequestJoinPartyScreen } from '../../flows/individual/party/RequestJoinPartyScreen';
import { AppliedPartiesScreen } from '../../flows/individual/party/AppliedPartiesScreen';
import { PartyLeadDashboardScreen } from '../../flows/individual/party/PartyLeadDashboardScreen';
import { PartyMemberDashboardScreen } from '../../flows/individual/party/PartyMemberDashboardScreen';
import { LeavePartyScreen } from '../../flows/individual/party/LeavePartyScreen';
import { DeletePartyScreen } from '../../flows/individual/party/DeletePartyScreen';
import { LegacyTeamsScreen } from '../../flows/individual/party/LegacyTeamsScreen';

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
  { label: 'Profile (Guild Card)', desc: 'View & edit your public profile', icon: User, target: 'IndividualProfile' },
  { label: 'My Applications', desc: 'Track proposals & status', icon: FileText, target: 'MyApplications' },
  { label: 'Reputation & Rank', desc: 'F → SSS ladder & trust points', icon: Shield, target: 'RankProgression' },
  { label: 'Earnings & Payouts', desc: 'Direct payments, withdrawals & payouts', icon: IndianRupee, target: 'IndividualFinance' },
  { label: 'Party Management', desc: 'Create or join multi-skill parties', icon: Users, target: 'PartyFormation' },
  { label: 'Guild Hall', desc: 'Community discussions & polls', icon: Building2, target: 'GuildHall' },
  { label: 'Reviews & Feedback', desc: 'Client ratings & testimonials', icon: Star, target: 'Reviews' },
  { label: 'Subscription (Preview)', desc: 'Plans & add-ons preview', icon: CreditCard, target: 'Subscription' },
  { label: 'Verification Hub', desc: 'Verify identity & earn +40 TP', icon: ShieldCheck, target: 'IndividualVerification' },
  { label: 'Notifications', desc: 'Recent alerts & updates', icon: Bell, target: 'Notifications' },
  { label: 'Settings', desc: 'Security, 2FA, privacy & sign out', icon: Settings, target: 'SettingsHub' },
  { label: 'Help & Support', desc: 'FAQs & contact options', icon: HelpCircle, target: 'HelpSupport' },
];

// Matches Figma NavDrawer (1:2441) exact item order and labels
const DRAWER_PRIMARY_ITEMS: FigmaDrawerItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, target: 'IndividualTabs', params: { screen: 'DashboardTab' } },
  { label: 'Profile (Guild Card)', icon: User, target: 'IndividualProfile' },
  { label: 'Quest Board', icon: Compass, target: 'IndividualTabs', params: { screen: 'QuestBoardTab' } },
  { label: 'My Applications', icon: FileText, target: 'MyApplications' },
  { label: 'Active Quests', icon: ClipboardCheck, target: 'IndividualTabs', params: { screen: 'TasksTab' } },
  { label: 'Party Management', icon: Users, target: 'PartyFormation' },
  { label: 'Reputation & Rank', icon: Shield, target: 'RankProgression' },
  { label: 'Verification Hub', icon: ShieldCheck, target: 'IndividualVerification' },
  { label: 'Earnings & Payouts', icon: IndianRupee, target: 'IndividualFinance' },
  { label: 'Reviews & Feedback', icon: Star, target: 'Reviews' },
  { label: 'Notifications', icon: Bell, target: 'Notifications' },
  { label: 'Settings', icon: Settings, target: 'SettingsHub' },
  { label: 'Help & Support', icon: HelpCircle, target: 'HelpSupport' },
];

const DRAWER_SECONDARY_ITEMS: FigmaDrawerItem[] = [
  { label: 'Guild Hall', icon: Building2, target: 'GuildHall' },
  { label: 'Subscription (Preview)', icon: CreditCard, target: 'Subscription' },
];

const IndividualMoreScreen = (props: any) => (
  <RoleMoreScreen {...props} title="More" entries={MORE_ENTRIES} />
);

const IndividualTabs: React.FC = () => (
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
      component={IndividualDashboardScreen}
      options={{ tabBarLabel: 'Dashboard', tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} /> }}
    />
    <Tab.Screen
      name="QuestBoardTab"
      component={IndividualQuestBoardScreen}
      options={{ tabBarLabel: 'Quests', tabBarIcon: ({ color, size }) => <Compass size={size} color={color} /> }}
    />
    <Tab.Screen
      name="MessagesTab"
      component={MessagesScreen}
      options={{ tabBarLabel: 'Messages', tabBarIcon: ({ color, size }) => <MessageSquare size={size} color={color} /> }}
    />
    <Tab.Screen
      name="TasksTab"
      component={IndividualTasksScreen}
      options={{ tabBarLabel: 'Tasks', tabBarIcon: ({ color, size }) => <NotebookText size={size} color={color} /> }}
    />
    <Tab.Screen
      name="MoreTab"
      component={IndividualMoreScreen}
      options={{ tabBarLabel: 'More', tabBarIcon: ({ color, size }) => <MoreHorizontal size={size} color={color} /> }}
    />
  </Tab.Navigator>
);

const IndividualStack: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="IndividualTabs" component={IndividualTabs} />
    <Stack.Screen name="IndividualProfile" component={IndividualProfileScreen} />
    <Stack.Screen name="IndividualProfileWizard" component={IndividualProfileWizardScreen} />
    <Stack.Screen name="QuestDetail" component={QuestDetailScreen} />
    <Stack.Screen name="MyApplications" component={MyApplicationsScreen} />
    <Stack.Screen name="MilestoneDetail" component={MilestoneDetailScreen} />
    <Stack.Screen name="RankProgression" component={RankProgressionScreen} />
    <Stack.Screen name="Reviews" component={ReviewsScreen} />
    <Stack.Screen name="IndividualFinance" component={IndividualFinanceScreen} />
    <Stack.Screen name="IndividualVerification" component={IndividualVerificationScreen} />
    <Stack.Screen name="PartyFormation" component={PartyFormationScreen} />
    <Stack.Screen name="CreateParty" component={CreatePartyScreen} />
    <Stack.Screen name="JoinPartyBrowse" component={JoinPartyBrowseScreen} />
    <Stack.Screen name="PartyDetail" component={PartyDetailScreen} />
    <Stack.Screen name="RequestJoinParty" component={RequestJoinPartyScreen} />
    <Stack.Screen name="AppliedParties" component={AppliedPartiesScreen} />
    <Stack.Screen name="PartyLeadDashboard" component={PartyLeadDashboardScreen} />
    <Stack.Screen name="PartyMemberDashboard" component={PartyMemberDashboardScreen} />
    <Stack.Screen name="LeaveParty" component={LeavePartyScreen} />
    <Stack.Screen name="DeleteParty" component={DeletePartyScreen} />
    <Stack.Screen name="LegacyTeams" component={LegacyTeamsScreen} />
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
      : 'IndividualTabs';

  const displayName =
    user?.name ||
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
    user?.email ||
    'Freelancer';

  const go = (screen: string, params?: Record<string, unknown>) => {
    props.navigation.closeDrawer();
    props.navigation.navigate('IndividualHome', { screen, params });
  };

  return (
    <FigmaNavDrawer
      items={DRAWER_PRIMARY_ITEMS}
      secondaryItems={DRAWER_SECONDARY_ITEMS}
      activeRoute={activeStackRoute || 'IndividualTabs'}
      userName={displayName}
      userRole="Freelancer"
      onNavigate={go}
      onClose={() => props.navigation.closeDrawer()}
      onPressProfile={() => go('IndividualProfile')}
    />
  );
};

export const IndividualNavigator: React.FC = () => (
  <Drawer.Navigator
    screenOptions={{
      headerShown: false,
      drawerActiveTintColor: COLORS.blue,
      drawerStyle: { width: 320, backgroundColor: COLORS.white },
    }}
    drawerContent={(props) => <CustomDrawerContent {...props} />}
  >
    <Drawer.Screen name="IndividualHome" component={IndividualStack} />
  </Drawer.Navigator>
);

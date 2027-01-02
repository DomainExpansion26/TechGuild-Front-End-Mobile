import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  BarChart3,
  Bell,
  Building2,
  Compass,
  FileText,
  Files,
  HelpCircle,
  IndianRupee,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Shield,
  ShieldCheck,
  Star,
  User,
  Users,
} from 'lucide-react-native';
import { FigmaDrawerItem, FigmaNavDrawer } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../theme';

import { AgencyDashboardScreen } from '../../flows/agency/AgencyDashboardScreen';
import { AgencyProfileScreen } from '../../flows/agency/AgencyProfileScreen';
import { AgencyProfileWizardScreen } from '../../flows/agency/AgencyProfileWizardScreen';
import { BusinessVerificationScreen } from '../../flows/client/BusinessVerificationScreen';
import { IndividualQuestBoardScreen } from '../../flows/individual/IndividualQuestBoardScreen';
import { QuestDetailScreen } from '../../flows/individual/QuestDetailScreen';
import { MyApplicationsScreen } from '../../flows/individual/MyApplicationsScreen';
import { RankProgressionScreen } from '../../flows/individual/RankProgressionScreen';
import { ReviewsScreen } from '../../flows/individual/ReviewsScreen';
import { MessagesScreen } from '../../flows/shared/Chat/MessagesScreen';
import { ChatRoomScreen } from '../../flows/shared/Chat/ChatRoomScreen';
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
    subtitle="Agency module"
    showMenu
    moduleNote={`Agency "${title}" is a placeholder stub on the existing website (zero dedicated backend APIs wired).`}
  />
);

const AgencyProjects = makePlaceholder('Projects');
const AgencyClients = makePlaceholder('Clients');
const AgencyTeam = makePlaceholder('Team Management');
const AgencyPayments = makePlaceholder('Payments');
const AgencyReports = makePlaceholder('Reports');

const AgencyStack: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AgencyDashboard" component={AgencyDashboardScreen} />
    <Stack.Screen name="AgencyProfile" component={AgencyProfileScreen} />
    <Stack.Screen name="AgencyProfileWizard" component={AgencyProfileWizardScreen} />
    <Stack.Screen name="AgencyVerification" component={BusinessVerificationScreen} />
    <Stack.Screen name="QuestBoardTab" component={IndividualQuestBoardScreen} />
    <Stack.Screen name="QuestDetail" component={QuestDetailScreen} />
    <Stack.Screen name="MyApplications" component={MyApplicationsScreen} />
    <Stack.Screen name="RankProgression" component={RankProgressionScreen} />
    <Stack.Screen name="Reviews" component={ReviewsScreen} />
    <Stack.Screen name="Messages" component={MessagesScreen} />
    <Stack.Screen name="ChatRoom" component={ChatRoomScreen} />
    <Stack.Screen name="AgencyProjects" component={AgencyProjects} />
    <Stack.Screen name="AgencyClients" component={AgencyClients} />
    <Stack.Screen name="AgencyTeam" component={AgencyTeam} />
    <Stack.Screen name="AgencyPayments" component={AgencyPayments} />
    <Stack.Screen name="AgencyReports" component={AgencyReports} />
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

// Aligned to Figma Agency Dashboard (1:24505) sidebar items
const AGENCY_DRAWER_PRIMARY: FigmaDrawerItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, target: 'AgencyDashboard' },
  { label: 'Profile (Guild Card)', icon: User, target: 'AgencyProfile' },
  { label: 'Quest Board', icon: Compass, target: 'QuestBoardTab' },
  { label: 'My Applications', icon: FileText, target: 'MyApplications' },
  { label: 'Messages', icon: MessageSquare, target: 'Messages' },
  { label: 'Reputation & Rank', icon: Shield, target: 'RankProgression' },
  { label: 'Verification Hub', icon: ShieldCheck, target: 'AgencyVerification' },
  { label: 'Reviews & Feedback', icon: Star, target: 'Reviews' },
  { label: 'Notifications', icon: Bell, target: 'Notifications' },
  { label: 'Settings', icon: Settings, target: 'SettingsHub' },
  { label: 'Help & Support', icon: HelpCircle, target: 'HelpSupport' },
];

const AGENCY_DRAWER_SECONDARY: FigmaDrawerItem[] = [
  { label: 'Projects (Preview)', icon: Files, target: 'AgencyProjects' },
  { label: 'Clients (Preview)', icon: Building2, target: 'AgencyClients' },
  { label: 'Team (Preview)', icon: Users, target: 'AgencyTeam' },
  { label: 'Payments (Preview)', icon: IndianRupee, target: 'AgencyPayments' },
  { label: 'Reports (Preview)', icon: BarChart3, target: 'AgencyReports' },
];

const AgencyDrawerContent = (props: any) => {
  const { user, role } = useAuth();
  const homeRoute = props.state?.routes?.[0];
  const nestedState = homeRoute?.state;
  const activeStackRoute =
    nestedState && Array.isArray(nestedState.routes)
      ? nestedState.routes[nestedState.index ?? 0]?.name
      : 'AgencyDashboard';

  const displayName = user?.name || user?.email || 'Agency';
  const go = (screen: string) => {
    props.navigation.closeDrawer();
    props.navigation.navigate('AgencyHome', { screen });
  };

  return (
    <FigmaNavDrawer
      items={AGENCY_DRAWER_PRIMARY}
      secondaryItems={AGENCY_DRAWER_SECONDARY}
      activeRoute={activeStackRoute || 'AgencyDashboard'}
      userName={displayName}
      userRole={role === 'agency_admin' ? 'Agency Admin' : 'Agency'}
      onNavigate={go}
      onClose={() => props.navigation.closeDrawer()}
      onPressProfile={() => go('AgencyProfile')}
    />
  );
};

export const AgencyNavigator: React.FC = () => (
  <Drawer.Navigator
    screenOptions={{
      headerShown: false,
      drawerActiveTintColor: COLORS.blue,
      drawerStyle: { width: 320, backgroundColor: COLORS.white },
    }}
    drawerContent={(props) => <AgencyDrawerContent {...props} />}
  >
    <Drawer.Screen name="AgencyHome" component={AgencyStack} />
  </Drawer.Navigator>
);

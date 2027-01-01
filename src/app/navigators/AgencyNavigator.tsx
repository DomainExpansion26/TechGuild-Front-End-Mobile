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
  Settings,
  Users,
} from 'lucide-react-native';
import { BrandLogo } from '../../components';
import { COLORS, SPACING } from '../../theme';
import { AgencyDashboardScreen } from '../../flows/agency/AgencyDashboardScreen';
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
    moduleNote={`Agency "${title}" is a placeholder stub on the existing website (zero APIs wired).`}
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

const AgencyDrawerContent = (props: any) => {
  const go = (screen: string) => {
    props.navigation.closeDrawer();
    props.navigation.navigate('AgencyHome', { screen });
  };
  return (
    <DrawerContentScrollView {...props}>
      <View style={{ padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.borderSoft, marginBottom: SPACING.sm }}>
        <BrandLogo size={26} />
      </View>
      <DrawerItem label="Dashboard" icon={({ color }) => <LayoutDashboard size={18} color={color} />} onPress={() => go('AgencyDashboard')} />
      <DrawerItem label="Projects" icon={({ color }) => <Files size={18} color={color} />} onPress={() => go('AgencyProjects')} />
      <DrawerItem label="Clients" icon={({ color }) => <Building2 size={18} color={color} />} onPress={() => go('AgencyClients')} />
      <DrawerItem label="Team Management" icon={({ color }) => <Users size={18} color={color} />} onPress={() => go('AgencyTeam')} />
      <DrawerItem label="Payments" icon={({ color }) => <IndianRupee size={18} color={color} />} onPress={() => go('AgencyPayments')} />
      <DrawerItem label="Reports" icon={({ color }) => <BarChart3 size={18} color={color} />} onPress={() => go('AgencyReports')} />
      <DrawerItem label="Settings" icon={({ color }) => <Settings size={18} color={color} />} onPress={() => go('SettingsHub')} />
    </DrawerContentScrollView>
  );
};

export const AgencyNavigator: React.FC = () => (
  <Drawer.Navigator
    screenOptions={{ headerShown: false, drawerActiveTintColor: COLORS.brandBlue }}
    drawerContent={(props) => <AgencyDrawerContent {...props} />}
  >
    <Drawer.Screen name="AgencyHome" component={AgencyStack} />
  </Drawer.Navigator>
);

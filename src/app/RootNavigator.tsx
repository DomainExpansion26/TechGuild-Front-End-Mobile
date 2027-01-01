import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import BootSplash from 'react-native-bootsplash';
import { LoadingView } from '../components';
import { useAuth } from '../context/AuthContext';
import { AccountTypeScreen } from '../flows/auth/AccountTypeScreen';
import { resolveHomeRouteForRole } from '../utils/postLoginRoute';
import { linkingConfig } from './linking';
import { AuthNavigator } from './navigators/AuthNavigator';
import { IndividualNavigator } from './navigators/IndividualNavigator';
import { ClientNavigator } from './navigators/ClientNavigator';
import { AgencyNavigator } from './navigators/AgencyNavigator';
import { AdminNavigator } from './navigators/AdminNavigator';

export const RootNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, role } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      BootSplash.hide({ fade: true }).catch(() => undefined);
    }
  }, [isLoading]);

  if (isLoading) {
    return <LoadingView fullScreen text="Loading TechGuild..." />;
  }

  const area = isAuthenticated ? resolveHomeRouteForRole(role) : null;

  return (
    <NavigationContainer linking={linkingConfig as any}>
      {!isAuthenticated ? (
        <AuthNavigator />
      ) : area === 'IndividualApp' ? (
        <IndividualNavigator />
      ) : area === 'ClientApp' ? (
        <ClientNavigator />
      ) : area === 'AgencyApp' ? (
        <AgencyNavigator />
      ) : area === 'AdminApp' ? (
        <AdminNavigator />
      ) : (
        <AccountTypeScreen />
      )}
    </NavigationContainer>
  );
};

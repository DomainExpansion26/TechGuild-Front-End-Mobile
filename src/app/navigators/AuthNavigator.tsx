import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WelcomeScreen } from '../../flows/onboarding/WelcomeScreen';
import { PublicQuestBoardScreen } from '../../flows/onboarding/PublicQuestBoardScreen';
import { LoginScreen } from '../../flows/auth/LoginScreen';
import { RegisterScreen } from '../../flows/auth/RegisterScreen';
import { AccountTypeScreen } from '../../flows/auth/AccountTypeScreen';
import { EmailVerificationScreen } from '../../flows/auth/EmailVerificationScreen';
import { EmailVerifiedScreen } from '../../flows/auth/EmailVerifiedScreen';
import { ForgotPasswordScreen } from '../../flows/auth/ForgotPasswordScreen';
import { ResetPasswordScreen } from '../../flows/auth/ResetPasswordScreen';
import { TwoFactorScreen } from '../../flows/auth/TwoFactorScreen';
import { OAuthCallbackScreen } from '../../flows/auth/OAuthCallbackScreen';
import { LegalInfoScreen } from '../../flows/auth/LegalInfoScreen';
import type { AuthStackParamList } from '../../navigation/types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
    <Stack.Screen name="AccountType" component={AccountTypeScreen} />
    <Stack.Screen name="EmailVerification" component={EmailVerificationScreen} />
    <Stack.Screen name="EmailVerified" component={EmailVerifiedScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    <Stack.Screen name="TwoFactor" component={TwoFactorScreen} />
    <Stack.Screen name="OAuthCallback" component={OAuthCallbackScreen} />
    <Stack.Screen name="PublicQuestBoard" component={PublicQuestBoardScreen} />
    <Stack.Screen name="LegalInfo" component={LegalInfoScreen} />
  </Stack.Navigator>
);

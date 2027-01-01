import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from '../src/store';
import { AuthProvider } from '../src/context/AuthContext';
import { LoginScreen } from '../src/flows/auth/LoginScreen';
import { SubscriptionScreen } from '../src/flows/shared/Subscription/SubscriptionScreen';
import { authApi } from '../src/services/api/modules/authApi';

const renderWithProviders = (ui: React.ReactElement) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 44, left: 0, right: 0, bottom: 34 },
      }}
    >
      <Provider store={store}>
        <AuthProvider>{ui}</AuthProvider>
      </Provider>
    </SafeAreaProvider>,
  );

describe('UI Component Tests', () => {
  const mockNav = {
    navigate: jest.fn(),
    replace: jest.fn(),
    goBack: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('SubscriptionScreen clearly discloses local preview status', async () => {
    const { findByText } = await renderWithProviders(<SubscriptionScreen navigation={mockNav} />);
    expect(await findByText('Preview Only — No Live Checkout')).toBeTruthy();
    expect(await findByText('Basic Plan')).toBeTruthy();
    expect(await findByText('Advanced Plan')).toBeTruthy();
  }, 45000);

  test('LoginScreen shows validation error for invalid email and navigates to 2FA on challenge', async () => {
    const loginSpy = jest.spyOn(authApi, 'login').mockResolvedValue({
      requires_2fa: true,
      temporary_token: 'temp_tok_99',
    });

    const { getByTestId, findByText } = await renderWithProviders(
      <LoginScreen navigation={mockNav as any} route={{ key: 'Login', name: 'Login' } as any} />,
    );

    await fireEvent.changeText(getByTestId('login-email-input'), 'not-an-email');
    await fireEvent.changeText(getByTestId('login-password-input'), 'secret123');
    await fireEvent.press(getByTestId('login-submit-button'));
    expect(await findByText('Please enter a valid email address.')).toBeTruthy();
    expect(loginSpy).not.toHaveBeenCalled();

    await fireEvent.changeText(getByTestId('login-email-input'), 'dev@techguild.in');
    await fireEvent.press(getByTestId('login-submit-button'));

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledWith({ email: 'dev@techguild.in', password: 'secret123' });
      expect(mockNav.navigate).toHaveBeenCalledWith('TwoFactor', {
        temporaryToken: 'temp_tok_99',
        email: 'dev@techguild.in',
      });
    });
  }, 15000);
});

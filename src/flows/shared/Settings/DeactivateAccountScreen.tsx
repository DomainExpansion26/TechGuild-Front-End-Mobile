import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppCard,
  DangerButton,
  NoticeBanner,
  PasswordInput,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { settingsApi } from '../../../services/api/modules/settingsApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { SPACING } from '../../../theme';
import { getErrorMessage } from '../../../utils';

export const DeactivateAccountScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { logout } = useAuth();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'deactivate' | 'delete' | null>(null);

  const handleAction = async (type: 'deactivate' | 'delete') => {
    if (!password) {
      dispatch(showSnackbar({ message: 'Please enter your password to confirm.', type: 'warning' }));
      return;
    }
    setBusy(type);
    try {
      if (type === 'deactivate') {
        await settingsApi.deactivateAccount({ password, confirmation: true });
        dispatch(showSnackbar({ message: 'Account deactivated.', type: 'info' }));
      } else {
        await settingsApi.deleteAccount({ password });
        dispatch(showSnackbar({ message: 'Account deleted.', type: 'info' }));
      }
      await logout();
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, `Failed to ${type} account.`), type: 'error' }));
    } finally {
      setBusy(null);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Deactivate / Delete Account" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <NoticeBanner
          tone="error"
          title="Confirm with your password"
          message="Deactivating hides your profile until you sign back in. Deleting permanently removes your account."
        />
        <AppCard style={{ gap: SPACING.md }}>
          <PasswordInput label="Current Password" value={password} onChangeText={setPassword} required />
          <SecondaryButton
            title="Deactivate Account"
            onPress={() => handleAction('deactivate')}
            loading={busy === 'deactivate'}
            disabled={busy !== null}
          />
          <DangerButton
            title="Permanently Delete Account"
            onPress={() => handleAction('delete')}
            loading={busy === 'delete'}
            disabled={busy !== null}
          />
        </AppCard>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
});

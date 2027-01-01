import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppCard,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  ToggleRow,
} from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { notificationsApi } from '../../../services/api/modules/notificationsApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { SPACING } from '../../../theme';
import { getErrorMessage, resolveNotificationUserType } from '../../../utils';

export const NotificationsSettingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { role, user } = useAuth();
  const userType = resolveNotificationUserType(role);
  const userId = String(user?.user_id || user?.id || user?.email || '');

  const [emailEnabled, setEmailEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    notificationsApi
      .getSettings(userType, userId)
      .then((res) => {
        if (res && typeof res === 'object') {
          const prefs = (res.preferences as { email?: boolean; push?: boolean }) || res;
          if (typeof prefs.email === 'boolean') {
            setEmailEnabled(prefs.email);
          }
          if (typeof prefs.push === 'boolean') {
            setPushEnabled(prefs.push);
          }
        }
      })
      .finally(() => setLoading(false));
  }, [userType, userId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await notificationsApi.updateSettings(
        userType,
        { email: emailEnabled, push: pushEnabled },
        { email: emailEnabled, push: pushEnabled },
        userId,
      );
      dispatch(showSnackbar({ message: 'Notification preferences saved.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not save preferences.'), type: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Notification Preferences" onBack={() => navigation.goBack()} />
      {loading ? (
        <LoadingView text="Loading preferences..." />
      ) : (
        <View style={styles.body}>
          <AppCard>
            <ToggleRow
              label="Email Notifications"
              description="Quest updates, milestone approvals, receipts, and security alerts."
              value={emailEnabled}
              onValueChange={setEmailEnabled}
            />
            <ToggleRow
              label="Push Notifications"
              description="Instant alerts for messages, invitations, and escrow events."
              value={pushEnabled}
              onValueChange={setPushEnabled}
            />
          </AppCard>
          <PrimaryButton title="Save Preferences" onPress={handleSave} loading={saving} />
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
});

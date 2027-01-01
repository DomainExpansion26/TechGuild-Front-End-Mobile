import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LogOut } from 'lucide-react-native';
import {
  AppCard,
  DangerButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { ROLE_LABELS } from '../../../permissions/roles';
import { showSnackbar, useAppDispatch } from '../../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';

export const SignOutConfirmScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user, role, logout } = useAuth();
  const [busy, setBusy] = useState(false);

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await logout();
      dispatch(showSnackbar({ message: 'You have been signed out.', type: 'info' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader title="Sign Out" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <AppCard style={{ alignItems: 'center', gap: SPACING.md, padding: SPACING.xl }}>
          <LogOut size={36} color={COLORS.error} />
          <Text style={styles.title}>Sign out of TechGuild?</Text>
          <Text style={styles.sub}>
            Signed in as {user?.name || user?.email || 'User'} ({role ? ROLE_LABELS[role] : 'Member'})
          </Text>
          <View style={styles.actions}>
            <DangerButton title="Confirm Sign Out" onPress={handleSignOut} loading={busy} />
            <SecondaryButton title="Cancel" onPress={() => navigation.goBack()} disabled={busy} />
          </View>
        </AppCard>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { flex: 1, padding: SPACING.lg, justifyContent: 'center' },
  title: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  sub: { fontSize: FONT_SIZE.sm, color: COLORS.textSecondary, textAlign: 'center' },
  actions: { width: '100%', gap: SPACING.md, marginTop: SPACING.md },
});

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { ShieldCheck, Trash2 } from 'lucide-react-native';
import {
  AppCard,
  ConfirmModal,
  DangerButton,
  IconButton,
  LoadingView,
  NoticeBanner,
  PasswordInput,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
} from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { settingsApi } from '../../../services/api/modules/settingsApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { SessionItem } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { formatDate, getErrorMessage, validatePassword } from '../../../utils';

export const AccountSecurityScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user, updateUser } = useAuth();
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [accountInfo, setAccountInfo] = useState<{ email?: string; email_verified?: boolean; two_factor_enabled?: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdBusy, setPwdBusy] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [revokeAllOpen, setRevokeAllOpen] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const [sessRes, acctRes] = await Promise.allSettled([
        settingsApi.getSessions(),
        settingsApi.getAccountSettings(),
      ]);
      if (sessRes.status === 'fulfilled') {
        const res = sessRes.value;
        const list = Array.isArray(res) ? res : res?.sessions || res?.data || [];
        setSessions(list);
      } else {
        setSessions([]);
      }
      if (acctRes.status === 'fulfilled' && acctRes.value) {
        setAccountInfo(acctRes.value);
        if (typeof acctRes.value.two_factor_enabled === 'boolean') {
          updateUser({ two_factor_enabled: acctRes.value.two_factor_enabled }).catch(() => undefined);
        }
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [updateUser]);

  useEffect(() => {
    load();
  }, [load]);

  const handleChangePassword = async () => {
    setPwdError(null);
    if (!currentPassword) {
      setPwdError('Enter your current password.');
      return;
    }
    const err = validatePassword(newPassword);
    if (err) {
      setPwdError(err);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('New passwords do not match.');
      return;
    }
    setPwdBusy(true);
    try {
      await settingsApi.updateAccountPassword({
        password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      dispatch(showSnackbar({ message: 'Password updated successfully.', type: 'success' }));
    } catch (e) {
      setPwdError(getErrorMessage(e, 'Could not update password.'));
    } finally {
      setPwdBusy(false);
    }
  };

  const handleRevokeSession = async (id: string) => {
    try {
      await settingsApi.revokeSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      dispatch(showSnackbar({ message: 'Session revoked.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not revoke session.'), type: 'error' }));
    }
  };

  const handleRevokeOthers = async () => {
    try {
      await settingsApi.signOutOtherSessions();
      dispatch(showSnackbar({ message: 'Signed out all other sessions.', type: 'success' }));
      setRevokeAllOpen(false);
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not sign out other sessions.'), type: 'error' }));
      setRevokeAllOpen(false);
    }
  };

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader title="Account Security" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <AppCard style={styles.twoFaCard}>
          <ShieldCheck size={24} color={COLORS.brandBlue} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Two-Factor Authentication (2FA)</Text>
            <Text style={styles.muted}>
              {(accountInfo?.two_factor_enabled ?? user?.two_factor_enabled)
                ? 'Enabled on your account'
                : 'Add an extra layer of protection'}
            </Text>
            {accountInfo?.email ? (
              <Text style={styles.muted}>
                Email: {accountInfo.email} {accountInfo.email_verified ? '(Verified)' : ''}
              </Text>
            ) : null}
          </View>
          <SecondaryButton
            title="Manage"
            size="sm"
            fullWidth={false}
            onPress={() => navigation.navigate('TwoFactorSetup')}
          />
        </AppCard>

        <AppCard>
          <Text style={[styles.cardTitle, { marginBottom: SPACING.md }]}>Change Password</Text>
          {pwdError ? <NoticeBanner tone="error" message={pwdError} /> : null}
          <PasswordInput label="Current Password" value={currentPassword} onChangeText={setCurrentPassword} required />
          <PasswordInput label="New Password" value={newPassword} onChangeText={setNewPassword} required />
          <PasswordInput label="Confirm New Password" value={confirmPassword} onChangeText={setConfirmPassword} required />
          <PrimaryButton title="Update Password" onPress={handleChangePassword} loading={pwdBusy} />
        </AppCard>

        <SectionHeader title="Active Sessions" />
        {loading ? (
          <LoadingView text="Loading sessions..." />
        ) : (
          <AppCard style={{ gap: SPACING.sm }}>
            {sessions.length === 0 ? (
              <Text style={styles.muted}>No active sessions returned by the server.</Text>
            ) : (
              sessions.map((s) => {
                const isCurrent = Boolean(s.current || s.is_current);
                return (
                  <View key={s.id} style={styles.sessionRow}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={styles.sessionTitle}>{s.device || s.browser || 'Device'}</Text>
                        {isCurrent ? <StatusBadge label="Current" tone="success" /> : null}
                      </View>
                      <Text style={styles.muted}>
                        {s.os || s.ip_address || 'Unknown'} · {formatDate(s.last_active)}
                      </Text>
                    </View>
                    {!isCurrent ? (
                      <IconButton
                        icon={<Trash2 size={16} color={COLORS.error} />}
                        onPress={() => handleRevokeSession(s.id)}
                        accessibilityLabel="Revoke session"
                      />
                    ) : null}
                  </View>
                );
              })
            )}
            {sessions.length > 1 ? (
              <DangerButton
                title="Sign Out Other Sessions"
                size="sm"
                onPress={() => setRevokeAllOpen(true)}
                style={{ marginTop: SPACING.sm }}
              />
            ) : null}
          </AppCard>
        )}
      </View>

      <ConfirmModal
        visible={revokeAllOpen}
        title="Sign Out Other Sessions"
        message="All other signed-in devices will be logged out immediately."
        confirmLabel="Sign Out Others"
        destructive
        onConfirm={handleRevokeOthers}
        onCancel={() => setRevokeAllOpen(false)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  twoFaCard: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  cardTitle: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  muted: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xsMd,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.borderSoft,
  },
  sessionTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
});

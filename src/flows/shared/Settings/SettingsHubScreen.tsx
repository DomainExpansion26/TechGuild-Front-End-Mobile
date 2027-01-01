import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Bell,
  ChevronRight,
  CreditCard,
  Eye,
  LogOut,
  Shield,
  Trash2,
  User,
} from 'lucide-react-native';
import { AppCard, ScreenContainer, ScreenHeader } from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { isClientRole, isIndividualRole } from '../../../permissions/roles';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';

export const SettingsHubScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { role } = useAuth();

  const items = [
    ...(isIndividualRole(role)
      ? [{ label: 'Profile', desc: 'Update your Guild Card & resume', icon: User, target: 'IndividualProfile' }]
      : isClientRole(role)
      ? [{ label: 'Company Profile', desc: 'Update organization & hiring preferences', icon: User, target: 'ClientProfile' }]
      : []),
    { label: 'Account Security', desc: 'Password, 2FA & active sessions', icon: Shield, target: 'AccountSecurity' },
    { label: 'Notifications', desc: 'Email & push alert preferences', icon: Bell, target: 'NotificationsSetting' },
    { label: 'Privacy', desc: 'Profile visibility & data export', icon: Eye, target: 'PrivacySetting' },
    ...(isIndividualRole(role) || isClientRole(role)
      ? [
          {
            label: 'Billing & Payments',
            desc: isClientRole(role) ? 'Payment methods & billing' : 'Payout methods & withdrawals',
            icon: CreditCard,
            target: 'BillingPayments',
            params: { scope: isClientRole(role) ? 'client' : 'individual' },
          },
        ]
      : []),
    { label: 'Deactivate / Delete Account', desc: 'Temporarily pause or remove account', icon: Trash2, target: 'DeactivateAccount', danger: true },
    { label: 'Sign Out', desc: 'End your current session', icon: LogOut, target: 'SignOutConfirm', danger: true },
  ];

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Settings" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <AppCard style={{ padding: 0 }}>
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Pressable
                key={item.label}
                onPress={() => navigation.navigate(item.target, (item as { params?: unknown }).params)}
                style={[styles.row, idx > 0 && styles.borderTop]}
              >
                <View style={[styles.iconBox, item.danger && { backgroundColor: COLORS.redPale }]}>
                  <Icon size={18} color={item.danger ? COLORS.error : COLORS.brandBlue} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, item.danger && { color: COLORS.error }]}>{item.label}</Text>
                  <Text style={styles.desc}>{item.desc}</Text>
                </View>
                <ChevronRight size={18} color={COLORS.textMuted} />
              </Pressable>
            );
          })}
        </AppCard>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.lg },
  borderTop: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.borderSoft },
  iconBox: { width: 38, height: 38, borderRadius: 10, backgroundColor: COLORS.iceBlue, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 2 },
});

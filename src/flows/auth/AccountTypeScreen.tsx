import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Briefcase, Building2, LogOut, UserCheck, CheckCircle2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandLogo, NoticeBanner, PrimaryButton, SecondaryButton } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api/modules/authApi';
import { keychainStorage } from '../../services/storage';
import { showSnackbar, useAppDispatch } from '../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';

const ACCOUNT_OPTIONS = [
  {
    id: 'individual',
    title: 'Individual / Freelancer',
    subtitle: 'Find quests, build your Guild rank, form parties, and receive escrow payouts.',
    icon: UserCheck,
  },
  {
    id: 'client',
    title: 'Client',
    subtitle: 'Post quests, review applications, manage milestones, and fund escrow safely.',
    icon: Briefcase,
  },
  {
    id: 'agency',
    title: 'Agency',
    subtitle: 'Manage agency teams, clients, and multi-developer project engagements.',
    icon: Building2,
  },
] as const;

export const AccountTypeScreen: React.FC<{ onSelected?: () => void }> = ({ onSelected }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { isAuthenticated, switchRole, updateUser, logout } = useAuth();

  const [selected, setSelected] = useState<'individual' | 'client' | 'agency' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleContinue = async () => {
    if (!selected) {
      return;
    }
    setError(null);

    if (!isAuthenticated) {
      setError('Please sign in first to finalize your account type.');
      return;
    }

    setLoading(true);
    try {
      const token = await keychainStorage.getAccessToken();
      await authApi.setAccountType({
        account_type: selected,
        token: token ?? undefined,
      });
      await switchRole(selected);
      await updateUser({ role: selected, account_type: selected });
      dispatch(showSnackbar({ message: 'Account type saved!', type: 'success' }));
      onSelected?.();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save account type. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + SPACING.xl, paddingBottom: insets.bottom + SPACING.xxl },
      ]}
    >
      <BrandLogo size={30} />
      <Text style={styles.title}>Choose your account type</Text>
      <Text style={styles.subtitle}>
        Select how you plan to use TechGuild. Your dashboard and tools will adapt automatically.
      </Text>

      {error ? <NoticeBanner tone="error" message={error} /> : null}

      <View style={styles.list}>
        {ACCOUNT_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = selected === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => setSelected(opt.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[styles.card, active && styles.cardActive]}
            >
              <View style={[styles.iconBox, active && styles.iconBoxActive]}>
                <Icon size={22} color={active ? COLORS.white : COLORS.brandBlue} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>{opt.title}</Text>
                <Text style={styles.cardSub}>{opt.subtitle}</Text>
              </View>
              {active ? <CheckCircle2 size={22} color={COLORS.brandBlue} /> : null}
            </Pressable>
          );
        })}
      </View>

      <PrimaryButton
        title="Continue"
        onPress={handleContinue}
        disabled={!selected}
        loading={loading}
        size="lg"
      />
      {isAuthenticated ? (
        <SecondaryButton
          title="Sign Out"
          icon={<LogOut size={16} color={COLORS.brandBlue} />}
          onPress={() => {
            logout().catch(() => undefined);
          }}
          disabled={loading}
        />
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  container: { paddingHorizontal: SPACING.lg, gap: SPACING.md },
  flex: { flex: 1 },
  title: {
    fontSize: FONT_SIZE.title,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
    marginTop: SPACING.md,
  },
  subtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  list: { gap: SPACING.md, marginVertical: SPACING.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: RADIUS.card,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
  },
  cardActive: {
    borderColor: COLORS.brandBlue,
    backgroundColor: COLORS.iceBlue,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    backgroundColor: COLORS.brandBlue,
  },
  cardTitle: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
  },
  cardSub: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },
});

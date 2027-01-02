import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Briefcase, Building2, CheckCircle2, Lock, LogOut, UserCheck } from 'lucide-react-native';
import {
  AuthBackdrop,
  BrandLogo,
  NoticeBanner,
  PrimaryButton,
  SecondaryButton,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api/modules/authApi';
import { keychainStorage } from '../../services/storage';
import { showSnackbar, useAppDispatch } from '../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';

// Matches website order & copy (`APP_STRINGS.AUTH.ACCOUNT_TYPE`)
const ACCOUNT_OPTIONS = [
  {
    id: 'individual',
    title: 'Individual',
    subtitle: 'I am a freelancer or independent professional looking for projects and opportunities.',
    points: [
      'Work on exciting projects',
      'Build your professional reputation',
      'Grow your career',
    ],
    icon: UserCheck,
  },
  {
    id: 'agency',
    title: 'Agency',
    subtitle: 'I represent an agency or company providing professional services.',
    points: [
      'Manage your team',
      'Find new clients',
      'Scale your business',
    ],
    icon: Building2,
  },
  {
    id: 'client',
    title: 'Client',
    subtitle: 'I am a business or individual looking to hire professionals for projects.',
    points: [
      'Post projects',
      'Hire verified professionals',
      'Get work done faster',
    ],
    icon: Briefcase,
  },
] as const;

export const AccountTypeScreen: React.FC<{ onSelected?: () => void }> = ({ onSelected }) => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, switchRole, updateUser, logout } = useAuth();

  const [selected, setSelected] = useState<'individual' | 'client' | 'agency' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedTitle = ACCOUNT_OPTIONS.find((t) => t.id === selected)?.title ?? '';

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
    <AuthBackdrop variant="verify" cardStyle={styles.card}>
      <View style={styles.logoWrap}>
        <BrandLogo size={26} monochrome />
      </View>

      <Text style={styles.title}>Choose Your Account Type</Text>
      <Text style={styles.subtitle}>Select the option that best describes you</Text>

      {error ? <NoticeBanner tone="error" message={error} style={styles.errorBanner} /> : null}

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
              style={[styles.optionCard, active && styles.optionCardActive]}
            >
              <View style={styles.optionTop}>
                <View style={[styles.iconBox, active && styles.iconBoxActive]}>
                  <Icon size={22} color={active ? COLORS.white : COLORS.brandBlue} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.optionTitle}>{opt.title}</Text>
                  <Text style={styles.optionSub}>{opt.subtitle}</Text>
                </View>
                <View style={[styles.radioOuter, active && styles.radioOuterActive]}>
                  {active ? <View style={styles.radioInner} /> : null}
                </View>
              </View>
              <View style={styles.points}>
                {opt.points.map((pt) => (
                  <View key={pt} style={styles.pointRow}>
                    <CheckCircle2 size={14} color={COLORS.brandBlue} />
                    <Text style={styles.pointText}>{pt}</Text>
                  </View>
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>

      <PrimaryButton
        title={selected ? `Continue as ${selectedTitle}` : 'Continue'}
        onPress={handleContinue}
        disabled={!selected}
        loading={loading}
        style={styles.submitBtn}
      />

      {isAuthenticated ? (
        <SecondaryButton
          title="Sign Out"
          icon={<LogOut size={16} color={COLORS.brandBlue} />}
          onPress={() => {
            logout().catch(() => undefined);
          }}
          disabled={loading}
          style={styles.signOutBtn}
        />
      ) : null}

      <View style={styles.trustNote}>
        <Lock size={13} color={COLORS.textSecondary} />
        <Text style={styles.trustText}>Your information is safe and secure with us.</Text>
      </View>
    </AuthBackdrop>
  );
};

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: SPACING.xl,
  },
  flex: { flex: 1 },
  logoWrap: {
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 22,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.blackSoft,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: FONT_SIZE.sm,
    color: '#59595D',
    marginTop: 2,
    marginBottom: SPACING.lg,
  },
  errorBanner: { marginBottom: SPACING.md },
  list: {
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  optionCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    gap: SPACING.md,
  },
  optionCardActive: {
    borderColor: COLORS.brandBlue,
    backgroundColor: COLORS.iceBlue,
  },
  optionTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    backgroundColor: COLORS.brandBlue,
  },
  optionTitle: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
  },
  optionSub: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 17,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.slate300,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  radioOuterActive: {
    borderColor: COLORS.brandBlue,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.brandBlue,
  },
  points: {
    gap: 6,
    paddingLeft: 2,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  pointText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textBody,
  },
  submitBtn: {
    height: 46,
    borderRadius: RADIUS.md,
  },
  signOutBtn: {
    marginTop: SPACING.smMd,
    height: 44,
    borderRadius: RADIUS.md,
  },
  trustNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: SPACING.md,
  },
  trustText: {
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
  },
});

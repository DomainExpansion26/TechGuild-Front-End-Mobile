import React from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';

const AUTH_BG_DESK = require('../../assets/images/auth-bg-desk.jpg');
const AUTH_BG_VERIFY = require('../../assets/images/auth-bg-verify.jpg');

export const GoogleIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      fill="#4285F4"
      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <Path
      fill="#34A853"
      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.615 24 12.255 24z"
    />
    <Path
      fill="#FBBC05"
      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
    />
    <Path
      fill="#EA4335"
      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.64 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </Svg>
);

export const GitHubIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = COLORS.blackSoft,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </Svg>
);

export const SocialAuthButton: React.FC<{
  title: string;
  icon: React.ReactNode;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}> = ({ title, icon, onPress, loading = false, disabled = false, style, testID }) => {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.socialBtn,
        pressed && !isDisabled && styles.socialBtnPressed,
        isDisabled && styles.socialBtnDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={COLORS.brandBlue} />
      ) : (
        <View style={styles.socialContent}>
          <View style={styles.socialIcon}>{icon}</View>
          <Text style={styles.socialText} numberOfLines={1}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

export const AuthCheckbox: React.FC<{
  checked: boolean;
  onToggle: () => void;
  label?: React.ReactNode;
  accessibilityLabel: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}> = ({ checked, onToggle, label, accessibilityLabel, disabled = false, style }) => (
  <Pressable
    accessibilityRole="checkbox"
    accessibilityLabel={accessibilityLabel}
    accessibilityState={{ checked, disabled }}
    disabled={disabled}
    onPress={onToggle}
    hitSlop={8}
    style={[styles.checkboxRow, disabled && styles.socialBtnDisabled, style]}
  >
    <View style={[styles.checkboxBox, checked && styles.checkboxBoxChecked]}>
      {checked ? <Check size={12} color={COLORS.white} strokeWidth={3} /> : null}
    </View>
    {typeof label === 'string' ? (
      <Text style={styles.checkboxLabel}>{label}</Text>
    ) : (
      label
    )}
  </Pressable>
);

export const AuthBackdrop: React.FC<{
  variant?: 'desk' | 'verify';
  header?: React.ReactNode;
  children: React.ReactNode;
  cardStyle?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}> = ({ variant = 'desk', header, children, cardStyle, contentContainerStyle }) => {
  const insets = useSafeAreaInsets();
  const source = variant === 'verify' ? AUTH_BG_VERIFY : AUTH_BG_DESK;

  return (
    <View style={styles.bg}>
      <Image source={source} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <View style={styles.scrim} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: Math.max(insets.top, 16) + SPACING.lg,
              paddingBottom: Math.max(insets.bottom, 16) + SPACING.xl,
            },
            contentContainerStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {header ? <View style={styles.headerSlot}>{header}</View> : null}
          <View style={[styles.glassCard, cardStyle]}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bg: {
    flex: 1,
    backgroundColor: COLORS.blueWhite,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(244, 247, 255, 0.22)',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  headerSlot: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  glassCard: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.xxl,
    ...SHADOWS.md,
  },
  socialBtn: {
    width: '100%',
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    ...SHADOWS.xs,
  },
  socialBtnPressed: {
    backgroundColor: COLORS.slate50,
    borderColor: COLORS.slate300,
  },
  socialBtnDisabled: {
    opacity: 0.55,
  },
  socialContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.smMd,
  },
  socialIcon: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.gray700,
    includeFontPadding: false,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: COLORS.gray400,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  checkboxBoxChecked: {
    backgroundColor: COLORS.brandBlue,
    borderColor: COLORS.brandBlue,
  },
  checkboxLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.blackSoft,
    includeFontPadding: false,
  },
});

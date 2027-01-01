import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  testID?: string;
  accessibilityLabel?: string;
}

const sizeHeights = {
  sm: 38,
  md: 48,
  lg: 54,
};

export const PrimaryButton: React.FC<ButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  fullWidth = true,
  size = 'md',
  testID,
  accessibilityLabel,
}) => {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { height: sizeHeights[size] },
        styles.primary,
        fullWidth && styles.fullWidth,
        isDisabled && styles.primaryDisabled,
        pressed && !isDisabled && styles.primaryPressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.white} size="small" />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text
            style={[
              styles.primaryText,
              size === 'sm' && styles.smText,
              textStyle,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

export const SecondaryButton: React.FC<ButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  fullWidth = true,
  size = 'md',
  testID,
  accessibilityLabel,
}) => {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { height: sizeHeights[size] },
        styles.secondary,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabledOpacity,
        pressed && !isDisabled && styles.secondaryPressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.brandBlue} size="small" />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text
            style={[
              styles.secondaryText,
              size === 'sm' && styles.smText,
              textStyle,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

export const DangerButton: React.FC<ButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  fullWidth = true,
  size = 'md',
  testID,
}) => {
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
        styles.base,
        { height: sizeHeights[size] },
        styles.danger,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabledOpacity,
        pressed && !isDisabled && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.white} size="small" />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[styles.dangerText, size === 'sm' && styles.smText, textStyle]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

export const IconButton: React.FC<{
  icon: React.ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  badgeCount?: number;
}> = ({ icon, onPress, accessibilityLabel, style, disabled = false, badgeCount }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    disabled={disabled}
    onPress={onPress}
    hitSlop={8}
    style={({ pressed }) => [
      styles.iconBtn,
      pressed && { backgroundColor: COLORS.slate100 },
      disabled && styles.disabledOpacity,
      style,
    ]}
  >
    {icon}
    {typeof badgeCount === 'number' && badgeCount > 0 && (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{badgeCount > 99 ? '99+' : badgeCount}</Text>
      </View>
    )}
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  primary: {
    backgroundColor: COLORS.brandBlue,
    ...SHADOWS.primaryBtn,
  },
  primaryPressed: {
    backgroundColor: COLORS.brandBlueDark,
  },
  primaryDisabled: {
    backgroundColor: COLORS.slate300,
    elevation: 0,
    shadowOpacity: 0,
  },
  primaryText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
  },
  secondary: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderBlue,
  },
  secondaryPressed: {
    backgroundColor: COLORS.iceBlue,
  },
  secondaryText: {
    color: COLORS.brandBlue,
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
  },
  danger: {
    backgroundColor: COLORS.error,
  },
  dangerText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
  },
  smText: {
    fontSize: FONT_SIZE.sm,
  },
  disabledOpacity: {
    opacity: 0.5,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 3,
    right: 3,
    minWidth: 16,
    height: 16,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: FONT_WEIGHT.bold,
  },
});

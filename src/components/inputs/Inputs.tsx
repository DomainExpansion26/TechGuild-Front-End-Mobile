import React, { useRef, useState } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Eye, EyeOff, Search, X } from 'lucide-react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';

export interface AppTextInputProps extends TextInputProps {
  label?: string;
  error?: string | null;
  helperText?: string;
  required?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

export const AppTextInput: React.FC<AppTextInputProps> = ({
  label,
  error,
  helperText,
  required,
  leftIcon,
  rightIcon,
  containerStyle,
  style,
  multiline,
  onFocus,
  onBlur,
  ...props
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.field, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          multiline && styles.multilineWrap,
          focused && styles.inputFocused,
          Boolean(error) && styles.inputError,
          props.editable === false && styles.inputDisabled,
        ]}
      >
        {leftIcon ? <View style={styles.sideIcon}>{leftIcon}</View> : null}
        <TextInput
          placeholderTextColor={COLORS.textPlaceholder}
          style={[styles.input, multiline && styles.multilineInput, style]}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />
        {rightIcon ? <View style={styles.sideIcon}>{rightIcon}</View> : null}
      </View>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
};

export const PasswordInput: React.FC<Omit<AppTextInputProps, 'secureTextEntry' | 'rightIcon'>> = (
  props,
) => {
  const [visible, setVisible] = useState(false);
  return (
    <AppTextInput
      autoCapitalize="none"
      autoCorrect={false}
      secureTextEntry={!visible}
      rightIcon={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          onPress={() => setVisible((prev) => !prev)}
          hitSlop={10}
        >
          {visible ? (
            <EyeOff size={18} color={COLORS.textSecondary} />
          ) : (
            <Eye size={18} color={COLORS.textSecondary} />
          )}
        </Pressable>
      }
      {...props}
    />
  );
};

export const OtpInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  length?: number;
  numeric?: boolean;
  error?: string | null;
}> = ({ value, onChange, length = 6, numeric = true, error }) => {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const chars = value.split('');

  const handleChange = (text: string) => {
    const cleaned = numeric
      ? text.replace(/\D/g, '')
      : text.replace(/[^A-Za-z0-9_-]/g, '');
    onChange(cleaned.slice(0, length));
  };

  return (
    <View style={styles.otpContainer}>
      <Pressable
        style={styles.otpRow}
        onPress={() => inputRef.current?.focus()}
        accessibilityLabel={`Enter ${length}-character verification code`}
      >
        {Array.from({ length }).map((_, idx) => {
          const char = chars[idx] || '';
          const isCurrent = idx === value.length;
          return (
            <View
              key={idx}
              style={[
                styles.otpBox,
                length > 6 && styles.otpBoxCompact,
                isCurrent && styles.otpBoxActive,
                Boolean(error) && styles.otpBoxError,
              ]}
            >
              <Text style={styles.otpChar}>{char}</Text>
            </View>
          );
        })}
      </Pressable>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        maxLength={length}
        keyboardType={numeric ? 'number-pad' : 'default'}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.hiddenInput}
        testID="otp-hidden-input"
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

export const SearchBar: React.FC<{
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmitEditing?: () => void;
  style?: StyleProp<ViewStyle>;
}> = ({ value, onChangeText, placeholder = 'Search...', onSubmitEditing, style }) => (
  <View style={[styles.searchWrap, style]}>
    <Search size={18} color={COLORS.textSecondary} />
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={COLORS.textPlaceholder}
      style={styles.searchInput}
      returnKeyType="search"
      onSubmitEditing={onSubmitEditing}
      autoCapitalize="none"
    />
    {value.length > 0 ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Clear search"
        onPress={() => onChangeText('')}
        hitSlop={8}
      >
        <X size={16} color={COLORS.textSecondary} />
      </Pressable>
    ) : null}
  </View>
);

export const ToggleRow: React.FC<{
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  disabled?: boolean;
}> = ({ label, description, value, onValueChange, disabled }) => (
  <View style={styles.toggleRow}>
    <View style={styles.toggleCopy}>
      <Text style={styles.toggleLabel}>{label}</Text>
      {description ? <Text style={styles.toggleDesc}>{description}</Text> : null}
    </View>
    <Switch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      trackColor={{ false: COLORS.slate200, true: COLORS.brandBlue }}
      thumbColor={COLORS.white}
      accessibilityLabel={label}
    />
  </View>
);

const styles = StyleSheet.create({
  field: {
    marginBottom: SPACING.mdLg,
  },
  label: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textHeading,
    marginBottom: SPACING.xsMd,
  },
  required: {
    color: COLORS.error,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    minHeight: 46,
  },
  multilineWrap: {
    minHeight: 100,
    alignItems: 'flex-start',
    paddingVertical: SPACING.smMd,
  },
  inputFocused: {
    borderColor: COLORS.brandBlue,
    backgroundColor: COLORS.white,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  inputDisabled: {
    backgroundColor: COLORS.slate100,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: 0,
    includeFontPadding: false,
  },
  multilineInput: {
    minHeight: 80,
  },
  sideIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  helperText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  otpContainer: {
    width: '100%',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  otpBox: {
    flex: 1,
    height: 52,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderInput,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxCompact: {
    height: 46,
  },
  otpBoxActive: {
    borderColor: COLORS.brandBlue,
    backgroundColor: COLORS.iceBlue,
  },
  otpBoxError: {
    borderColor: COLORS.error,
  },
  otpChar: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0.01,
    height: 1,
    width: 1,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    height: 44,
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  toggleCopy: {
    flex: 1,
  },
  toggleLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textHeading,
  },
  toggleDesc: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});

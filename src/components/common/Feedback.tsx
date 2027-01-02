import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Inbox,
  Info,
  Menu,
  Plus,
  ShieldAlert,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import { useAppDispatch, useAppSelector } from '../../store';
import { hideSnackbar } from '../../store/slices/snackbarSlice';
import { getInitials } from '../../utils/validators';
import { DangerButton, IconButton, PrimaryButton, SecondaryButton } from '../buttons/Buttons';

export const ScreenContainer: React.FC<{
  children: React.ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  refreshControl?: React.ReactElement;
}> = ({ children, scroll = false, style, contentStyle, refreshControl }) => (
  <KeyboardAvoidingView
    style={[styles.screen, style]}
    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
  >
    {scroll ? (
      <ScrollView
        contentContainerStyle={[styles.scrollContent, contentStyle]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl as React.ReactElement<Record<string, unknown>> | undefined}
      >
        {children}
      </ScrollView>
    ) : (
      <View style={[styles.flex, contentStyle]}>{children}</View>
    )}
  </KeyboardAvoidingView>
);

export const ScreenHeader: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: () => void;
  onMenu?: () => void;
  right?: React.ReactNode;
}> = ({ title, subtitle, onBack, onMenu, right }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + SPACING.xsMd }]}>
      <View style={styles.headerLeft}>
        {onBack ? (
          <IconButton
            icon={<ArrowLeft size={22} color={COLORS.textHeading} />}
            onPress={onBack}
            accessibilityLabel="Go back"
          />
        ) : onMenu ? (
          <IconButton
            icon={<Menu size={22} color={COLORS.textHeading} />}
            onPress={onMenu}
            accessibilityLabel="Open navigation menu"
          />
        ) : null}
        <View style={styles.headerTitles}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {right ? <View style={styles.headerRight}>{right}</View> : null}
    </View>
  );
};

export const SectionHeader: React.FC<{
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}> = ({ title, actionLabel, onAction, style }) => (
  <View style={[styles.sectionHeader, style]}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {actionLabel && onAction ? (
      <Pressable onPress={onAction} hitSlop={8}>
        <Text style={styles.sectionAction}>{actionLabel}</Text>
      </Pressable>
    ) : null}
  </View>
);

export const LoadingView: React.FC<{ text?: string; fullScreen?: boolean }> = ({
  text = 'Loading...',
  fullScreen = false,
}) => (
  <View style={[styles.centerBox, fullScreen && styles.fullScreen]}>
    <ActivityIndicator size="large" color={COLORS.brandBlue} />
    <Text style={styles.loadingText}>{text}</Text>
  </View>
);

export const EmptyState: React.FC<{
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}> = ({ title, message, actionLabel, onAction, icon }) => (
  <View style={styles.stateCard}>
    <View style={styles.stateIconWrap}>
      {icon || <Inbox size={28} color={COLORS.brandBlue} />}
    </View>
    <Text style={styles.stateTitle}>{title}</Text>
    <Text style={styles.stateMsg}>{message}</Text>
    {actionLabel && onAction ? (
      <PrimaryButton
        title={actionLabel}
        onPress={onAction}
        fullWidth={false}
        size="sm"
        style={styles.stateBtn}
      />
    ) : null}
  </View>
);

export const ErrorState: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
}> = ({ title = 'Unable to load data', message, onRetry }) => (
  <View style={styles.stateCard}>
    <View style={[styles.stateIconWrap, { backgroundColor: COLORS.redPale }]}>
      <AlertCircle size={28} color={COLORS.error} />
    </View>
    <Text style={styles.stateTitle}>{title}</Text>
    <Text style={styles.stateMsg}>{message}</Text>
    {onRetry ? (
      <SecondaryButton
        title="Try Again"
        onPress={onRetry}
        fullWidth={false}
        size="sm"
        style={styles.stateBtn}
      />
    ) : null}
  </View>
);

export const AccessDenied: React.FC<{ message?: string; onGoBack?: () => void }> = ({
  message = 'You do not have permission to access this screen.',
  onGoBack,
}) => (
  <View style={[styles.centerBox, styles.fullScreen]}>
    <View style={[styles.stateIconWrap, { backgroundColor: COLORS.redPale }]}>
      <ShieldAlert size={32} color={COLORS.error} />
    </View>
    <Text style={styles.stateTitle}>Access Restricted</Text>
    <Text style={styles.stateMsg}>{message}</Text>
    {onGoBack ? (
      <PrimaryButton title="Go Back" onPress={onGoBack} fullWidth={false} style={styles.stateBtn} />
    ) : null}
  </View>
);

export const NoticeBanner: React.FC<{
  tone?: 'info' | 'warning' | 'error' | 'success';
  title?: string;
  message: string;
  style?: StyleProp<ViewStyle>;
}> = ({ tone = 'info', title, message, style }) => {
  const palette = {
    info: { bg: COLORS.iceBlue, border: COLORS.borderBlue, fg: COLORS.deepNavy, icon: COLORS.info },
    warning: { bg: COLORS.amberPale, border: COLORS.amberLight, fg: COLORS.orangeBrown, icon: COLORS.warningStrong },
    error: { bg: COLORS.redPale, border: COLORS.redLight, fg: COLORS.redDark, icon: COLORS.error },
    success: { bg: COLORS.greenPale, border: COLORS.greenLight, fg: COLORS.greenDark, icon: COLORS.success },
  }[tone];

  return (
    <View
      style={[
        styles.noticeBanner,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
    >
      <Info size={16} color={palette.icon} style={{ marginTop: 2 }} />
      <View style={styles.flex}>
        {title ? <Text style={[styles.noticeTitle, { color: palette.fg }]}>{title}</Text> : null}
        <Text style={[styles.noticeMsg, { color: palette.fg }]}>{message}</Text>
      </View>
    </View>
  );
};

export const Stepper: React.FC<{
  steps: string[];
  currentStep: number;
}> = ({ steps, currentStep }) => (
  <View style={styles.stepper}>
    {steps.map((label, idx) => {
      const done = idx < currentStep;
      const active = idx === currentStep;
      return (
        <View key={label} style={styles.stepItem}>
          <View
            style={[
              styles.stepDot,
              active && styles.stepDotActive,
              done && styles.stepDotDone,
            ]}
          >
            {done ? (
              <CheckCircle2 size={14} color={COLORS.white} />
            ) : (
              <Text style={[styles.stepNum, active && styles.stepNumActive]}>{idx + 1}</Text>
            )}
          </View>
          <Text
            style={[styles.stepLabel, (active || done) && styles.stepLabelActive]}
            numberOfLines={1}
          >
            {label}
          </Text>
        </View>
      );
    })}
  </View>
);

export const Avatar: React.FC<{
  uri?: string | null;
  name?: string | null;
  size?: number;
}> = ({ uri, name, size = 40 }) => {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: COLORS.slate200,
        }}
      />
    );
  }
  return (
    <View
      style={[
        styles.avatarFallback,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text style={[styles.avatarText, { fontSize: Math.max(12, size * 0.36) }]}>
        {getInitials(name)}
      </Text>
    </View>
  );
};

export const Divider: React.FC<{ label?: string; style?: StyleProp<ViewStyle> }> = ({
  label,
  style,
}) => (
  <View style={[styles.dividerWrap, style]}>
    <View style={styles.dividerLine} />
    {label ? <Text style={styles.dividerLabel}>{label}</Text> : null}
    {label ? <View style={styles.dividerLine} /> : null}
  </View>
);

export const AppModal: React.FC<{
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ visible, title, onClose, children }) => (
  <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <View style={styles.modalBackdrop}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalSheet}
      >
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle} numberOfLines={1}>
            {title}
          </Text>
          <IconButton
            icon={<X size={20} color={COLORS.textSecondary} />}
            onPress={onClose}
            accessibilityLabel="Close modal"
          />
        </View>
        <ScrollView
          contentContainerStyle={styles.modalBody}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  </Modal>
);

export const ConfirmModal: React.FC<{
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <View style={styles.dialogBackdrop}>
      <View style={styles.dialogCard}>
        <Text style={styles.dialogTitle}>{title}</Text>
        <Text style={styles.dialogMsg}>{message}</Text>
        <View style={styles.dialogActions}>
          <SecondaryButton
            title={cancelLabel}
            onPress={onCancel}
            fullWidth={false}
            size="sm"
            style={{ flex: 1 }}
            disabled={loading}
          />
          {destructive ? (
            <DangerButton
              title={confirmLabel}
              onPress={onConfirm}
              fullWidth={false}
              size="sm"
              loading={loading}
              style={{ flex: 1 }}
            />
          ) : (
            <PrimaryButton
              title={confirmLabel}
              onPress={onConfirm}
              fullWidth={false}
              size="sm"
              loading={loading}
              style={{ flex: 1 }}
            />
          )}
        </View>
      </View>
    </View>
  </Modal>
);

export const TagInput: React.FC<{
  label: string;
  tags: string[];
  onChangeTags: (tags: string[]) => void;
  placeholder?: string;
  suggestions?: readonly string[];
  required?: boolean;
  error?: string | null;
}> = ({ label, tags, onChangeTags, placeholder = 'Add item...', suggestions = [], required, error }) => {
  const [draft, setDraft] = useState('');

  const addTag = (raw: string) => {
    const clean = raw.trim();
    if (!clean) {
      return;
    }
    if (!tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      onChangeTags([...tags, clean]);
    }
    setDraft('');
  };

  const removeTag = (tag: string) => {
    onChangeTags(tags.filter((t) => t !== tag));
  };

  const filteredSuggestions = suggestions
    .filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()))
    .slice(0, 8);

  return (
    <View style={{ marginBottom: SPACING.mdLg }}>
      <Text style={styles.tagLabel}>
        {label}
        {required ? <Text style={{ color: COLORS.error }}> *</Text> : null}
      </Text>
      <View style={styles.tagInputRow}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textPlaceholder}
          style={styles.tagTextInput}
          onSubmitEditing={() => addTag(draft)}
          returnKeyType="done"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add ${label}`}
          onPress={() => addTag(draft)}
          style={styles.tagAddBtn}
        >
          <Plus size={18} color={COLORS.white} />
        </Pressable>
      </View>
      {tags.length > 0 ? (
        <View style={styles.tagList}>
          {tags.map((tag) => (
            <Pressable
              key={tag}
              onPress={() => removeTag(tag)}
              style={styles.tagPill}
              accessibilityLabel={`Remove ${tag}`}
            >
              <Text style={styles.tagPillText}>{tag}</Text>
              <X size={13} color={COLORS.brandBlue} />
            </Pressable>
          ))}
        </View>
      ) : null}
      {filteredSuggestions.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: SPACING.xsMd }}>
          <View style={{ flexDirection: 'row', gap: SPACING.xsMd }}>
            {filteredSuggestions.map((s) => (
              <Pressable key={s} onPress={() => addTag(s)} style={styles.suggestPill}>
                <Text style={styles.suggestText}>+ {s}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      ) : null}
      {error ? <Text style={styles.tagError}>{error}</Text> : null}
    </View>
  );
};

export const SnackbarHost: React.FC = () => {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { open, message, title, type, duration } = useAppSelector((s) => s.snackbar);

  useEffect(() => {
    if (!open) {
      return;
    }
    const timer = setTimeout(() => {
      dispatch(hideSnackbar());
    }, duration);
    return () => clearTimeout(timer);
  }, [open, message, duration, dispatch]);

  if (!open || !message) {
    return null;
  }

  // Aligned to Figma Section 7: TechGuild Notification & Snackbar Design System
  // (12px radius, white surface, subtle border, soft ambient shadow, semantic left-edge icon, dismiss action)
  const palette = {
    success: {
      accent: COLORS.figmaSuccess,
      iconBg: COLORS.greenPale,
      border: COLORS.greenLight,
      Icon: CheckCircle2,
    },
    error: {
      accent: COLORS.figmaError,
      iconBg: COLORS.redPale,
      border: COLORS.redLight,
      Icon: AlertCircle,
    },
    warning: {
      accent: COLORS.figmaWarning,
      iconBg: COLORS.amberPale,
      border: COLORS.amberLight,
      Icon: AlertTriangle,
    },
    info: {
      accent: COLORS.blue,
      iconBg: COLORS.paleBlue,
      border: COLORS.lightBlue,
      Icon: Info,
    },
  }[type];

  const Icon = palette.Icon;

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.snackbar,
        {
          borderColor: palette.border,
          bottom: Math.max(insets.bottom, 12) + 12,
        },
      ]}
    >
      <View style={[styles.snackAccentBar, { backgroundColor: palette.accent }]} />
      <View style={[styles.snackIconBox, { backgroundColor: palette.iconBg }]}>
        <Icon size={18} color={palette.accent} />
      </View>
      <View style={styles.flex}>
        {title ? <Text style={styles.snackTitle}>{title}</Text> : null}
        <Text style={styles.snackMsg}>{message}</Text>
      </View>
      <Pressable
        onPress={() => dispatch(hideSnackbar())}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Dismiss notification"
        style={styles.snackDismiss}
      >
        <X size={16} color={COLORS.textSecondary} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  fullScreen: { flex: 1, backgroundColor: COLORS.background },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxl,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.sm,
    paddingBottom: SPACING.smMd,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SPACING.xs,
  },
  headerTitles: {
    flex: 1,
    paddingLeft: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
  },
  headerSubtitle: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.smMd,
    marginTop: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
  },
  sectionAction: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.brandBlue,
  },
  stateCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: SPACING.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  stateIconWrap: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  stateTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
    textAlign: 'center',
  },
  stateMsg: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
    lineHeight: 20,
  },
  stateBtn: {
    marginTop: SPACING.lg,
  },
  noticeBanner: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  noticeTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: 2,
  },
  noticeMsg: {
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
  },
  stepper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.xs,
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.slate200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: {
    backgroundColor: COLORS.brandBlue,
  },
  stepDotDone: {
    backgroundColor: COLORS.success,
  },
  stepNum: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textSecondary,
  },
  stepNumActive: {
    color: COLORS.white,
  },
  stepLabel: {
    fontSize: FONT_SIZE.micro,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  stepLabelActive: {
    color: COLORS.textHeading,
    fontWeight: FONT_WEIGHT.semibold,
  },
  avatarFallback: {
    backgroundColor: COLORS.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderBlue,
  },
  avatarText: {
    color: COLORS.brandBlue,
    fontWeight: FONT_WEIGHT.bold,
  },
  dividerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.md,
    gap: SPACING.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.borderLight,
  },
  dividerLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.modal,
    borderTopRightRadius: RADIUS.modal,
    maxHeight: '90%',
    ...SHADOWS.modal,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft,
  },
  modalTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
    flex: 1,
  },
  modalBody: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  dialogBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  dialogCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.modal,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 380,
    ...SHADOWS.modal,
  },
  dialogTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
  },
  dialogMsg: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textBody,
    marginTop: SPACING.sm,
    lineHeight: 20,
  },
  dialogActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  tagLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textHeading,
    marginBottom: SPACING.xsMd,
  },
  tagInputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  tagTextInput: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
  },
  tagAddBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xsMd,
    marginTop: SPACING.sm,
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.softBlue,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.smMd,
    paddingVertical: 5,
  },
  tagPillText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.brandBlue,
    fontWeight: FONT_WEIGHT.semibold,
  },
  suggestPill: {
    backgroundColor: COLORS.slate100,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.smMd,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  suggestText: {
    fontSize: FONT_SIZE.caption,
    color: COLORS.textBody,
  },
  tagError: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  snackbar: {
    position: 'absolute',
    left: SPACING.lg,
    right: SPACING.lg,
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: SPACING.md,
    paddingRight: SPACING.md,
    paddingLeft: 0,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.smMd,
    ...SHADOWS.md,
    zIndex: 9999,
  } as ViewStyle,
  snackAccentBar: {
    width: 4,
    alignSelf: 'stretch',
  },
  snackIconBox: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  snackDismiss: {
    padding: 4,
  },
  snackTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: 1,
  },
  snackMsg: {
    color: COLORS.textBody,
    fontSize: FONT_SIZE.xs,
    lineHeight: 17,
  },
});

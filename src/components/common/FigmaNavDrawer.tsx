import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandLogo } from './BrandLogo';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getInitials } from '../../utils/validators';

export interface FigmaDrawerItem {
  label: string;
  target: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  params?: Record<string, unknown>;
}

interface FigmaNavDrawerProps {
  items: FigmaDrawerItem[];
  secondaryItems?: FigmaDrawerItem[];
  activeRoute?: string;
  userName: string;
  userRole: string;
  onNavigate: (target: string, params?: Record<string, unknown>) => void;
  onClose: () => void;
  onPressProfile?: () => void;
}

/**
 * Navigation drawer matching Figma node `1:2441` (NavDrawer):
 * - Header: TechGuild split wordmark + close X button
 * - Vertical items with active `#EEF4FF` pill and `#2563EB` icon/text
 * - Footer: `#E5E7EB` top border, blue circular avatar, full name, role, chevron
 */
export const FigmaNavDrawer: React.FC<FigmaNavDrawerProps> = ({
  items,
  secondaryItems = [],
  activeRoute,
  userName,
  userRole,
  onNavigate,
  onClose,
  onPressProfile,
}) => {
  const insets = useSafeAreaInsets();
  const displayName = userName || 'TechGuild Member';

  const renderItem = (item: FigmaDrawerItem) => {
    const Icon = item.icon;
    const active = activeRoute === item.target;
    return (
      <Pressable
        key={`${item.target}-${item.label}`}
        accessibilityRole="button"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: active }}
        onPress={() => onNavigate(item.target, item.params)}
        style={({ pressed }) => [
          styles.item,
          active && styles.itemActive,
          pressed && !active && styles.itemPressed,
        ]}
      >
        <Icon
          size={21}
          color={active ? COLORS.blue : COLORS.slate600}
          strokeWidth={active ? 2.2 : 1.8}
        />
        <Text
          style={[styles.itemLabel, active && styles.itemLabelActive]}
          numberOfLines={1}
        >
          {item.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 12) }]}>
      <View style={styles.header}>
        <BrandLogo size={32} hideMark guildColor={COLORS.blue} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          onPress={onClose}
          hitSlop={10}
          style={({ pressed }) => [styles.closeBtn, pressed && { backgroundColor: COLORS.slate100 }]}
        >
          <X size={21} color={COLORS.slate700} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {items.map(renderItem)}
        {secondaryItems.length > 0 ? (
          <>
            <View style={styles.sectionDivider} />
            {secondaryItems.map(renderItem)}
          </>
        ) : null}
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open profile for ${displayName}`}
        onPress={() => {
          if (onPressProfile) {
            onPressProfile();
          } else {
            onClose();
          }
        }}
        style={({ pressed }) => [
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 14) },
          pressed && { backgroundColor: COLORS.slate50 },
        ]}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(displayName).slice(0, 1)}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.footerName} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.footerRole} numberOfLines={1}>
            {userRole}
          </Text>
        </View>
        <ChevronRight size={18} color={COLORS.textMuted} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.lg,
    gap: 2,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.mdLg,
    height: 48,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.xxl,
  },
  itemActive: {
    backgroundColor: COLORS.paleBlue,
  },
  itemPressed: {
    backgroundColor: COLORS.slate50,
  },
  itemLabel: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textPrimary,
    flex: 1,
  },
  itemLabelActive: {
    color: COLORS.blue,
    fontWeight: FONT_WEIGHT.semibold,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: COLORS.borderSoft,
    marginVertical: SPACING.sm,
    marginHorizontal: SPACING.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.mdLg,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
  },
  footerName: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textPrimary,
  },
  footerRole: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textGrayMuted,
    marginTop: 1,
  },
});

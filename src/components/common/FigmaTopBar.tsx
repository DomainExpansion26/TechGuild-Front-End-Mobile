import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Bell, Mail, Menu, Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandLogo } from './BrandLogo';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import { getInitials } from '../../utils/validators';

interface FigmaTopBarProps {
  onMenu: () => void;
  onNotifications?: () => void;
  onMessages?: () => void;
  onProfile?: () => void;
  unreadCount?: number;
  userName?: string;
  searchPlaceholder?: string;
  onSubmitSearch?: (query: string) => void;
  showSearch?: boolean;
}

/**
 * Top bar + rounded pill search bar matching Figma mobile Dashboard (`1:2032`).
 */
export const FigmaTopBar: React.FC<FigmaTopBarProps> = ({
  onMenu,
  onNotifications,
  onMessages,
  onProfile,
  unreadCount = 0,
  userName = 'A',
  searchPlaceholder = 'Search for Clients, projects or freelancers..',
  onSubmitSearch,
  showSearch = true,
}) => {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + SPACING.xsMd }]}>
      <View style={styles.row}>
        <View style={styles.left}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
            onPress={onMenu}
            hitSlop={8}
            style={({ pressed }) => [styles.iconHit, pressed && { backgroundColor: COLORS.slate100 }]}
          >
            <Menu size={22} color={COLORS.textPrimary} />
          </Pressable>
          <BrandLogo size={28} hideMark guildColor={COLORS.blue} />
        </View>

        <View style={styles.right}>
          {onNotifications ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              onPress={onNotifications}
              hitSlop={8}
              style={({ pressed }) => [styles.iconHit, pressed && { backgroundColor: COLORS.slate100 }]}
            >
              <Bell size={21} color={COLORS.textPrimary} />
              {unreadCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                </View>
              ) : null}
            </Pressable>
          ) : null}
          {onMessages ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Messages"
              onPress={onMessages}
              hitSlop={8}
              style={({ pressed }) => [styles.iconHit, pressed && { backgroundColor: COLORS.slate100 }]}
            >
              <Mail size={21} color={COLORS.textPrimary} />
            </Pressable>
          ) : null}
          {onProfile ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              onPress={onProfile}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{getInitials(userName).slice(0, 1)}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {showSearch ? (
        <View style={styles.searchPill}>
          <Search size={18} color={COLORS.textPlaceholder} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={searchPlaceholder}
            placeholderTextColor={COLORS.textPlaceholder}
            style={styles.searchInput}
            returnKeyType="search"
            autoCapitalize="none"
            onSubmitEditing={() => onSubmitSearch?.(query.trim())}
          />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.figmaBg,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
    gap: SPACING.smMd,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  iconHit: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: COLORS.figmaError,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: FONT_WEIGHT.bold,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.bold,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.smMd,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    height: 48,
    paddingHorizontal: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    ...SHADOWS.xs,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.base,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
});

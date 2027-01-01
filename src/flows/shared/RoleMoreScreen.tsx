import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { AppCard, ScreenContainer, ScreenHeader } from '../../components';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';

export interface MenuEntry {
  label: string;
  desc?: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  target: string;
  params?: Record<string, unknown>;
  danger?: boolean;
}

export const RoleMoreScreen: React.FC<{
  navigation: any;
  title?: string;
  entries: MenuEntry[];
}> = ({ navigation, title = 'More', entries }) => (
  <ScreenContainer>
    <ScreenHeader
      title={title}
      onMenu={() => navigation.getParent?.()?.openDrawer?.()}
    />
    <ScrollView contentContainerStyle={styles.body}>
      <AppCard style={{ padding: 0 }}>
        {entries.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={item.label}
              onPress={() => navigation.navigate(item.target, item.params)}
              style={[styles.row, idx > 0 && styles.borderTop]}
            >
              <View style={[styles.iconBox, item.danger && { backgroundColor: COLORS.redPale }]}>
                <Icon size={18} color={item.danger ? COLORS.error : COLORS.brandBlue} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, item.danger && { color: COLORS.error }]}>{item.label}</Text>
                {item.desc ? <Text style={styles.desc}>{item.desc}</Text> : null}
              </View>
              <ChevronRight size={18} color={COLORS.textMuted} />
            </Pressable>
          );
        })}
      </AppCard>
    </ScrollView>
  </ScreenContainer>
);

const styles = StyleSheet.create({
  body: { padding: SPACING.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.lg },
  borderTop: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.borderSoft },
  iconBox: { width: 38, height: 38, borderRadius: 10, backgroundColor: COLORS.iceBlue, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 2 },
});

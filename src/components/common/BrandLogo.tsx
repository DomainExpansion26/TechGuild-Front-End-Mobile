import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';

interface TechGuildMarkProps {
  size?: number;
  color?: string;
}

export const TechGuildMark: React.FC<TechGuildMarkProps> = ({
  size = 30,
  color = COLORS.navyBlue,
}) => (
  <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <Path d="M5 4H27V26H11" stroke={color} strokeWidth={3} strokeLinecap="butt" strokeLinejoin="miter" />
    <Path d="M5 4V28H27V22" stroke={color} strokeWidth={3} strokeLinecap="butt" strokeLinejoin="miter" />
    <Path
      d="M11.5 14.5H20.5M16 10V24C16 26 17 27 19.5 27H21"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="butt"
      strokeLinejoin="miter"
    />
  </Svg>
);

interface BrandLogoProps {
  size?: number;
  inverted?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 28, inverted = false }) => (
  <View style={styles.row} accessibilityRole="image" accessibilityLabel="TechGuild">
    <TechGuildMark size={size} color={inverted ? COLORS.white : COLORS.navyBlue} />
    <Text style={[styles.text, { fontSize: size * 0.78 }]}>
      <Text style={{ color: inverted ? COLORS.white : COLORS.midnight }}>Tech</Text>
      <Text style={{ color: inverted ? COLORS.lightBlue : COLORS.brandBlue }}>Guild</Text>
    </Text>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  text: {
    fontWeight: FONT_WEIGHT.bold,
    fontSize: FONT_SIZE.xxl,
    letterSpacing: -0.4,
  },
});

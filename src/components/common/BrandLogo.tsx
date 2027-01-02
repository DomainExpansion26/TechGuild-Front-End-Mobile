import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';

const BRAND_MARK = require('../../assets/images/brand-mark.png');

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
  /** Matches website Auth/Nav monochrome wordmark when true; dark+blue split when false. */
  monochrome?: boolean;
  /** Hide the icon mark and render the crisp split wordmark used in Figma mobile headers/drawers. */
  hideMark?: boolean;
  /** Override the "Guild" accent color (defaults to brandBlue, or #2563EB on mobile headers). */
  guildColor?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 28,
  inverted = false,
  monochrome = false,
  hideMark = false,
  guildColor: guildColorOverride,
}) => {
  const guildColor =
    guildColorOverride ||
    (inverted
      ? monochrome
        ? COLORS.white
        : COLORS.lightBlue
      : monochrome
      ? COLORS.blackSoft
      : COLORS.brandBlue);

  return (
    <View style={styles.row} accessibilityRole="image" accessibilityLabel="TechGuild">
      {!hideMark ? (
        <Image
          source={BRAND_MARK}
          resizeMode="contain"
          style={[
            { width: size, height: size },
            inverted ? { tintColor: COLORS.white } : null,
          ]}
        />
      ) : null}
      <Text style={[styles.text, { fontSize: Math.round(size * 0.78) }]}>
        <Text style={{ color: inverted ? COLORS.white : COLORS.blackSoft }}>Tech</Text>
        <Text style={{ color: guildColor }}>Guild</Text>
      </Text>
    </View>
  );
};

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
    includeFontPadding: false,
  },
});

export { COLOR_PALETTE, COLORS } from './colors';
export type { ColorToken } from './colors';
export { FONT_FAMILY, FONT_WEIGHT, FONT_SIZE, LINE_HEIGHT, TEXT_STYLES } from './typography';
export { SPACING } from './spacing';
export { RADIUS } from './radius';
export { SHADOWS } from './shadows';

import { COLORS } from './colors';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT, LINE_HEIGHT, TEXT_STYLES } from './typography';
import { SPACING } from './spacing';
import { RADIUS } from './radius';
import { SHADOWS } from './shadows';

export const theme = {
  colors: COLORS,
  fontFamily: FONT_FAMILY,
  fontSize: FONT_SIZE,
  fontWeight: FONT_WEIGHT,
  lineHeight: LINE_HEIGHT,
  textStyles: TEXT_STYLES,
  spacing: SPACING,
  radius: RADIUS,
  shadows: SHADOWS,
} as const;

export default theme;

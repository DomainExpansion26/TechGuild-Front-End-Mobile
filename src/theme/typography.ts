import { TextStyle } from 'react-native';
import { Platform } from 'react-native';

/**
 * Inter font family mapping for Android & iOS.
 * When Inter TTF files are placed in `src/assets/fonts/` and linked via
 * `react-native-asset`, React Native resolves these exact font names.
 * Falls back gracefully to system font if font files are not yet bundled.
 */
export const FONT_FAMILY = {
  regular: Platform.select({ ios: 'Inter-Regular', android: 'Inter-Regular', default: 'System' }),
  medium: Platform.select({ ios: 'Inter-Medium', android: 'Inter-Medium', default: 'System' }),
  semibold: Platform.select({ ios: 'Inter-SemiBold', android: 'Inter-SemiBold', default: 'System' }),
  bold: Platform.select({ ios: 'Inter-Bold', android: 'Inter-Bold', default: 'System' }),
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
} as const;

export const FONT_WEIGHT = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const FONT_SIZE = {
  micro: 10,
  caption: 11,
  xs: 12,
  sm: 13,
  md: 14,
  base: 15,
  lg: 16,
  xl: 18,
  xxl: 20,
  title: 24,
  titleLg: 28,
  heading: 32,
} as const;

export const LINE_HEIGHT = {
  tight: 1.2,
  snug: 1.35,
  normal: 1.5,
  relaxed: 1.65,
} as const;

export const TEXT_STYLES: Record<string, TextStyle> = {
  display: {
    fontSize: FONT_SIZE.heading,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: Math.round(FONT_SIZE.heading * LINE_HEIGHT.tight),
  },
  h1: {
    fontSize: FONT_SIZE.title,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: Math.round(FONT_SIZE.title * LINE_HEIGHT.tight),
  },
  h2: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: Math.round(FONT_SIZE.xxl * LINE_HEIGHT.snug),
  },
  h3: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: Math.round(FONT_SIZE.xl * LINE_HEIGHT.snug),
  },
  subtitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: Math.round(FONT_SIZE.lg * LINE_HEIGHT.snug),
  },
  body: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.regular,
    lineHeight: Math.round(FONT_SIZE.md * LINE_HEIGHT.normal),
  },
  bodySm: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.regular,
    lineHeight: Math.round(FONT_SIZE.sm * LINE_HEIGHT.normal),
  },
  label: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    lineHeight: Math.round(FONT_SIZE.md * LINE_HEIGHT.snug),
  },
  labelSm: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: Math.round(FONT_SIZE.xs * LINE_HEIGHT.snug),
  },
  caption: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.regular,
    lineHeight: Math.round(FONT_SIZE.xs * LINE_HEIGHT.snug),
  },
  micro: {
    fontSize: FONT_SIZE.micro,
    fontWeight: FONT_WEIGHT.medium,
    lineHeight: 14,
  },
  button: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: 20,
  },
};

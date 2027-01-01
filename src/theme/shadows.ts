import { Platform, ViewStyle } from 'react-native';

export const SHADOWS: Record<'none' | 'xs' | 'sm' | 'md' | 'card' | 'modal' | 'primaryBtn', ViewStyle> = {
  none: {},
  xs: Platform.select({
    ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3 },
    android: { elevation: 1 },
    default: {},
  }),
  sm: Platform.select({
    ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6 },
    android: { elevation: 2 },
    default: {},
  }),
  md: Platform.select({
    ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12 },
    android: { elevation: 4 },
    default: {},
  }),
  card: Platform.select({
    ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
    android: { elevation: 2 },
    default: {},
  }),
  modal: Platform.select({
    ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.2, shadowRadius: 24 },
    android: { elevation: 10 },
    default: {},
  }),
  primaryBtn: Platform.select({
    ios: { shadowColor: '#103CA4', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10 },
    android: { elevation: 3 },
    default: {},
  }),
};

import { TextStyle } from 'react-native';

export const colors = {
  water: '#1E6FD9',
  waterLight: '#9EC3F2',
  waterTint: '#E8F1FC',
  calories: '#C62F26',
  caloriesTint: '#FBEAE9',
  steps: '#178A4B',
  stepsTint: '#E6F4EC',
  background: '#F6F8FB',
  surface: '#FFFFFF',
  ink: '#1B2430',
  muted: '#5B6675',
  error: '#B3261E',
  errorTint: '#FCEAE8',
  border: '#E2E8F0',
  track: '#E8EEF5',
  overlay: 'rgba(27, 36, 48, 0.45)',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  card: 16,
  pill: 999,
} as const;

export const fontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const typography: Record<string, TextStyle> = {
  h1: {
    fontFamily: fontFamily.bold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.ink,
  },
  h2: {
    fontFamily: fontFamily.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.ink,
  },
  title: {
    fontFamily: fontFamily.semibold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
  },
  metricValue: {
    fontFamily: fontFamily.bold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.ink,
  },
};

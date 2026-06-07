import { TextStyle, Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

type FontWeight = TextStyle['fontWeight'];

const weights = {
  regular: '400' as FontWeight,
  medium: '500' as FontWeight,
  semibold: '600' as FontWeight,
  bold: '700' as FontWeight,
};

export const typography = {
  /** 40px — Hero headlines (Apple-style) */
  hero: {
    fontFamily,
    fontSize: 40,
    lineHeight: 44,
    fontWeight: weights.bold,
    letterSpacing: -0.8,
  } as TextStyle,

  displayLarge: {
    fontFamily,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: weights.bold,
    letterSpacing: -0.5,
  } as TextStyle,

  displayMedium: {
    fontFamily,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: weights.bold,
    letterSpacing: -0.4,
  } as TextStyle,

  headingLarge: {
    fontFamily,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: weights.semibold,
    letterSpacing: -0.3,
  } as TextStyle,

  headingMedium: {
    fontFamily,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: weights.semibold,
    letterSpacing: -0.2,
  } as TextStyle,

  headingSmall: {
    fontFamily,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: weights.semibold,
    letterSpacing: -0.1,
  } as TextStyle,

  bodyLarge: {
    fontFamily,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: weights.regular,
    letterSpacing: -0.2,
  } as TextStyle,

  bodyMedium: {
    fontFamily,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: weights.regular,
    letterSpacing: -0.1,
  } as TextStyle,

  bodySmall: {
    fontFamily,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: weights.regular,
  } as TextStyle,

  caption: {
    fontFamily,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: weights.medium,
    letterSpacing: 0.2,
  } as TextStyle,

  eyebrow: {
    fontFamily,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: weights.semibold,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  } as TextStyle,

  tiny: {
    fontFamily,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: weights.medium,
    letterSpacing: 0.1,
  } as TextStyle,

  button: {
    fontFamily,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: weights.medium,
    letterSpacing: -0.1,
  } as TextStyle,

  buttonLarge: {
    fontFamily,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: weights.semibold,
    letterSpacing: -0.2,
  } as TextStyle,

  metric: {
    fontFamily,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: weights.bold,
    letterSpacing: -0.6,
  } as TextStyle,

  metricLarge: {
    fontFamily,
    fontSize: 48,
    lineHeight: 52,
    fontWeight: weights.bold,
    letterSpacing: -1,
  } as TextStyle,
} as const;

export { weights as fontWeights };

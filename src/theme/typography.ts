import { TextStyle, Platform } from 'react-native';

/**
 * Hospital Smart Queue — Typography Scale
 * Uses system fonts for reliability; swap to custom fonts (Inter, etc.) later.
 */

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
  extrabold: '800' as FontWeight,
};

/** Pre-composed text styles for consistent hierarchy */
export const typography = {
  /** 28px — Main screen titles */
  displayLarge: {
    fontFamily,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: weights.extrabold,
    letterSpacing: -0.3,
  } as TextStyle,

  /** 24px — Section headers, dashboard numbers */
  displayMedium: {
    fontFamily,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: weights.bold,
    letterSpacing: -0.2,
  } as TextStyle,

  /** 20px — Card titles, modal headers */
  headingLarge: {
    fontFamily,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: weights.bold,
    letterSpacing: -0.1,
  } as TextStyle,

  /** 17px — Sub-section headers */
  headingMedium: {
    fontFamily,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: weights.semibold,
  } as TextStyle,

  /** 15px — Card subtitles, form labels */
  headingSmall: {
    fontFamily,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: weights.semibold,
  } as TextStyle,

  /** 15px — Main body text */
  bodyLarge: {
    fontFamily,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: weights.regular,
  } as TextStyle,

  /** 14px — Secondary body text, descriptions */
  bodyMedium: {
    fontFamily,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: weights.regular,
  } as TextStyle,

  /** 13px — Tertiary text, metadata */
  bodySmall: {
    fontFamily,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: weights.regular,
  } as TextStyle,

  /** 12px — Badges, tags, captions */
  caption: {
    fontFamily,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: weights.medium,
  } as TextStyle,

  /** 11px — Smallest text, timestamps */
  tiny: {
    fontFamily,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: weights.medium,
    letterSpacing: 0.2,
  } as TextStyle,

  /** 14px bold — Buttons, CTAs */
  button: {
    fontFamily,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: weights.semibold,
    letterSpacing: 0.1,
  } as TextStyle,

  /** 15px bold — Large buttons */
  buttonLarge: {
    fontFamily,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: weights.bold,
    letterSpacing: 0.1,
  } as TextStyle,

  /** 32px — Big stat numbers on dashboard */
  metric: {
    fontFamily,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: weights.bold,
    letterSpacing: -0.5,
  } as TextStyle,

  /** 40px — Hero numbers */
  metricLarge: {
    fontFamily,
    fontSize: 40,
    lineHeight: 48,
    fontWeight: weights.extrabold,
    letterSpacing: -0.8,
  } as TextStyle,
} as const;

export { weights as fontWeights };

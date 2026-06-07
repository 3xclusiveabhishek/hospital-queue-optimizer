/**
 * Professional Medical Design Palette
 * Healthcare-inspired blues, teals, and refined status colors
 * Focus: Trust, clarity, and professional appearance
 */

export const palette = {
  // Healthcare primary - calming teal/blue
  medical50: '#F0F9FB',
  medical100: '#D1EEF5',
  medical200: '#A3DDEB',
  medical300: '#75CCDE',
  medical400: '#47BBD1',
  medical500: '#1B92AC',
  medical600: '#157A90',
  medical700: '#0F6278',

  // Secondary accent - professional blue
  blue50: '#EBF5FF',
  blue100: '#D1E7FF',
  blue200: '#A3D3FF',
  blue300: '#74BEFF',
  blue400: '#4B9FFF',
  blue500: '#2563EB',
  blue600: '#1D4ED8',
  blue700: '#1E40AF',

  // Status - refined and distinct
  green50: '#F0FDF4',
  green100: '#DCFCE7',
  green500: '#22C55E',
  green600: '#16A34A',
  green700: '#15803D',

  red50: '#FEF2F2',
  red100: '#FEE2E2',
  red500: '#EF4444',
  red600: '#DC2626',
  red700: '#B91C1C',

  amber50: '#FFFBEB',
  amber100: '#FEF3C7',
  amber500: '#F59E0B',
  amber600: '#D97706',
  amber700: '#B45309',

  purple50: '#F3E8FF',
  purple100: '#E9D5FF',
  purple500: '#A855F7',
  purple600: '#9333EA',

  // Neutrals - refined grays
  white: '#FFFFFF',
  gray50: '#FAFAFA',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',
  black: '#000000',
} as const;

export const colors = {
  // Backgrounds
  background: palette.gray50,
  backgroundSecondary: palette.white,
  surface: palette.white,
  surfaceElevated: palette.white,
  surfaceDark: palette.gray900,

  // Borders
  border: palette.gray300,
  borderLight: palette.gray200,
  borderFocus: palette.medical600,
  borderSubtle: palette.gray100,

  // Primary brand
  primary: palette.medical600,
  primaryLight: palette.medical50,
  primaryMuted: '#E8F4F8',
  primaryDark: palette.medical700,
  primaryAccent: palette.blue500,

  // Text hierarchy
  textPrimary: palette.gray900,
  textSecondary: palette.gray600,
  textTertiary: palette.gray500,
  textOnPrimary: palette.white,
  textOnDark: palette.white,
  textOnDanger: palette.white,
  textMuted: palette.gray400,

  // Status colors - Priority levels
  critical: palette.red600,
  criticalBg: palette.red50,
  criticalLight: palette.red100,

  high: palette.amber600,
  highBg: palette.amber50,
  highLight: palette.amber100,

  medium: palette.blue600,
  mediumBg: palette.blue50,
  mediumLight: palette.blue100,

  low: palette.green600,
  lowBg: palette.green50,
  lowLight: palette.green100,

  // Semantic colors
  success: palette.green600,
  successBg: palette.green50,
  successLight: palette.green100,

  warning: palette.amber500,
  warningBg: palette.amber50,
  warningLight: palette.amber100,

  danger: palette.red600,
  dangerBg: palette.red50,
  dangerLight: palette.red100,

  info: palette.blue500,
  infoBg: palette.blue50,
  infoLight: palette.blue100,

  ai: palette.purple500,
  aiBg: palette.purple50,
  aiLight: palette.purple100,

  overlay: 'rgba(0, 0, 0, 0.4)',
  overlayLight: 'rgba(0, 0, 0, 0.04)',

  shadow: 'rgba(0, 0, 0, 0.06)',
  shadowMedium: 'rgba(0, 0, 0, 0.1)',
  shadowHeavy: 'rgba(0, 0, 0, 0.16)',
} as const;

export const gradients = {
  primaryHeader: [palette.blue500, palette.blue600],
  darkHero: [palette.gray800, '#2C2C2E'],
  successBar: [palette.green500, palette.green600],
  dangerBar: [palette.red500, palette.red600],
  warmCard: [palette.gray50, palette.white],
  coolCard: [palette.blue50, palette.white],
  aiGlow: [palette.purple500, palette.purple600],
} as const;

export const priorityColors = {
  critical: { bg: colors.criticalBg, text: colors.critical, label: 'Critical' },
  high: { bg: colors.highBg, text: colors.high, label: 'High' },
  medium: { bg: colors.mediumBg, text: colors.medium, label: 'Medium' },
  low: { bg: colors.lowBg, text: colors.low, label: 'Low' },
} as const;

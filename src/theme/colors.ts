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

  // Glassmorphism surfaces (dark theme)
  glassTint: 'rgba(255, 255, 255, 0.08)',
  glassTintLight: 'rgba(255, 255, 255, 0.05)',
  glassTintStrong: 'rgba(255, 255, 255, 0.12)',
  glassStroke: 'rgba(255, 255, 255, 0.15)',
  glassStrokeLight: 'rgba(255, 255, 255, 0.08)',
  glassStrokeStrong: 'rgba(255, 255, 255, 0.25)',
  glassGlow: 'rgba(255, 255, 255, 0.05)',
} as const;

export const colors = {
  // Backgrounds - dark gradient theme
  background: '#0B1220',
  backgroundSecondary: '#111B2A',
  surface: 'rgba(255, 255, 255, 0.07)',
  surfaceElevated: 'rgba(255, 255, 255, 0.10)',
  surfaceDark: '#0A0F1A',
  surfaceCard: '#1E293B',

  // Borders
  border: 'rgba(255, 255, 255, 0.12)',
  borderLight: 'rgba(255, 255, 255, 0.07)',
  borderFocus: 'rgba(59, 130, 246, 0.6)',
  borderSubtle: 'rgba(255, 255, 255, 0.05)',

  // Primary brand
  primary: '#3B82F6',
  primaryLight: palette.blue400,
  primaryMuted: 'rgba(59, 130, 246, 0.15)',
  primaryDark: '#1D4ED8',
  primaryAccent: palette.blue500,

  // Text hierarchy - light on dark
  textPrimary: '#F9FAFB',
  textSecondary: '#CBD5E1',
  textTertiary: '#94A3B8',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#F9FAFB',
  textOnDanger: '#FFFFFF',
  textMuted: '#64748B',

  // Status colors - Priority levels
  critical: palette.red500,
  criticalBg: 'rgba(239, 68, 68, 0.18)',
  criticalLight: 'rgba(239, 68, 68, 0.25)',

  high: palette.amber500,
  highBg: 'rgba(245, 158, 11, 0.18)',
  highLight: 'rgba(245, 158, 11, 0.25)',

  medium: palette.blue500,
  mediumBg: 'rgba(59, 130, 246, 0.18)',
  mediumLight: 'rgba(59, 130, 246, 0.25)',

  low: palette.green500,
  lowBg: 'rgba(34, 197, 94, 0.18)',
  lowLight: 'rgba(34, 197, 94, 0.25)',

  // Semantic colors
  success: palette.green500,
  successBg: 'rgba(34, 197, 94, 0.18)',
  successLight: 'rgba(34, 197, 94, 0.25)',

  warning: palette.amber500,
  warningBg: 'rgba(245, 158, 11, 0.18)',
  warningLight: 'rgba(245, 158, 11, 0.25)',

  danger: palette.red600,
  dangerBg: 'rgba(239, 68, 68, 0.18)',
  dangerLight: 'rgba(239, 68, 68, 0.25)',

  info: palette.blue400,
  infoBg: 'rgba(59, 130, 246, 0.18)',
  infoLight: 'rgba(59, 130, 246, 0.25)',

  ai: palette.purple500,
  aiBg: 'rgba(168, 85, 247, 0.18)',
  aiLight: 'rgba(168, 85, 247, 0.25)',

  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.2)',

  shadow: 'rgba(0, 0, 0, 0.3)',
  shadowMedium: 'rgba(0, 0, 0, 0.4)',
  shadowHeavy: 'rgba(0, 0, 0, 0.5)',
} as const;

export const gradients = {
  appBackground: ['#0B1220', '#1A1F2E', '#0F172A'],
  primaryHeader: [palette.blue500, palette.blue600],
  primaryGradient: ['#00D2FF', '#3A7BD5'],
  primaryGradientAlt: ['#667EEA', '#764BA2'],
  darkHero: [palette.gray800, '#2C2C2E'],
  successBar: [palette.green500, palette.green600],
  dangerBar: [palette.red500, palette.red600],
  warmCard: [palette.gray50, palette.white],
  coolCard: [palette.blue50, palette.white],
  aiGlow: [palette.purple500, palette.purple600],
  glassCard: ['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.04)'],
  glassCardLight: ['rgba(255,255,255,0.18)', 'rgba(255,255,255,0.08)'],
  glassBorder: 'rgba(255,255,255,0.15)',
  glassBorderLight: 'rgba(255,255,255,0.08)',
  glassBorderFocus: 'rgba(255,255,255,0.35)',
  glassShadow: 'rgba(0,0,0,0.25)',
  glassTint: 'rgba(255,255,255,0.06)',
  glassTintHover: 'rgba(255,255,255,0.12)',
} as const;

export const priorityColors = {
  critical: { bg: colors.criticalBg, text: colors.critical, label: 'Critical', glow: 'rgba(239,68,68,0.35)' },
  high: { bg: colors.highBg, text: colors.high, label: 'High', glow: 'rgba(245,158,11,0.35)' },
  medium: { bg: colors.mediumBg, text: colors.medium, label: 'Medium', glow: 'rgba(59,130,246,0.35)' },
  low: { bg: colors.lowBg, text: colors.low, label: 'Low', glow: 'rgba(34,197,94,0.35)' },
} as const;

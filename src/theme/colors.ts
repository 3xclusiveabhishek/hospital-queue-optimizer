/**
 * Hospital Smart Queue — Design System Colors
 * Modern Medical palette: clean whites, soft blues, clinical greens,
 * with strong status indicators for triage severity.
 */

export const palette = {
  // Brand blues
  blue50: '#EEF4FF',
  blue100: '#DCE8FF',
  blue200: '#B9D0FF',
  blue300: '#8AB4FF',
  blue400: '#5A94FF',
  blue500: '#1456C5',
  blue600: '#0F3F94',
  blue700: '#0B2D6B',

  // Clinical greens
  green50: '#ECFDF3',
  green100: '#D1FADF',
  green200: '#A6F4C5',
  green300: '#6CE9A6',
  green400: '#32D583',
  green500: '#12B76A',
  green600: '#027A48',
  green700: '#05603A',

  // Alert reds
  red50: '#FEF3F2',
  red100: '#FEE4E2',
  red200: '#FECDCA',
  red300: '#FDA29B',
  red400: '#F97066',
  red500: '#F04438',
  red600: '#D92D20',
  red700: '#B42318',

  // Warning ambers
  amber50: '#FFFAEB',
  amber100: '#FEF0C7',
  amber200: '#FEDF89',
  amber300: '#FEC84B',
  amber400: '#FDB022',
  amber500: '#F79009',
  amber600: '#DC6803',
  amber700: '#B54708',

  // Purple (AI/triage)
  purple50: '#F4F3FF',
  purple100: '#EBE9FE',
  purple200: '#D9D6FE',
  purple300: '#BDB4FE',
  purple400: '#9B8AFB',
  purple500: '#7A5AF8',
  purple600: '#6938EF',
  purple700: '#5925DC',

  // Neutrals
  white: '#FFFFFF',
  gray50: '#F9FAFB',
  gray100: '#F2F4F7',
  gray200: '#EAECF0',
  gray300: '#D0D5DD',
  gray400: '#98A2B3',
  gray500: '#667085',
  gray600: '#475467',
  gray700: '#344054',
  gray800: '#1D2939',
  gray900: '#101828',
  black: '#000000',
} as const;

export const colors = {
  // Backgrounds
  background: '#F4F7FB',
  backgroundSecondary: palette.gray50,
  surface: palette.white,
  surfaceElevated: palette.white,

  // Borders
  border: '#DCE3EF',
  borderLight: palette.gray200,
  borderFocus: palette.blue400,

  // Brand
  primary: palette.blue500,
  primaryLight: palette.blue100,
  primaryMuted: '#DCE8FF',
  primaryDark: palette.blue700,

  // Text
  textPrimary: '#10203A',
  textSecondary: '#46556E',
  textTertiary: palette.gray400,
  textOnPrimary: palette.white,
  textOnDanger: palette.white,

  // Status / Triage severity
  critical: palette.red600,
  criticalBg: palette.red50,
  criticalLight: palette.red100,

  high: palette.amber600,
  highBg: palette.amber50,
  highLight: palette.amber100,

  medium: palette.blue500,
  mediumBg: palette.blue50,
  mediumLight: palette.blue100,

  low: palette.green600,
  lowBg: palette.green50,
  lowLight: palette.green100,

  // Semantic
  success: palette.green600,
  successBg: palette.green50,
  successLight: palette.green100,

  warning: palette.amber600,
  warningBg: palette.amber50,
  warningLight: palette.amber100,

  danger: palette.red600,
  dangerBg: palette.red50,
  dangerLight: palette.red100,

  info: palette.blue500,
  infoBg: palette.blue50,
  infoLight: palette.blue100,

  // AI / Triage assist
  ai: palette.purple500,
  aiBg: palette.purple50,
  aiLight: palette.purple100,

  // Overlays
  overlay: 'rgba(16, 32, 58, 0.5)',
  overlayLight: 'rgba(16, 32, 58, 0.08)',

  // Shadows (used with elevation)
  shadow: 'rgba(16, 24, 40, 0.08)',
  shadowMedium: 'rgba(16, 24, 40, 0.12)',
  shadowHeavy: 'rgba(16, 24, 40, 0.18)',
} as const;

/** Gradient presets (for LinearGradient usage) */
export const gradients = {
  primaryHeader: [palette.blue500, palette.blue600],
  successBar: [palette.green400, palette.green600],
  dangerBar: [palette.red400, palette.red600],
  warmCard: ['#FFF8F0', '#FFF1E3'],
  coolCard: ['#F0F7FF', '#E3EEFF'],
  aiGlow: [palette.purple400, palette.purple600],
} as const;

/** Priority-to-color mapping for triage badges */
export const priorityColors = {
  critical: { bg: colors.criticalLight, text: colors.critical, label: 'Critical' },
  high: { bg: colors.highLight, text: colors.high, label: 'High' },
  medium: { bg: colors.mediumLight, text: colors.medium, label: 'Medium' },
  low: { bg: colors.lowLight, text: colors.low, label: 'Low' },
} as const;

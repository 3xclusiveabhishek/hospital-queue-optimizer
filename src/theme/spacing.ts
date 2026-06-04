/**
 * Hospital Smart Queue — Spacing & Layout Tokens
 * 4px base scale for pixel-perfect consistency.
 */

/** Core spacing scale (multiples of 4) */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
} as const;

/** Border radius tokens */
export const radii = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 999,
} as const;

/** Screen-level padding */
export const screenPadding = {
  horizontal: spacing.lg,
  vertical: spacing.lg,
} as const;

/** Elevation / shadow presets for cards */
export const elevation = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  xl: {
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 10,
  },
} as const;

/** Common layout patterns */
export const layout = {
  /** Standard card style */
  card: {
    borderRadius: radii.lg,
    padding: spacing.lg,
    ...elevation.sm,
  },
  /** Elevated card (modals, floating) */
  cardElevated: {
    borderRadius: radii.xl,
    padding: spacing.xl,
    ...elevation.md,
  },
  /** Input field sizing */
  input: {
    height: 48,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
  },
  /** Large button sizing */
  buttonLarge: {
    height: 52,
    borderRadius: radii.md,
    paddingHorizontal: spacing['2xl'],
  },
  /** Standard button sizing */
  button: {
    height: 44,
    borderRadius: radii.md,
    paddingHorizontal: spacing.xl,
  },
} as const;

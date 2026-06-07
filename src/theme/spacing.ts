/**
 * Apple-inspired spacing — generous whitespace, soft elevation.
 */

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
  '7xl': 80,
} as const;

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  '2xl': 28,
  full: 999,
} as const;

export const screenPadding = {
  horizontal: spacing.xl,
  vertical: spacing.lg,
} as const;

export const elevation = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 6,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 32,
    elevation: 10,
  },
} as const;

export const layout = {
  card: {
    borderRadius: radii.lg,
    padding: spacing.xl,
    ...elevation.sm,
  },
  cardElevated: {
    borderRadius: radii.xl,
    padding: spacing['2xl'],
    ...elevation.md,
  },
  input: {
    height: 50,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
  },
  buttonLarge: {
    height: 50,
    borderRadius: radii.full,
    paddingHorizontal: spacing['2xl'],
  },
  button: {
    height: 44,
    borderRadius: radii.full,
    paddingHorizontal: spacing.xl,
  },
} as const;

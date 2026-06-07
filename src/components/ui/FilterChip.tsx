import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, typography, spacing, radii, glassElevation, glassBorder, glassSurface } from '../../theme';

interface FilterChipProps {
  label: string;
  active?: boolean;
  onPress: () => void;
}

export function FilterChip({ label, active, onPress }: FilterChipProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.chip,
        active && styles.chipActive,
        pressed && styles.chipPressed,
      ]}
      onPress={onPress}
    >
      <Text style={[styles.text, active && styles.textActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  chipActive: {
    backgroundColor: glassSurface.tintPrimary,
    borderColor: colors.primary,
    borderWidth: glassBorder.width,
  },
  chipPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.97 }],
    backgroundColor: glassSurface.tintHover,
  },
  text: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  textActive: {
    color: colors.textOnPrimary,
    fontWeight: '700',
  },
});

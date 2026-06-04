import { StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, elevation } from '../theme';

interface StatChipProps {
  label: string;
  value: string | number;
  accent?: string;
}

export function StatChip({ label, value, accent }: StatChipProps) {
  return (
    <View style={styles.container}>
      <Text style={[styles.value, accent ? { color: accent } : undefined]}>
        {value}
      </Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 82,
    borderRadius: radii.lg,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: '#C4D6FF',
    padding: spacing.md,
    justifyContent: 'center',
    ...elevation.sm,
  },
  value: {
    ...typography.displayMedium,
    color: colors.primary,
  },
  label: {
    marginTop: spacing.xs,
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});

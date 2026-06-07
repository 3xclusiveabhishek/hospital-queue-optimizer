import { StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii } from '../theme';

interface StatChipProps {
  label: string;
  value: string | number;
  accent?: string;
}

export function StatChip({ label, value, accent }: StatChipProps) {
  return (
    <View style={styles.container}>
      <Text style={[styles.value, accent ? { color: accent } : undefined]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 100,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  value: {
    ...typography.metric,
    color: colors.primary,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
  },
  label: {
    marginTop: spacing.xs,
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
    letterSpacing: 0.2,
  },
});

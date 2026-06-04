import { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, elevation } from '../theme';

interface SectionCardProps {
  title: string;
  subtitle?: string;
}

export function SectionCard({ title, subtitle, children }: PropsWithChildren<SectionCardProps>) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...elevation.sm,
  },
  title: {
    ...typography.headingMedium,
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: spacing.xs,
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  content: {
    marginTop: spacing.md,
  },
});

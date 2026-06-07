import { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, elevation } from '../theme';

interface SectionCardProps {
  title: string;
  subtitle?: string;
  variant?: 'default' | 'elevated' | 'muted';
}

export function SectionCard({ 
  title, 
  subtitle, 
  children,
  variant = 'default'
}: PropsWithChildren<SectionCardProps>) {
  return (
    <View style={[
      styles.container,
      variant === 'elevated' && styles.elevated,
      variant === 'muted' && styles.muted,
    ]}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  elevated: {
    borderColor: 'transparent',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  muted: {
    backgroundColor: colors.background,
    borderColor: colors.borderLight,
  },
  header: {
    marginBottom: spacing.md,
  },
  title: {
    ...typography.headingMedium,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  content: {
    marginTop: spacing.md,
  },
});

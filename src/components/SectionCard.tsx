import { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, glassElevation, glassBorder, glassSurface } from '../theme';

interface SectionCardProps {
  title: string;
  subtitle?: string;
  variant?: 'default' | 'elevated' | 'muted' | 'gradient';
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
      variant === 'gradient' && styles.gradient,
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
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  elevated: {
    backgroundColor: glassSurface.tintStrong,
    borderWidth: glassBorder.width,
    borderColor: glassBorder.colorFocus,
    ...glassElevation.md,
  },
  muted: {
    backgroundColor: glassSurface.tintLight,
    borderColor: glassBorder.colorLight,
    ...glassElevation.none,
  },
  gradient: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: glassBorder.width,
    borderColor: glassBorder.colorActive,
    ...glassElevation.md,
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

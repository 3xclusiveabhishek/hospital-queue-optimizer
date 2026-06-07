import { StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing } from '../../theme';

interface ScreenHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
}

export function ScreenHero({ eyebrow, title, subtitle, dark }: ScreenHeroProps) {
  return (
    <View style={styles.container}>
      {eyebrow ? (
        <Text style={[styles.eyebrow, dark && styles.eyebrowDark]}>{eyebrow}</Text>
      ) : null}
      <Text style={[styles.title, dark && styles.titleDark]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, dark && styles.subtitleDark]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing['2xl'],
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  eyebrowDark: {
    color: 'rgba(255,255,255,0.72)',
  },
  title: {
    ...typography.displayLarge,
    color: colors.textPrimary,
  },
  titleDark: {
    color: colors.textOnDark,
  },
  subtitle: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    maxWidth: 520,
  },
  subtitleDark: {
    color: 'rgba(255,255,255,0.72)',
  },
});

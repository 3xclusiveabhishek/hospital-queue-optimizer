import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, elevation } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { UserRole } from '../../types/domain';

interface RoleOption {
  role: UserRole;
  code: string;
  title: string;
  description: string;
  accent: string;
}

const roles: RoleOption[] = [
  {
    role: 'patient',
    code: 'PT',
    title: 'Patient',
    description: 'Self check-in, queue position, wait-time updates, and nearby hospital load.',
    accent: colors.primary,
  },
  {
    role: 'nurse',
    code: 'NR',
    title: 'Nurse',
    description: 'Triage assessments, vitals, risk flags, priority scoring, and overrides.',
    accent: colors.success,
  },
  {
    role: 'doctor',
    code: 'DR',
    title: 'Doctor',
    description: 'Assigned patients, next case, treatment status, and urgent worklist.',
    accent: colors.warning,
  },
  {
    role: 'admin',
    code: 'AD',
    title: 'Administrator',
    description: 'Operations dashboard, resources, surge forecast, and audit trail.',
    accent: colors.ai,
  },
];

export function RoleSelectScreen() {
  const demoLogin = useAuthStore((s) => s.demoLogin);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Hackathon demo</Text>
        <Text style={styles.title}>Select Your Role</Text>
        <Text style={styles.subtitle}>
          Each role opens a different dashboard so judges can see the complete hospital flow.
        </Text>
      </View>

      <View style={styles.cardsContainer}>
        {roles.map((r) => (
          <Pressable
            key={r.role}
            style={({ pressed }) => [styles.card, { borderLeftColor: r.accent }, pressed && styles.cardPressed]}
            onPress={() => demoLogin(r.role)}
          >
            <View style={[styles.iconCircle, { backgroundColor: r.accent + '18' }]}>
              <Text style={[styles.icon, { color: r.accent }]}>{r.code}</Text>
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{r.title}</Text>
              <Text style={styles.cardDesc}>{r.description}</Text>
            </View>
            <Text style={styles.arrow}>Go</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.hint}>
        Demo mode uses mock data now. Production roles should come from authenticated RBAC.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    justifyContent: 'center',
  },
  header: {
    marginBottom: spacing['3xl'],
  },
  eyebrow: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  title: {
    ...typography.displayLarge,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  cardsContainer: {
    gap: spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderLeftWidth: 4,
    ...elevation.sm,
  },
  cardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  icon: {
    ...typography.headingSmall,
    fontWeight: '800',
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    ...typography.headingSmall,
    color: colors.textPrimary,
  },
  cardDesc: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  arrow: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '800',
    marginLeft: spacing.sm,
  },
  hint: {
    ...typography.bodySmall,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing['3xl'],
  },
});

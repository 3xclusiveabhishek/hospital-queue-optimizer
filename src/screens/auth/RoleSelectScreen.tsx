import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, elevation } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { UserRole } from '../../types/domain';

interface RoleOption {
  role: UserRole;
  icon: string;
  title: string;
  description: string;
  accent: string;
}

const roles: RoleOption[] = [
  {
    role: 'patient',
    icon: '🧑',
    title: 'Patient',
    description: 'Self check-in, view queue position, get real-time updates on your wait time',
    accent: colors.primary,
  },
  {
    role: 'nurse',
    icon: '👩‍⚕️',
    title: 'Nurse',
    description: 'Perform triage assessments, capture vitals, assign severity, override priorities',
    accent: colors.success,
  },
  {
    role: 'doctor',
    icon: '🩺',
    title: 'Doctor',
    description: 'View assigned patients, manage treatment queue, update patient status',
    accent: colors.warning,
  },
  {
    role: 'admin',
    icon: '⚙️',
    title: 'Administrator',
    description: 'Manage resources, view analytics, audit trail, system configuration',
    accent: colors.ai,
  },
];

export function RoleSelectScreen() {
  const demoLogin = useAuthStore((s) => s.demoLogin);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Select Your Role</Text>
        <Text style={styles.subtitle}>
          Choose a role to explore the system. Each role has a different
          dashboard and set of actions.
        </Text>
      </View>

      <View style={styles.cardsContainer}>
        {roles.map((r) => (
          <Pressable
            key={r.role}
            style={({ pressed }) => [
              styles.card,
              { borderLeftColor: r.accent },
              pressed && styles.cardPressed,
            ]}
            onPress={() => demoLogin(r.role)}
          >
            <View style={[styles.iconCircle, { backgroundColor: r.accent + '18' }]}>
              <Text style={styles.icon}>{r.icon}</Text>
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{r.title}</Text>
              <Text style={styles.cardDesc}>{r.description}</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.hint}>
        This is a demo mode. In production, roles are assigned during registration.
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
  title: {
    ...typography.displayLarge,
    color: colors.textPrimary,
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
    fontSize: 24,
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
    ...typography.headingLarge,
    color: colors.textTertiary,
    marginLeft: spacing.sm,
  },
  hint: {
    ...typography.bodySmall,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing['3xl'],
  },
});

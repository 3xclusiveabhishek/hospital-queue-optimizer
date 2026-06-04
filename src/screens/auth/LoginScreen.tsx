import React, { useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, typography, spacing, radii, elevation, layout } from '../../theme';
import { useAuthStore } from '../../store/authStore';

export function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isFocusedEmail, setIsFocusedEmail] = useState(false);
  const [isFocusedPassword, setIsFocusedPassword] = useState(false);

  const demoLogin = useAuthStore((s) => s.demoLogin);

  const handleLogin = () => {
    // In production, call API. For now, go to role select.
    navigation.navigate('RoleSelect');
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header with gradient feel */}
        <View style={styles.headerBlock}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>H+</Text>
          </View>
          <Text style={styles.appName}>Hospital Smart Queue</Text>
          <Text style={styles.tagline}>
            AI-assisted triage & resource optimization
          </Text>
        </View>

        {/* Login form */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Sign In</Text>
          <Text style={styles.formSubtitle}>
            Access your hospital queue dashboard
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[
                styles.input,
                isFocusedEmail && styles.inputFocused,
              ]}
              placeholder="you@hospital.com"
              placeholderTextColor={colors.textTertiary}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setIsFocusedEmail(true)}
              onBlur={() => setIsFocusedEmail(false)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={[
                styles.input,
                isFocusedPassword && styles.inputFocused,
              ]}
              placeholder="Enter your password"
              placeholderTextColor={colors.textTertiary}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              onFocus={() => setIsFocusedPassword(true)}
              onBlur={() => setIsFocusedPassword(false)}
            />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.loginButton,
              pressed && styles.loginButtonPressed,
            ]}
            onPress={handleLogin}
          >
            <Text style={styles.loginButtonText}>Sign In</Text>
          </Pressable>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or quick demo</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Demo role cards */}
          <Text style={styles.demoLabel}>Select a role to demo:</Text>
          <Pressable
            style={({ pressed }) => [
              styles.roleButton,
              { borderColor: colors.danger },
              pressed && styles.roleButtonPressed,
            ]}
            onPress={() => demoLogin('doctor')}
          >
            <Text style={[styles.roleIcon]}>🩺</Text>
            <View style={styles.roleInfo}>
              <Text style={styles.roleName}>Doctor</Text>
              <Text style={styles.roleDesc}>Queue management & patient treatment</Text>
            </View>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.roleButton,
              { borderColor: colors.success },
              pressed && styles.roleButtonPressed,
            ]}
            onPress={() => demoLogin('nurse')}
          >
            <Text style={[styles.roleIcon]}>👩‍⚕️</Text>
            <View style={styles.roleInfo}>
              <Text style={styles.roleName}>Nurse</Text>
              <Text style={styles.roleDesc}>Triage assessment & priority assignment</Text>
            </View>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.roleButton,
              { borderColor: colors.primary },
              pressed && styles.roleButtonPressed,
            ]}
            onPress={() => demoLogin('patient')}
          >
            <Text style={[styles.roleIcon]}>🧑</Text>
            <View style={styles.roleInfo}>
              <Text style={styles.roleName}>Patient</Text>
              <Text style={styles.roleDesc}>Check-in, queue position & updates</Text>
            </View>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.roleButton,
              { borderColor: colors.ai },
              pressed && styles.roleButtonPressed,
            ]}
            onPress={() => demoLogin('admin')}
          >
            <Text style={[styles.roleIcon]}>⚙️</Text>
            <View style={styles.roleInfo}>
              <Text style={styles.roleName}>Admin</Text>
              <Text style={styles.roleDesc}>Analytics, resources & audit logs</Text>
            </View>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Hospital Smart Queue System v0.1.0
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    padding: spacing.xl,
    paddingTop: spacing['5xl'],
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: spacing['3xl'],
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    ...elevation.lg,
  },
  logoText: {
    ...typography.displayMedium,
    color: colors.textOnPrimary,
  },
  appName: {
    ...typography.displayLarge,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  tagline: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing['2xl'],
    ...elevation.md,
  },
  formTitle: {
    ...typography.headingLarge,
    color: colors.textPrimary,
  },
  formSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing['2xl'],
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    height: layout.input.height,
    borderRadius: layout.input.borderRadius,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: layout.input.paddingHorizontal,
    backgroundColor: colors.backgroundSecondary,
    ...typography.bodyLarge,
    color: colors.textPrimary,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  loginButton: {
    ...layout.buttonLarge,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  loginButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  loginButtonText: {
    ...typography.buttonLarge,
    color: colors.textOnPrimary,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing['2xl'],
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    ...typography.caption,
    color: colors.textTertiary,
    marginHorizontal: spacing.md,
  },
  demoLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  roleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  roleButtonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  roleIcon: {
    fontSize: 28,
    marginRight: spacing.md,
  },
  roleInfo: {
    flex: 1,
  },
  roleName: {
    ...typography.headingSmall,
    color: colors.textPrimary,
  },
  roleDesc: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
  },
  footer: {
    ...typography.tiny,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing['2xl'],
    marginBottom: spacing.lg,
  },
});

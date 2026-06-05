import React, { useState } from 'react';
import {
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
import { UserRole } from '../../types/domain';

const demoRoles: { role: UserRole; code: string; name: string; desc: string; color: string }[] = [
  { role: 'doctor', code: 'DR', name: 'Doctor', desc: 'Assigned patients and care flow', color: colors.warning },
  { role: 'nurse', code: 'NR', name: 'Nurse', desc: 'Triage and priority scoring', color: colors.success },
  { role: 'patient', code: 'PT', name: 'Patient', desc: 'Queue position and hospital finder', color: colors.primary },
  { role: 'admin', code: 'AD', name: 'Admin', desc: 'Analytics, resources, and audit', color: colors.ai },
];

export function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isFocusedEmail, setIsFocusedEmail] = useState(false);
  const [isFocusedPassword, setIsFocusedPassword] = useState(false);
  const demoLogin = useAuthStore((s) => s.demoLogin);

  const handleLogin = () => {
    navigation.navigate('RoleSelect');
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.headerBlock}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>H+</Text>
          </View>
          <Text style={styles.appName}>Hospital Smart Queue</Text>
          <Text style={styles.tagline}>AI assisted triage and resource optimization</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Sign In</Text>
          <Text style={styles.formSubtitle}>Access the hospital queue dashboard.</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, isFocusedEmail && styles.inputFocused]}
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
              style={[styles.input, isFocusedPassword && styles.inputFocused]}
              placeholder="Enter your password"
              placeholderTextColor={colors.textTertiary}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              onFocus={() => setIsFocusedPassword(true)}
              onBlur={() => setIsFocusedPassword(false)}
            />
          </View>

          <Pressable style={({ pressed }) => [styles.loginButton, pressed && styles.loginButtonPressed]} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Choose role</Text>
          </Pressable>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>quick demo</Text>
            <View style={styles.dividerLine} />
          </View>

          {demoRoles.map((item) => (
            <Pressable
              key={item.role}
              style={({ pressed }) => [styles.roleButton, { borderColor: item.color }, pressed && styles.roleButtonPressed]}
              onPress={() => demoLogin(item.role)}
            >
              <View style={[styles.roleCode, { backgroundColor: item.color + '18' }]}>
                <Text style={[styles.roleCodeText, { color: item.color }]}>{item.code}</Text>
              </View>
              <View style={styles.roleInfo}>
                <Text style={styles.roleName}>{item.name}</Text>
                <Text style={styles.roleDesc}>{item.desc}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        <Text style={styles.footer}>Hospital Smart Queue System v0.1.0</Text>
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
    fontWeight: '800',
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
  roleCode: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleCodeText: {
    ...typography.headingSmall,
    fontWeight: '800',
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

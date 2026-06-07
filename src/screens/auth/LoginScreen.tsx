import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, typography, spacing, radii, glassElevation, glassBorder, glassSurface, layout } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { UserRole } from '../../types/domain';
import { AppButton } from '../../components/ui';

const demoRoles: { role: UserRole; name: string; desc: string }[] = [
  { role: 'admin', name: 'Administrator', desc: 'Operations, analytics, and audit' },
  { role: 'nurse', name: 'Nurse', desc: 'Triage intake and priority scoring' },
  { role: 'doctor', name: 'Doctor', desc: 'Patient assignments and treatment' },
  { role: 'patient', name: 'Patient', desc: 'Queue status and hospital finder' },
];

export function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isFocusedEmail, setIsFocusedEmail] = useState(false);
  const [isFocusedPassword, setIsFocusedPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const demoLogin = useAuthStore((s) => s.demoLogin);
  const loginWithCredentials = useAuthStore((s) => s.loginWithCredentials);
  const apiAvailable = useAuthStore((s) => s.apiAvailable);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Required', 'Enter email and password, or choose a demo role below.');
      return;
    }
    setIsSubmitting(true);
    try {
      await loginWithCredentials(email.trim(), password);
    } catch (err) {
      Alert.alert('Sign in failed', err instanceof Error ? err.message : 'Could not sign in');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text style={styles.brandMark}>+</Text>
          <Text style={styles.heroTitle}>Hospital Smart{'\n'}Queue.</Text>
          <Text style={styles.heroSubtitle}>
            Intelligent triage and resource optimization for modern emergency care.
          </Text>
          <View style={styles.statusPill}>
            <View style={[styles.statusDot, { backgroundColor: apiAvailable ? colors.success : colors.warning }]} />
            <Text style={styles.statusText}>
              {apiAvailable ? 'Connected to live system' : 'Offline demo mode'}
            </Text>
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionLabel}>Sign in</Text>

          <TextInput
            style={[styles.input, isFocusedEmail && styles.inputFocused]}
            placeholder="Email"
            placeholderTextColor={colors.textTertiary}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            onFocus={() => setIsFocusedEmail(true)}
            onBlur={() => setIsFocusedEmail(false)}
          />

          <TextInput
            style={[styles.input, isFocusedPassword && styles.inputFocused]}
            placeholder="Password"
            placeholderTextColor={colors.textTertiary}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onFocus={() => setIsFocusedPassword(true)}
            onBlur={() => setIsFocusedPassword(false)}
          />

          <AppButton
            label="Continue"
            onPress={handleLogin}
            loading={isSubmitting}
            style={styles.primaryBtn}
          />

          <Pressable style={styles.registerLink} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLinkText}>Create patient account</Text>
          </Pressable>
        </View>

        <View style={styles.demoSection}>
          <Text style={styles.sectionLabel}>Explore the demo</Text>
          <Text style={styles.demoHint}>
            Tap a role to experience the full workflow instantly.
          </Text>

          <View style={styles.roleList}>
            {demoRoles.map((item, index) => (
              <Pressable
                key={item.role}
                style={({ pressed }) => [
                  styles.roleRow,
                  index < demoRoles.length - 1 && styles.roleRowBorder,
                  pressed && styles.roleRowPressed,
                ]}
                onPress={() => demoLogin(item.role)}
              >
                <View style={styles.roleText}>
                  <Text style={styles.roleName}>{item.name}</Text>
                  <Text style={styles.roleDesc}>{item.desc}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Text style={styles.footer}>Hospital Smart Queue · v1.0</Text>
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
    paddingHorizontal: spacing['2xl'],
    paddingTop: spacing['6xl'],
    paddingBottom: spacing['5xl'],
    maxWidth: 480,
    alignSelf: 'center',
    width: '100%',
  },
  hero: {
    marginBottom: spacing['4xl'],
  },
  brandMark: {
    fontSize: 28,
    fontWeight: '300',
    color: colors.primary,
    marginBottom: spacing.lg,
  },
  heroTitle: {
    ...typography.hero,
    color: colors.textPrimary,
  },
  heroSubtitle: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    marginTop: spacing.lg,
    lineHeight: 26,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    backgroundColor: glassSurface.tint,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  statusText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  formSection: {
    marginBottom: spacing['3xl'],
  },
  sectionLabel: {
    ...typography.eyebrow,
    color: colors.textTertiary,
    marginBottom: spacing.lg,
  },
  input: {
    ...layout.input,
    backgroundColor: glassSurface.tintLight,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...typography.bodyLarge,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  inputFocused: {
    borderColor: colors.primary,
  },
  primaryBtn: {
    marginTop: spacing.sm,
  },
  registerLink: {
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
  },
  registerLinkText: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '500',
  },
  demoSection: {
    marginBottom: spacing['2xl'],
  },
  demoHint: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    marginTop: -spacing.sm,
  },
  roleList: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  roleRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderLight,
  },
  roleRowPressed: {
    backgroundColor: colors.background,
  },
  roleText: {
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
  chevron: {
    fontSize: 22,
    color: colors.textTertiary,
    fontWeight: '300',
    marginLeft: spacing.md,
  },
  footer: {
    ...typography.caption,
    color: colors.textTertiary,
    textAlign: 'center',
  },
});

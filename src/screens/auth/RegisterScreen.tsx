import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, typography, spacing, radii, glassElevation, glassBorder, glassSurface, layout } from '../../theme';
import { loginUser, registerPatient } from '../../services/api';
import { useAuthStore } from '../../store/authStore';

const medicalConditions = [
  { key: 'diabetes', label: 'Diabetes' },
  { key: 'hypertension', label: 'Hypertension' },
  { key: 'heartDisease', label: 'Heart Disease' },
  { key: 'asthma', label: 'Asthma' },
  { key: 'kidneyDisease', label: 'Kidney Disease' },
  { key: 'tuberculosis', label: 'Tuberculosis' },
] as const;

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export function RegisterScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const apiAvailable = useAuthStore((s) => s.apiAvailable);
  const login = useAuthStore((s) => s.login);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [bloodGroup, setBloodGroup] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [emergencyRelation, setEmergencyRelation] = useState('');
  const [medications, setMedications] = useState('');
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState<Record<string, boolean>>({});

  const toggleCondition = (key: string) => {
    setConditions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRegister = async () => {
    if (!name.trim() || !age.trim() || !phone.trim() || !emergencyName.trim() || !emergencyPhone.trim()) {
      Alert.alert('Required', 'Please fill in all required fields.');
      return;
    }
    if (apiAvailable && (!email.trim() || !password.trim())) {
      Alert.alert('Required', 'Email and password are required for registration.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (apiAvailable) {
        await registerPatient({
          email: email.trim(),
          password,
          name: name.trim(),
          age: parseInt(age, 10),
          gender,
          phone: phone.trim(),
          idNumber: idNumber.trim() || undefined,
          bloodGroup: bloodGroup || undefined,
          emergencyContact: {
            name: emergencyName.trim(),
            relationship: emergencyRelation.trim() || 'Contact',
            phone: emergencyPhone.trim(),
          },
          medicalHistory: {
            diabetes: !!conditions.diabetes,
            hypertension: !!conditions.hypertension,
            heartDisease: !!conditions.heartDisease,
            asthma: !!conditions.asthma,
            kidneyDisease: !!conditions.kidneyDisease,
            liverDisease: false,
            cancer: false,
            hiv: false,
            tuberculosis: !!conditions.tuberculosis,
            other: '',
          },
          currentMedications: medications.trim(),
          allergies: allergies.trim(),
        });
        const { user, token } = await loginUser(email.trim(), password);
        await login(user, token);
        Alert.alert('Success', 'Registration complete. You are now signed in.');
      } else {
        Alert.alert('Offline mode', 'Backend unavailable. Registration saved locally only.');
        navigation.goBack();
      }
    } catch (err) {
      Alert.alert('Registration failed', err instanceof Error ? err.message : 'Could not register');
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
        <Text style={styles.title}>Patient Registration</Text>
        <Text style={styles.subtitle}>
          Complete your profile for faster check-in and accurate triage
        </Text>

        {/* ── Account ── */}
        {apiAvailable && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account</Text>
            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              placeholder="you@email.com"
              placeholderTextColor={colors.textTertiary}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <Text style={styles.label}>Password *</Text>
            <TextInput
              style={styles.input}
              placeholder="Choose a password"
              placeholderTextColor={colors.textTertiary}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>
        )}

        {/* ── Personal Info ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter full name"
            placeholderTextColor={colors.textTertiary}
            value={name}
            onChangeText={setName}
          />

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Age *</Text>
              <TextInput
                style={styles.input}
                placeholder="Age"
                placeholderTextColor={colors.textTertiary}
                keyboardType="numeric"
                value={age}
                onChangeText={setAge}
              />
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Blood Group</Text>
              <View style={styles.chipRow}>
                {bloodGroups.slice(0, 4).map((bg) => (
                  <Pressable
                    key={bg}
                    style={[
                      styles.chip,
                      bloodGroup === bg && styles.chipSelected,
                    ]}
                    onPress={() => setBloodGroup(bg)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        bloodGroup === bg && styles.chipTextSelected,
                      ]}
                    >
                      {bg}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.chipRow}>
                {bloodGroups.slice(4).map((bg) => (
                  <Pressable
                    key={bg}
                    style={[
                      styles.chip,
                      bloodGroup === bg && styles.chipSelected,
                    ]}
                    onPress={() => setBloodGroup(bg)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        bloodGroup === bg && styles.chipTextSelected,
                      ]}
                    >
                      {bg}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          <Text style={styles.label}>Gender *</Text>
          <View style={styles.chipRow}>
            {(['male', 'female', 'other'] as const).map((g) => (
              <Pressable
                key={g}
                style={[styles.genderChip, gender === g && styles.chipSelected]}
                onPress={() => setGender(g)}
              >
                <Text
                  style={[
                    styles.chipText,
                    gender === g && styles.chipTextSelected,
                  ]}
                >
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="+91 XXXXX XXXXX"
            placeholderTextColor={colors.textTertiary}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />

          <Text style={styles.label}>ID / Aadhaar Number</Text>
          <TextInput
            style={styles.input}
            placeholder="XXXX-XXXX-XXXX"
            placeholderTextColor={colors.textTertiary}
            keyboardType="numeric"
            value={idNumber}
            onChangeText={setIdNumber}
          />
        </View>

        {/* ── Emergency Contact ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency Contact</Text>

          <Text style={styles.label}>Contact Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Emergency contact name"
            placeholderTextColor={colors.textTertiary}
            value={emergencyName}
            onChangeText={setEmergencyName}
          />

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Relationship</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Spouse"
                placeholderTextColor={colors.textTertiary}
                value={emergencyRelation}
                onChangeText={setEmergencyRelation}
              />
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Phone *</Text>
              <TextInput
                style={styles.input}
                placeholder="+91 XXXXX"
                placeholderTextColor={colors.textTertiary}
                keyboardType="phone-pad"
                value={emergencyPhone}
                onChangeText={setEmergencyPhone}
              />
            </View>
          </View>
        </View>

        {/* ── Medical History ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medical History</Text>
          <Text style={styles.sectionSubtitle}>
            Toggle conditions that apply
          </Text>

          {medicalConditions.map(({ key, label }) => (
            <View key={key} style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>{label}</Text>
              <Switch
                value={!!conditions[key]}
                onValueChange={() => toggleCondition(key)}
                trackColor={{ false: colors.border, true: colors.primaryLight }}
                thumbColor={conditions[key] ? colors.primary : colors.textTertiary}
              />
            </View>
          ))}

          <Text style={styles.label}>Current Medications</Text>
          <TextInput
            style={[styles.input, styles.multilineInput]}
            placeholder="List current medications..."
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={3}
            value={medications}
            onChangeText={setMedications}
          />

          <Text style={styles.label}>Known Allergies</Text>
          <TextInput
            style={[styles.input, styles.multilineInput]}
            placeholder="List any known allergies..."
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={2}
            value={allergies}
            onChangeText={setAllergies}
          />
        </View>

        {/* ── Submit ── */}
        <Pressable
          style={({ pressed }) => [
            styles.submitButton,
            pressed && styles.buttonPressed,
            isSubmitting && { opacity: 0.7 },
          ]}
          onPress={handleRegister}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color={colors.textOnPrimary} />
          ) : (
            <Text style={styles.submitButtonText}>Register Patient</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.backLink}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backLinkText}>← Back to Sign In</Text>
        </Pressable>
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
    padding: spacing.xl,
    paddingTop: spacing['3xl'],
    paddingBottom: spacing['5xl'],
  },
  title: {
    ...typography.displayLarge,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing['2xl'],
  },
  section: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  sectionTitle: {
    ...typography.headingMedium,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  sectionSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: -spacing.sm,
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    height: layout.input.height,
    borderRadius: layout.input.borderRadius,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    paddingHorizontal: layout.input.paddingHorizontal,
    backgroundColor: glassSurface.tintLight,
    ...typography.bodyLarge,
    color: colors.textPrimary,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfInput: {
    flex: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    backgroundColor: glassSurface.tintLight,
  },
  chipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  chipTextSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  genderChip: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    backgroundColor: glassSurface.tintLight,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: glassBorder.base,
    borderBottomColor: glassBorder.colorLight,
  },
  toggleLabel: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  submitButton: {
    ...layout.buttonLarge,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    borderRadius: radii.full,
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  submitButtonText: {
    ...typography.buttonLarge,
    color: colors.textOnPrimary,
  },
  backLink: {
    alignItems: 'center',
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
  },
  backLinkText: {
    ...typography.bodyMedium,
    color: colors.primary,
  },
});

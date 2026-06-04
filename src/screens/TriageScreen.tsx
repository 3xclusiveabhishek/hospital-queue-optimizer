import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { colors, typography, spacing, radii, elevation, layout } from '../theme';
import {
  computeTriageScore,
  scoreToPriority,
  severityBands,
} from '../utils/triageEngine';
import { QueuePriority, SymptomCategory, VitalSigns } from '../types/domain';
import { useQueueStore } from '../store/queueStore';
import { priorityColors } from '../theme';

const symptomCategories: { key: SymptomCategory; label: string; icon: string }[] = [
  { key: 'chest_pain', label: 'Chest Pain', icon: '💔' },
  { key: 'breathing', label: 'Breathing', icon: '🫁' },
  { key: 'neurological', label: 'Neurological', icon: '🧠' },
  { key: 'trauma', label: 'Trauma', icon: '🦴' },
  { key: 'abdominal', label: 'Abdominal', icon: '🤢' },
  { key: 'fever', label: 'Fever', icon: '🌡' },
  { key: 'bleeding', label: 'Bleeding', icon: '🩸' },
  { key: 'cardiac', label: 'Cardiac', icon: '❤️' },
  { key: 'allergic', label: 'Allergic', icon: '⚠️' },
  { key: 'other', label: 'Other', icon: '📋' },
];

const defaultVitals: VitalSigns = {
  systolicBP: 120,
  diastolicBP: 80,
  heartRate: 72,
  respiratoryRate: 16,
  temperature: 36.8,
  oxygenSaturation: 98,
  painLevel: 3,
};

export function TriageScreen() {
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Set<SymptomCategory>>(
    new Set()
  );
  const [vitals, setVitals] = useState<VitalSigns>(defaultVitals);
  const [overridePriority, setOverridePriority] = useState<QueuePriority | null>(null);
  const [overrideReason, setOverrideReason] = useState('');

  const addTicket = useQueueStore((s) => s.addTicket);
  const tickets = useQueueStore((s) => s.tickets);

  // Build symptom entries from selected categories
  const symptomEntries = Array.from(selectedCategories).map((cat) => ({
    category: cat,
    description: chiefComplaint,
    severity: (vitals.painLevel >= 7 ? 4 : vitals.painLevel >= 4 ? 3 : 2) as 1 | 2 | 3 | 4 | 5,
    durationMinutes: 30,
    isOngoing: true,
  }));

  const score = computeTriageScore(vitals, symptomEntries);
  const suggestedPriority = scoreToPriority(score);
  const finalPriority = overridePriority ?? suggestedPriority;
  const pc = priorityColors[finalPriority];

  const toggleCategory = (cat: SymptomCategory) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const updateVital = (key: keyof VitalSigns, value: number) => {
    setVitals((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = () => {
    if (!chiefComplaint.trim()) {
      Alert.alert('Required', 'Please enter the chief complaint.');
      return;
    }
    if (selectedCategories.size === 0) {
      Alert.alert('Required', 'Please select at least one symptom category.');
      return;
    }

    const newTicket = {
      id: `Q-${2000 + tickets.length}`,
      patientId: `P-NEW-${Date.now()}`,
      patientName: 'New Patient',
      tokenNumber: 52 + tickets.length,
      priority: finalPriority,
      status: 'triaged' as const,
      symptoms: chiefComplaint,
      estimatedWaitMinutes: finalPriority === 'critical' ? 0 : finalPriority === 'high' ? 10 : 25,
      queuePosition: tickets.length + 1,
      triageScore: score,
      checkedInAt: new Date().toISOString(),
      triagedAt: new Date().toISOString(),
    };

    addTicket(newTicket);
    Alert.alert(
      'Triage Complete',
      `Priority: ${pc.label}\nScore: ${score}/100\nToken: #${newTicket.tokenNumber}`,
      [{ text: 'OK' }]
    );

    // Reset form
    setChiefComplaint('');
    setSelectedCategories(new Set());
    setVitals(defaultVitals);
    setOverridePriority(null);
    setOverrideReason('');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Triage Assessment</Text>
      <Text style={styles.subtitle}>
        Capture symptoms and vitals for automated severity scoring
      </Text>

      {/* ── Chief Complaint ── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Chief Complaint</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Describe the primary complaint, onset, duration..."
          placeholderTextColor={colors.textTertiary}
          multiline
          numberOfLines={4}
          value={chiefComplaint}
          onChangeText={setChiefComplaint}
        />
      </View>

      {/* ── Symptom Categories ── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Symptom Categories</Text>
        <Text style={styles.cardSubtitle}>Select all that apply</Text>
        <View style={styles.chipGrid}>
          {symptomCategories.map((cat) => {
            const isSelected = selectedCategories.has(cat.key);
            return (
              <Pressable
                key={cat.key}
                style={[styles.catChip, isSelected && styles.catChipSelected]}
                onPress={() => toggleCategory(cat.key)}
              >
                <Text style={styles.catIcon}>{cat.icon}</Text>
                <Text
                  style={[
                    styles.catLabel,
                    isSelected && styles.catLabelSelected,
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* ── Vital Signs ── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Vital Signs</Text>

        <VitalRow
          label="Systolic BP"
          unit="mmHg"
          value={vitals.systolicBP}
          min={60}
          max={240}
          onChange={(v) => updateVital('systolicBP', v)}
          danger={vitals.systolicBP > 180 || vitals.systolicBP < 90}
        />
        <VitalRow
          label="Diastolic BP"
          unit="mmHg"
          value={vitals.diastolicBP}
          min={40}
          max={140}
          onChange={(v) => updateVital('diastolicBP', v)}
          danger={vitals.diastolicBP > 120 || vitals.diastolicBP < 60}
        />
        <VitalRow
          label="Heart Rate"
          unit="bpm"
          value={vitals.heartRate}
          min={30}
          max={200}
          onChange={(v) => updateVital('heartRate', v)}
          danger={vitals.heartRate > 130 || vitals.heartRate < 50}
        />
        <VitalRow
          label="Resp. Rate"
          unit="/min"
          value={vitals.respiratoryRate}
          min={5}
          max={50}
          onChange={(v) => updateVital('respiratoryRate', v)}
          danger={vitals.respiratoryRate > 30 || vitals.respiratoryRate < 10}
        />
        <VitalRow
          label="Temperature"
          unit="°C"
          value={vitals.temperature}
          min={34}
          max={42}
          step={0.1}
          onChange={(v) => updateVital('temperature', Math.round(v * 10) / 10)}
          danger={vitals.temperature > 40 || vitals.temperature < 35}
        />
        <VitalRow
          label="SpO₂"
          unit="%"
          value={vitals.oxygenSaturation}
          min={70}
          max={100}
          onChange={(v) => updateVital('oxygenSaturation', v)}
          danger={vitals.oxygenSaturation < 92}
        />
        <VitalRow
          label="Pain Level"
          unit="/10"
          value={vitals.painLevel}
          min={0}
          max={10}
          onChange={(v) => updateVital('painLevel', v)}
          danger={vitals.painLevel >= 8}
        />
      </View>

      {/* ── Live Score ── */}
      <View style={[styles.scoreCard, { borderColor: pc.text }]}>
        <View style={styles.scoreHeader}>
          <Text style={styles.scoreTitle}>Triage Score</Text>
          <View style={[styles.scoreBadge, { backgroundColor: pc.bg }]}>
            <Text style={[styles.scoreBadgeText, { color: pc.text }]}>
              {pc.label}
            </Text>
          </View>
        </View>
        <Text style={[styles.scoreValue, { color: pc.text }]}>{score}</Text>
        <Text style={styles.scoreMax}>/100</Text>

        {/* Override section */}
        <View style={styles.overrideSection}>
          <Text style={styles.overrideLabel}>Nurse Override (optional)</Text>
          <View style={styles.overrideChips}>
            {(['critical', 'high', 'medium', 'low'] as QueuePriority[]).map((p) => {
              const opc = priorityColors[p];
              const isActive = overridePriority === p;
              return (
                <Pressable
                  key={p}
                  style={[
                    styles.overrideChip,
                    isActive && { backgroundColor: opc.bg, borderColor: opc.text },
                  ]}
                  onPress={() =>
                    setOverridePriority(isActive ? null : p)
                  }
                >
                  <Text
                    style={[
                      styles.overrideChipText,
                      isActive && { color: opc.text, fontWeight: '700' },
                    ]}
                  >
                    {opc.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {overridePriority && (
            <TextInput
              style={styles.overrideInput}
              placeholder="Reason for override..."
              placeholderTextColor={colors.textTertiary}
              value={overrideReason}
              onChangeText={setOverrideReason}
            />
          )}
        </View>
      </View>

      {/* ── Severity Reference ── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Severity Bands Reference</Text>
        {severityBands.map((band) => (
          <View key={band.priority} style={styles.bandRow}>
            <View style={[styles.bandDot, { backgroundColor: band.color }]} />
            <View style={styles.bandInfo}>
              <Text style={styles.bandLabel}>
                {band.label}{' '}
                <Text style={styles.bandRange}>({band.scoreRange})</Text>
              </Text>
              <Text style={styles.bandDesc}>{band.description}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* ── Submit ── */}
      <Pressable
        style={({ pressed }) => [
          styles.submitBtn,
          pressed && styles.submitBtnPressed,
        ]}
        onPress={handleSubmit}
      >
        <Text style={styles.submitBtnText}>Complete Triage & Add to Queue</Text>
      </Pressable>

      <View style={{ height: spacing['5xl'] }} />
    </ScrollView>
  );
}

function VitalRow({
  label,
  unit,
  value,
  min,
  max,
  step = 1,
  onChange,
  danger,
}: {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  danger?: boolean;
}) {
  return (
    <View style={styles.vitalRow}>
      <View style={styles.vitalLabelRow}>
        <Text style={styles.vitalLabel}>{label}</Text>
        <Text
          style={[
            styles.vitalValue,
            danger && styles.vitalValueDanger,
          ]}
        >
          {step < 1 ? value.toFixed(1) : value} {unit}
          {danger ? ' ⚠️' : ''}
        </Text>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor={danger ? colors.danger : colors.primary}
        maximumTrackTintColor={colors.borderLight}
        thumbTintColor={danger ? colors.danger : colors.primary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...elevation.sm,
  },
  cardTitle: {
    ...typography.headingMedium,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  cardSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  textArea: {
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.backgroundSecondary,
    padding: spacing.md,
    ...typography.bodyMedium,
    color: colors.textPrimary,
    textAlignVertical: 'top',
    minHeight: 100,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.backgroundSecondary,
  },
  catChipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  catIcon: {
    fontSize: 14,
    marginRight: spacing.xs,
  },
  catLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  catLabelSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  // Vitals
  vitalRow: {
    marginBottom: spacing.lg,
  },
  vitalLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  vitalLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  vitalValue: {
    ...typography.headingSmall,
    color: colors.textPrimary,
  },
  vitalValueDanger: {
    color: colors.danger,
  },
  slider: {
    width: '100%',
    height: 32,
  },
  // Score Card
  scoreCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: 2,
    ...elevation.md,
    alignItems: 'center',
  },
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  scoreTitle: {
    ...typography.headingMedium,
    color: colors.textPrimary,
  },
  scoreBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
  scoreBadgeText: {
    ...typography.caption,
    fontWeight: '700',
  },
  scoreValue: {
    ...typography.metricLarge,
  },
  scoreMax: {
    ...typography.bodySmall,
    color: colors.textTertiary,
    marginTop: -spacing.xs,
  },
  // Override
  overrideSection: {
    width: '100%',
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  overrideLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  overrideChips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  overrideChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
  },
  overrideChipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  overrideInput: {
    marginTop: spacing.md,
    height: layout.input.height,
    borderRadius: layout.input.borderRadius,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: layout.input.paddingHorizontal,
    backgroundColor: colors.backgroundSecondary,
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  // Severity Bands
  bandRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    alignItems: 'flex-start',
  },
  bandDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
    marginRight: spacing.md,
  },
  bandInfo: {
    flex: 1,
  },
  bandLabel: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  bandRange: {
    ...typography.bodySmall,
    color: colors.textTertiary,
    fontWeight: '400',
  },
  bandDesc: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
  },
  // Submit
  submitBtn: {
    ...layout.buttonLarge,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  submitBtnText: {
    ...typography.buttonLarge,
    color: colors.textOnPrimary,
  },
});

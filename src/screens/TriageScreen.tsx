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
import { colors, typography, spacing, radii, glassElevation, layout, priorityColors, glassBorder, glassSurface } from '../theme';
import { computeTriageScore, scoreToPriority, severityBands } from '../utils/triageEngine';
import { QueuePriority, SymptomCategory, VitalSigns } from '../types/domain';
import { useQueueStore } from '../store/queueStore';
import { useAuthStore } from '../store/authStore';
import { submitTriage } from '../services/api';
import { USE_LIVE_API } from '../config';
import { ScreenHero } from '../components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const symptomCategories: { key: SymptomCategory; label: string; code: string }[] = [
  { key: 'chest_pain', label: 'Chest Pain', code: 'CP' },
  { key: 'breathing', label: 'Breathing', code: 'BR' },
  { key: 'neurological', label: 'Neurological', code: 'NE' },
  { key: 'trauma', label: 'Trauma', code: 'TR' },
  { key: 'abdominal', label: 'Abdominal', code: 'AB' },
  { key: 'fever', label: 'Fever', code: 'FV' },
  { key: 'bleeding', label: 'Bleeding', code: 'BL' },
  { key: 'cardiac', label: 'Cardiac', code: 'CA' },
  { key: 'allergic', label: 'Allergic', code: 'AL' },
  { key: 'mental_health', label: 'Mental Health', code: 'MH' },
  { key: 'pediatric', label: 'Pediatric', code: 'PD' },
  { key: 'obstetric', label: 'Obstetric', code: 'OB' },
  { key: 'other', label: 'Other', code: 'OT' },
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
  const insets = useSafeAreaInsets();
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [patientName, setPatientName] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Set<SymptomCategory>>(new Set());
  const [vitals, setVitals] = useState<VitalSigns>(defaultVitals);
  const [overridePriority, setOverridePriority] = useState<QueuePriority | null>(null);
  const [overrideReason, setOverrideReason] = useState('');

  const addTicket = useQueueStore((s) => s.addTicket);
  const refreshQueue = useQueueStore((s) => s.refresh);
  const tickets = useQueueStore((s) => s.tickets);
  const nurse = useAuthStore((s) => s.user);
  const apiAvailable = useAuthStore((s) => s.apiAvailable);

  const symptomEntries = Array.from(selectedCategories).map((cat) => ({
    category: cat,
    description: chiefComplaint,
    severity: (vitals.painLevel >= 8 ? 5 : vitals.painLevel >= 6 ? 4 : vitals.painLevel >= 4 ? 3 : 2) as 1 | 2 | 3 | 4 | 5,
    durationMinutes: 30,
    isOngoing: true,
  }));

  const score = computeTriageScore(vitals, symptomEntries);
  const suggestedPriority = scoreToPriority(score);
  const finalPriority = overridePriority ?? suggestedPriority;
  const pc = priorityColors[finalPriority];
  const riskFlags = getRiskFlags(vitals, selectedCategories);
  const aiConfidence = Math.min(96, 68 + Math.round(score / 4));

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

  const handleSubmit = async () => {
    if (!chiefComplaint.trim()) {
      Alert.alert('Required', 'Please enter the chief complaint.');
      return;
    }
    if (selectedCategories.size === 0) {
      Alert.alert('Required', 'Please select at least one symptom category.');
      return;
    }
    if (overridePriority && !overrideReason.trim()) {
      Alert.alert('Override reason required', 'Please document why the nurse changed the priority.');
      return;
    }

    const displayName = patientName.trim() || 'New Patient';

    try {
      if (USE_LIVE_API && apiAvailable && nurse) {
        await submitTriage({
          symptoms: symptomEntries,
          vitalSigns: vitals,
          chiefComplaint,
          computedScore: score,
          suggestedPriority,
          finalPriority,
          nurseOverride: !!overridePriority,
          nurseOverrideReason: overrideReason.trim() || undefined,
          nurseId: nurse.id,
          assessedAt: new Date().toISOString(),
          aiSuggestion: `Score ${score}/100 — ${pc.label}`,
          aiConfidence: aiConfidence / 100,
          patientName: displayName,
        });
        await refreshQueue();
        Alert.alert(
          'Triage complete',
          `Priority: ${pc.label}\nScore: ${score}/100\nSaved to server.`,
          [{ text: 'OK' }]
        );
      } else {
        const newTicket = {
          id: `Q-${2000 + tickets.length}`,
          patientId: `P-NEW-${Date.now()}`,
          patientName: displayName,
          tokenNumber: 52 + tickets.length,
          priority: finalPriority,
          status: 'triaged' as const,
          symptoms: chiefComplaint,
          estimatedWaitMinutes:
            finalPriority === 'critical' ? 0 : finalPriority === 'high' ? 10 : finalPriority === 'medium' ? 25 : 45,
          queuePosition: tickets.length + 1,
          triageScore: score,
          checkedInAt: new Date().toISOString(),
          triagedAt: new Date().toISOString(),
        };
        addTicket(newTicket);
        Alert.alert(
          'Triage complete',
          `Priority: ${pc.label}\nScore: ${score}/100\nToken: #${newTicket.tokenNumber}`,
          [{ text: 'OK' }]
        );
      }
    } catch (err) {
      Alert.alert('Triage failed', err instanceof Error ? err.message : 'Could not save triage');
      return;
    }

    setPatientName('');
    setChiefComplaint('');
    setSelectedCategories(new Set());
    setVitals(defaultVitals);
    setOverridePriority(null);
    setOverrideReason('');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHero
        eyebrow="Nurse verified"
        title="Triage"
        subtitle="Capture symptoms, vitals, clinical scoring, and override documentation."
      />

      <View style={styles.flowCard}>
        {['Intake', 'Vitals', 'Rules', 'Review', 'Queue'].map((step, index) => (
          <View key={step} style={styles.flowStep}>
            <Text style={styles.flowIndex}>{index + 1}</Text>
            <Text style={styles.flowLabel}>{step}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Patient intake</Text>
        <TextInput
          style={styles.input}
          placeholder="Patient name (optional)"
          placeholderTextColor={colors.textTertiary}
          value={patientName}
          onChangeText={setPatientName}
        />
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

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Symptom categories</Text>
        <Text style={styles.cardSubtitle}>Select all that apply.</Text>
        <View style={styles.chipGrid}>
          {symptomCategories.map((cat) => {
            const isSelected = selectedCategories.has(cat.key);
            return (
              <Pressable
                key={cat.key}
                style={[styles.catChip, isSelected && styles.catChipSelected]}
                onPress={() => toggleCategory(cat.key)}
              >
                <Text style={[styles.catCode, isSelected && styles.catCodeSelected]}>{cat.code}</Text>
                <Text style={[styles.catLabel, isSelected && styles.catLabelSelected]}>{cat.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Vital signs</Text>
        <VitalRow label="Systolic BP" unit="mmHg" value={vitals.systolicBP} min={60} max={240} onChange={(v) => updateVital('systolicBP', v)} danger={vitals.systolicBP > 180 || vitals.systolicBP < 90} />
        <VitalRow label="Diastolic BP" unit="mmHg" value={vitals.diastolicBP} min={40} max={140} onChange={(v) => updateVital('diastolicBP', v)} danger={vitals.diastolicBP > 120 || vitals.diastolicBP < 60} />
        <VitalRow label="Heart Rate" unit="bpm" value={vitals.heartRate} min={30} max={200} onChange={(v) => updateVital('heartRate', v)} danger={vitals.heartRate > 130 || vitals.heartRate < 50} />
        <VitalRow label="Resp. Rate" unit="/min" value={vitals.respiratoryRate} min={5} max={50} onChange={(v) => updateVital('respiratoryRate', v)} danger={vitals.respiratoryRate > 30 || vitals.respiratoryRate < 10} />
        <VitalRow label="Temperature" unit="C" value={vitals.temperature} min={34} max={42} step={0.1} onChange={(v) => updateVital('temperature', Math.round(v * 10) / 10)} danger={vitals.temperature > 40 || vitals.temperature < 35} />
        <VitalRow label="SpO2" unit="%" value={vitals.oxygenSaturation} min={70} max={100} onChange={(v) => updateVital('oxygenSaturation', v)} danger={vitals.oxygenSaturation < 92} />
        <VitalRow label="Pain Level" unit="/10" value={vitals.painLevel} min={0} max={10} onChange={(v) => updateVital('painLevel', v)} danger={vitals.painLevel >= 8} />
      </View>

      <View style={[styles.scoreCard, { borderColor: pc.text }]}>
        <View style={styles.scoreHeader}>
          <Text style={styles.scoreTitle}>Live triage score</Text>
          <View style={[styles.scoreBadge, { backgroundColor: pc.bg }]}>
            <Text style={[styles.scoreBadgeText, { color: pc.text }]}>{pc.label}</Text>
          </View>
        </View>
        <Text style={[styles.scoreValue, { color: pc.text }]}>{score}</Text>
        <Text style={styles.scoreMax}>/100</Text>

        <View style={styles.aiPanel}>
          <Text style={styles.aiTitle}>AI assist preview</Text>
          <Text style={styles.aiBody}>
            Suggested priority: {priorityColors[suggestedPriority].label}. Confidence {aiConfidence}%.
            Nurse confirmation is required before queue placement.
          </Text>
        </View>

        <View style={styles.riskPanel}>
          <Text style={styles.riskTitle}>Risk flags</Text>
          {riskFlags.length > 0 ? (
            <View style={styles.riskWrap}>
              {riskFlags.map((flag) => (
                <View key={flag} style={styles.riskChip}>
                  <Text style={styles.riskChipText}>{flag}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.riskEmpty}>No immediate red flags from current inputs.</Text>
          )}
        </View>

        <View style={styles.overrideSection}>
          <Text style={styles.overrideLabel}>Nurse override</Text>
          <View style={styles.overrideChips}>
            {(['critical', 'high', 'medium', 'low'] as QueuePriority[]).map((p) => {
              const opc = priorityColors[p];
              const isActive = overridePriority === p;
              return (
                <Pressable
                  key={p}
                  style={[styles.overrideChip, isActive && { backgroundColor: opc.bg, borderColor: opc.text }]}
                  onPress={() => setOverridePriority(isActive ? null : p)}
                >
                  <Text style={[styles.overrideChipText, isActive && { color: opc.text, fontWeight: '800' }]}>
                    {opc.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {overridePriority ? (
            <TextInput
              style={styles.overrideInput}
              placeholder="Reason for override..."
              placeholderTextColor={colors.textTertiary}
              value={overrideReason}
              onChangeText={setOverrideReason}
            />
          ) : null}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Severity bands reference</Text>
        {severityBands.map((band) => (
          <View key={band.priority} style={styles.bandRow}>
            <View style={[styles.bandDot, { backgroundColor: band.color }]} />
            <View style={styles.bandInfo}>
              <Text style={styles.bandLabel}>
                {band.label} <Text style={styles.bandRange}>({band.scoreRange})</Text>
              </Text>
              <Text style={styles.bandDesc}>{band.description}</Text>
            </View>
          </View>
        ))}
      </View>

      <Pressable style={({ pressed }) => [styles.submitBtn, pressed && styles.submitBtnPressed]} onPress={handleSubmit}>
        <Text style={styles.submitBtnText}>Complete triage and add to queue</Text>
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
        <Text style={[styles.vitalValue, danger && styles.vitalValueDanger]}>
          {step < 1 ? value.toFixed(1) : value} {unit}
          {danger ? ' ALERT' : ''}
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

function getRiskFlags(vitals: VitalSigns, categories: Set<SymptomCategory>) {
  const flags: string[] = [];
  if (categories.has('chest_pain') || categories.has('cardiac')) flags.push('Cardiac risk');
  if (categories.has('breathing') || vitals.oxygenSaturation < 92) flags.push('Airway/breathing risk');
  if (categories.has('neurological')) flags.push('Neurological symptoms');
  if (vitals.systolicBP > 180 || vitals.systolicBP < 90) flags.push('Blood pressure outlier');
  if (vitals.heartRate > 130 || vitals.heartRate < 50) flags.push('Heart rate outlier');
  if (vitals.painLevel >= 8) flags.push('Severe pain');
  return flags;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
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
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  flowCard: {
    flexDirection: 'row',
    backgroundColor: glassSurface.tint,
    borderRadius: radii.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  flowStep: {
    flex: 1,
    alignItems: 'center',
  },
  flowIndex: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    color: colors.primary,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '800',
  },
  flowLabel: {
    ...typography.tiny,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  card: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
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
  input: {
    height: layout.input.height,
    borderRadius: layout.input.borderRadius,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    backgroundColor: glassSurface.tintLight,
    paddingHorizontal: layout.input.paddingHorizontal,
    ...typography.bodyMedium,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  textArea: {
    borderRadius: radii.md,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    backgroundColor: glassSurface.tintLight,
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
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    backgroundColor: glassSurface.tintLight,
  },
  catChipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  catCode: {
    ...typography.tiny,
    color: colors.textTertiary,
    marginRight: spacing.xs,
    fontWeight: '800',
  },
  catCodeSelected: {
    color: colors.primary,
  },
  catLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  catLabelSelected: {
    color: colors.primary,
    fontWeight: '800',
  },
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
  scoreCard: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.md,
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
    fontWeight: '800',
  },
  scoreValue: {
    ...typography.metricLarge,
  },
  scoreMax: {
    ...typography.bodySmall,
    color: colors.textTertiary,
    marginTop: -spacing.xs,
  },
  aiPanel: {
    width: '100%',
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radii.lg,
    backgroundColor: colors.aiBg,
  },
  aiTitle: {
    ...typography.headingSmall,
    color: colors.ai,
  },
  aiBody: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  riskPanel: {
    width: '100%',
    marginTop: spacing.lg,
  },
  riskTitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '800',
  },
  riskWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  riskChip: {
    backgroundColor: colors.dangerBg,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  riskChipText: {
    ...typography.caption,
    color: colors.danger,
    fontWeight: '800',
  },
  riskEmpty: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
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
    fontWeight: '800',
  },
  overrideChips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  overrideChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    alignItems: 'center',
    backgroundColor: glassSurface.tintLight,
  },
  overrideChipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  overrideInput: {
    marginTop: spacing.md,
    height: layout.input.height,
    borderRadius: layout.input.borderRadius,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    paddingHorizontal: layout.input.paddingHorizontal,
    backgroundColor: glassSurface.tintLight,
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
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
    fontWeight: '700',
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

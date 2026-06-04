/**
 * Rule-based triage scoring engine
 * Adapted from the Manchester Triage System (MTS) / Emergency Severity Index (ESI)
 * Scores range 0-100 (higher = more urgent)
 */

import { QueuePriority, SymptomEntry, VitalSigns } from '../types/domain';

/** Score vitals abnormality (0-40 points) */
function scoreVitals(vitals: VitalSigns): number {
  let score = 0;

  // Blood pressure
  if (vitals.systolicBP > 180 || vitals.systolicBP < 90) score += 8;
  else if (vitals.systolicBP > 160 || vitals.systolicBP < 100) score += 4;

  // Heart rate
  if (vitals.heartRate > 130 || vitals.heartRate < 50) score += 8;
  else if (vitals.heartRate > 110 || vitals.heartRate < 60) score += 4;

  // Respiratory rate
  if (vitals.respiratoryRate > 30 || vitals.respiratoryRate < 10) score += 6;
  else if (vitals.respiratoryRate > 24 || vitals.respiratoryRate < 12) score += 3;

  // Temperature
  if (vitals.temperature > 40 || vitals.temperature < 35) score += 6;
  else if (vitals.temperature > 38.5 || vitals.temperature < 36) score += 3;

  // Oxygen saturation
  if (vitals.oxygenSaturation < 88) score += 8;
  else if (vitals.oxygenSaturation < 92) score += 5;
  else if (vitals.oxygenSaturation < 95) score += 2;

  // Pain level (0-10)
  if (vitals.painLevel >= 9) score += 4;
  else if (vitals.painLevel >= 7) score += 3;
  else if (vitals.painLevel >= 5) score += 2;

  return Math.min(score, 40);
}

/** High-risk symptom categories that boost urgency */
const highRiskCategories = new Set([
  'chest_pain',
  'breathing',
  'cardiac',
  'neurological',
  'bleeding',
  'allergic',
]);

/** Score symptom severity (0-40 points) */
function scoreSymptoms(symptoms: SymptomEntry[]): number {
  if (symptoms.length === 0) return 0;

  let score = 0;

  for (const symptom of symptoms) {
    // Base severity (1-5 → 2-10 points)
    score += symptom.severity * 2;

    // High-risk category bonus
    if (highRiskCategories.has(symptom.category)) {
      score += symptom.severity >= 4 ? 6 : 3;
    }

    // Duration penalty: acute onset is more urgent
    if (symptom.durationMinutes < 60 && symptom.severity >= 3) {
      score += 3; // Sudden onset
    }
  }

  return Math.min(score, 40);
}

/** Context / multiplier factors (0-20 points) */
function scoreContext(symptoms: SymptomEntry[], vitals: VitalSigns): number {
  let score = 0;

  // Multiple high-severity symptoms
  const highSevCount = symptoms.filter((s) => s.severity >= 4).length;
  if (highSevCount >= 3) score += 8;
  else if (highSevCount >= 2) score += 5;
  else if (highSevCount >= 1) score += 2;

  // Combined respiratory + cardiac danger
  const hasBreathing = symptoms.some((s) => s.category === 'breathing');
  const hasCardiac = symptoms.some(
    (s) => s.category === 'cardiac' || s.category === 'chest_pain'
  );
  if (hasBreathing && hasCardiac) score += 6;

  // Low SpO2 + breathing issues
  if (vitals.oxygenSaturation < 92 && hasBreathing) score += 6;

  return Math.min(score, 20);
}

/** Compute full triage score (0-100) */
export function computeTriageScore(
  vitals: VitalSigns,
  symptoms: SymptomEntry[]
): number {
  const vitalScore = scoreVitals(vitals);
  const symptomScore = scoreSymptoms(symptoms);
  const contextScore = scoreContext(symptoms, vitals);

  return Math.min(vitalScore + symptomScore + contextScore, 100);
}

/** Map triage score to priority level */
export function scoreToPriority(score: number): QueuePriority {
  if (score >= 75) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}

/** Estimate wait time based on priority */
export function estimateWaitMinutes(priority: QueuePriority, queueLength: number): number {
  const baseWait: Record<QueuePriority, number> = {
    critical: 0,
    high: 10,
    medium: 25,
    low: 45,
  };
  // Add ~3 min per person ahead in same priority
  return baseWait[priority] + Math.floor(queueLength * 3);
}

/** Severity band descriptions for the triage UI */
export const severityBands = [
  {
    priority: 'critical' as QueuePriority,
    scoreRange: '75-100',
    label: 'Critical / Resuscitation',
    description: 'Immediate life-threatening condition. Instant doctor allocation.',
    color: '#B42318',
  },
  {
    priority: 'high' as QueuePriority,
    scoreRange: '50-74',
    label: 'High / Emergent',
    description: 'Serious condition requiring urgent attention within 10 minutes.',
    color: '#B54708',
  },
  {
    priority: 'medium' as QueuePriority,
    scoreRange: '25-49',
    label: 'Medium / Urgent',
    description: 'Stable but needs treatment. Monitored wait with periodic reassessment.',
    color: '#1456C5',
  },
  {
    priority: 'low' as QueuePriority,
    scoreRange: '0-24',
    label: 'Low / Non-urgent',
    description: 'Minor condition. Standard queue placement with updates.',
    color: '#027A48',
  },
] as const;

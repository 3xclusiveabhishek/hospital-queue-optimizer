// ─── Roles & Auth ───────────────────────────────────────────────

export type UserRole = 'patient' | 'nurse' | 'doctor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string;
  department?: string;
  /** ISO timestamp */
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ─── Patient ────────────────────────────────────────────────────

export type Gender = 'male' | 'female' | 'other';

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface MedicalHistory {
  diabetes: boolean;
  hypertension: boolean;
  heartDisease: boolean;
  asthma: boolean;
  kidneyDisease: boolean;
  liverDisease: boolean;
  cancer: boolean;
  hiv: boolean;
  tuberculosis: boolean;
  other: string;
}

export interface Patient {
  id: string;
  userId: string;
  name: string;
  age: number;
  gender: Gender;
  phone: string;
  idNumber?: string; // Aadhaar, passport, etc.
  bloodGroup?: string;
  emergencyContact: EmergencyContact;
  medicalHistory: MedicalHistory;
  currentMedications: string;
  allergies: string;
  registeredAt: string;
}

// ─── Queue ──────────────────────────────────────────────────────

export type QueuePriority = 'critical' | 'high' | 'medium' | 'low';

export type QueueStatus =
  | 'waiting'
  | 'in_triage'
  | 'triaged'
  | 'assigned'
  | 'in_treatment'
  | 'discharged'
  | 'transferred';

export interface QueueTicket {
  id: string;
  patientId: string;
  patientName: string;
  tokenNumber: number;
  priority: QueuePriority;
  status: QueueStatus;
  symptoms: string;
  estimatedWaitMinutes: number;
  /** Position in the priority queue (1 = next) */
  queuePosition: number;
  triageScore?: number;
  assignedDoctorId?: string;
  assignedBedId?: string;
  checkedInAt: string;
  triagedAt?: string;
  assignedAt?: string;
  completedAt?: string;
}

// ─── Vital Signs ────────────────────────────────────────────────

export interface VitalSigns {
  systolicBP: number;    // mmHg
  diastolicBP: number;   // mmHg
  heartRate: number;     // bpm
  respiratoryRate: number; // breaths/min
  temperature: number;   // °C
  oxygenSaturation: number; // SpO2 %
  painLevel: number;     // 0-10 scale
  glucoseLevel?: number; // mg/dL (optional)
}

// ─── Triage ─────────────────────────────────────────────────────

export type SymptomCategory =
  | 'chest_pain'
  | 'breathing'
  | 'neurological'
  | 'trauma'
  | 'abdominal'
  | 'fever'
  | 'bleeding'
  | 'cardiac'
  | 'allergic'
  | 'mental_health'
  | 'pediatric'
  | 'obstetric'
  | 'other';

export interface SymptomEntry {
  category: SymptomCategory;
  description: string;
  severity: 1 | 2 | 3 | 4 | 5; // 1=mild, 5=severe
  durationMinutes: number;
  isOngoing: boolean;
}

export interface TriageAssessment {
  id: string;
  ticketId: string;
  patientId: string;
  symptoms: SymptomEntry[];
  vitalSigns: VitalSigns;
  chiefComplaint: string;
  /** Computed triage score (0-100, higher=more urgent) */
  computedScore: number;
  /** System-recommended priority */
  suggestedPriority: QueuePriority;
  /** Final priority (after nurse override if any) */
  finalPriority: QueuePriority;
  nurseOverride: boolean;
  nurseOverrideReason?: string;
  nurseId: string;
  assessedAt: string;
  /** AI-generated suggestion (Phase 5) */
  aiSuggestion?: string;
  aiConfidence?: number;
}

// ─── Resources ──────────────────────────────────────────────────

export type ResourceType = 'doctor' | 'bed' | 'equipment';
export type ResourceStatus = 'available' | 'occupied' | 'maintenance' | 'reserved';

export interface Doctor {
  id: string;
  userId: string;
  name: string;
  specialization: string;
  status: ResourceStatus;
  currentPatientId?: string;
  activeTickets: number;
  shiftStart: string;
  shiftEnd: string;
}

export interface Bed {
  id: string;
  ward: string;
  bedNumber: string;
  type: 'general' | 'icu' | 'emergency' | 'observation';
  status: ResourceStatus;
  currentPatientId?: string;
  lastSanitizedAt?: string;
}

export interface Equipment {
  id: string;
  name: string;
  type: 'ventilator' | 'monitor' | 'defibrillator' | 'xray' | 'ultrasound' | 'other';
  status: ResourceStatus;
  location: string;
  assignedToPatientId?: string;
}

export interface ResourceSnapshot {
  availableDoctors: number;
  totalDoctors: number;
  availableBeds: number;
  totalBeds: number;
  availableVentilators: number;
  totalVentilators: number;
  icuOccupancy: number;
  emergencyOccupancy: number;
}

// ─── Hospital Finder / Community Reports ─────────────────────────
export type HospitalLoadStatus = 'low' | 'moderate' | 'high';

export interface Hospital {
  id: string;
  name: string;
  address: string;
  distanceKm: number;
  occupancyPct: number;
  availableBeds: number;
  averageWaitMinutes: number;
  userRating: number;
  reviewCount: number;
  status: HospitalLoadStatus;
}

export interface HospitalReview {
  id: string;
  hospitalId: string;
  reporterName: string;
  reportedOccupancy: number;
  rating: number;
  comments: string;
  createdAt: string;
}

// ─── Analytics / Dashboard ──────────────────────────────────────

export interface DashboardMetrics {
  activeQueue: number;
  avgWaitMinutes: number;
  occupancyPercentage: number;
  triageWithin10MinutesPercentage: number;
  patientsSeenToday: number;
  criticalCasesActive: number;
  avgTriageTimeMinutes: number;
  bedTurnoverRate: number;
}

export interface HourlyLoad {
  hour: string; // "06:00", "07:00", ...
  patientCount: number;
  avgWaitMinutes: number;
}

// ─── Audit ──────────────────────────────────────────────────────

export type AuditAction =
  | 'patient_registered'
  | 'patient_checked_in'
  | 'triage_completed'
  | 'priority_overridden'
  | 'doctor_assigned'
  | 'bed_assigned'
  | 'equipment_assigned'
  | 'patient_transferred'
  | 'patient_discharged'
  | 'resource_released';

export interface AuditEntry {
  id: string;
  action: AuditAction;
  performedBy: string; // userId
  performedByRole: UserRole;
  targetId: string; // patientId, ticketId, etc.
  details: string;
  timestamp: string;
}

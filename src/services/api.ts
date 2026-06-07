import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';
import {
  DashboardMetrics,
  QueueTicket,
  ResourceSnapshot,
  TriageAssessment,
  User,
  Doctor,
  Bed,
  Equipment,
  AuditEntry,
  Patient,
  Hospital,
  HospitalReview,
  HourlyLoad,
} from '../types/domain';

// ─── HTTP helpers ───────────────────────────────────────────────

async function authHeaders(): Promise<Record<string, string>> {
  const token = await AsyncStorage.getItem('@hqos/auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function apiGet<T>(path: string): Promise<T> {
  const headers = await authHeaders();
  const response = await fetch(`${API_BASE_URL}${path}`, { headers });
  if (!response.ok) {
    throw new Error(`API error ${response.status}: ${path}`);
  }
  return response.json() as Promise<T>;
}

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const headers = await authHeaders();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`API error ${response.status}: ${path} ${text}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const headers = await authHeaders();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`API error ${response.status}: ${path}`);
  }
  return response.json() as Promise<T>;
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, { method: 'GET' });
    return response.ok;
  } catch {
    return false;
  }
}

// ─── Auth ───────────────────────────────────────────────────────

export async function loginUser(email: string, password: string) {
  return apiPost<{ user: User; token: string }>('/auth/login', {
    email,
    password,
  });
}

export interface PatientRegisterPayload {
  email: string;
  password: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  idNumber?: string;
  bloodGroup?: string;
  emergencyContact: { name: string; relationship: string; phone: string };
  medicalHistory: Record<string, boolean | string>;
  currentMedications: string;
  allergies: string;
}

export async function registerPatient(data: PatientRegisterPayload) {
  return apiPost<Patient>('/auth/register', data);
}

export async function refreshToken(token: string) {
  return apiPost<{ token: string }>('/auth/refresh', { token });
}

export async function fetchCurrentUser() {
  return apiGet<User>('/auth/me');
}

// ─── Queue ──────────────────────────────────────────────────────

export async function fetchQueueTickets() {
  return apiGet<QueueTicket[]>('/queue');
}

export async function fetchTicketById(id: string) {
  return apiGet<QueueTicket>(`/queue/${id}`);
}

export async function createTicket(
  data: Omit<QueueTicket, 'id' | 'checkedInAt' | 'queuePosition'>
) {
  return apiPost<QueueTicket>('/queue', data);
}

export async function updateTicket(
  id: string,
  updates: Partial<QueueTicket>
) {
  return apiPut<QueueTicket>(`/queue/${id}`, updates);
}

// ─── Triage ─────────────────────────────────────────────────────

export type TriageSubmitPayload = Omit<
  TriageAssessment,
  'id' | 'ticketId' | 'patientId'
> & {
  ticketId?: string;
  patientId?: string;
  patientName?: string;
};

export async function submitTriage(assessment: TriageSubmitPayload) {
  return apiPost<TriageAssessment>('/triage', assessment);
}

// ─── Resources ──────────────────────────────────────────────────

export async function fetchResources() {
  return apiGet<ResourceSnapshot>('/resources/snapshot');
}

export async function fetchDoctors() {
  return apiGet<Doctor[]>('/resources/doctors');
}

export async function fetchBeds() {
  return apiGet<Bed[]>('/resources/beds');
}

export async function fetchEquipment() {
  return apiGet<Equipment[]>('/resources/equipment');
}

export async function assignDoctor(ticketId: string, doctorId: string) {
  return apiPost<void>('/resources/assign-doctor', { ticketId, doctorId });
}

export async function assignBed(ticketId: string, bedId: string) {
  return apiPost<void>('/resources/assign-bed', { ticketId, bedId });
}

// ─── Analytics ──────────────────────────────────────────────────

export async function fetchDashboardMetrics() {
  return apiGet<DashboardMetrics>('/analytics/summary');
}

export async function fetchAuditLog() {
  return apiGet<AuditEntry[]>('/analytics/audit');
}

export async function fetchHourlyLoad() {
  return apiGet<HourlyLoad[]>('/analytics/hourly-load');
}

// ─── Hospitals ──────────────────────────────────────────────────

export async function fetchHospitals() {
  return apiGet<Hospital[]>('/hospitals');
}

export async function fetchHospitalReviews() {
  return apiGet<HospitalReview[]>('/hospitals/reviews');
}

export async function submitHospitalReview(
  data: Omit<HospitalReview, 'id' | 'createdAt'>
) {
  return apiPost<HospitalReview>('/hospitals/reviews', data);
}

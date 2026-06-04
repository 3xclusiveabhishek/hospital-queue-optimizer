import AsyncStorage from '@react-native-async-storage/async-storage';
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
} from '../types/domain';

const API_BASE_URL = 'http://localhost:8000';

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
    throw new Error(`API error ${response.status}: ${path}`);
  }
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

// ─── Auth ───────────────────────────────────────────────────────

export async function loginUser(email: string, password: string) {
  return apiPost<{ user: User; token: string }>('/auth/login', {
    email,
    password,
  });
}

export async function registerPatient(data: Omit<Patient, 'id' | 'registeredAt'>) {
  return apiPost<Patient>('/auth/register', data);
}

export async function refreshToken(token: string) {
  return apiPost<{ token: string }>('/auth/refresh', { token });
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

export async function submitTriage(assessment: Omit<TriageAssessment, 'id'>) {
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

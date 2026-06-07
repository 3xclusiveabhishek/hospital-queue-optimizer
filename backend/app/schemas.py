from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


def to_camel(s: str) -> str:
    parts = s.split("_")
    return parts[0] + "".join(p.capitalize() for p in parts[1:])


class CamelModel(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=to_camel,
        from_attributes=True,
        ser_json_by_alias=True,
    )


# ─── Auth ───────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    email: str
    password: str


class UserOut(CamelModel):
    id: str
    name: str
    email: str
    phone: str
    role: str
    avatar_url: str | None = None
    department: str | None = None
    created_at: datetime


class LoginResponse(CamelModel):
    user: UserOut
    token: str


class RefreshRequest(BaseModel):
    token: str


class TokenResponse(CamelModel):
    token: str


class EmergencyContact(CamelModel):
    name: str
    relationship: str
    phone: str


class MedicalHistory(CamelModel):
    diabetes: bool = False
    hypertension: bool = False
    heart_disease: bool = False
    asthma: bool = False
    kidney_disease: bool = False
    liver_disease: bool = False
    cancer: bool = False
    hiv: bool = False
    tuberculosis: bool = False
    other: str = ""


class PatientRegisterRequest(CamelModel):
    email: str
    password: str
    name: str
    age: int
    gender: str
    phone: str
    id_number: str | None = None
    blood_group: str | None = None
    emergency_contact: EmergencyContact
    medical_history: MedicalHistory
    current_medications: str = ""
    allergies: str = ""


class PatientOut(CamelModel):
    id: str
    user_id: str
    name: str
    age: int
    gender: str
    phone: str
    id_number: str | None = None
    blood_group: str | None = None
    emergency_contact: EmergencyContact
    medical_history: MedicalHistory
    current_medications: str
    allergies: str
    registered_at: datetime


# ─── Queue ──────────────────────────────────────────────────────

class QueueTicketOut(CamelModel):
    id: str
    patient_id: str
    patient_name: str
    token_number: int
    priority: str
    status: str
    symptoms: str
    estimated_wait_minutes: int
    queue_position: int
    triage_score: int | None = None
    assigned_doctor_id: str | None = None
    assigned_bed_id: str | None = None
    checked_in_at: datetime
    triaged_at: datetime | None = None
    assigned_at: datetime | None = None
    completed_at: datetime | None = None


class QueueTicketCreate(CamelModel):
    patient_id: str
    patient_name: str
    token_number: int | None = None
    priority: str
    status: str = "waiting"
    symptoms: str
    estimated_wait_minutes: int | None = None
    triage_score: int | None = None
    assigned_doctor_id: str | None = None
    assigned_bed_id: str | None = None


class QueueTicketUpdate(CamelModel):
    patient_id: str | None = None
    patient_name: str | None = None
    token_number: int | None = None
    priority: str | None = None
    status: str | None = None
    symptoms: str | None = None
    estimated_wait_minutes: int | None = None
    queue_position: int | None = None
    triage_score: int | None = None
    assigned_doctor_id: str | None = None
    assigned_bed_id: str | None = None
    triaged_at: datetime | None = None
    assigned_at: datetime | None = None
    completed_at: datetime | None = None


# ─── Triage ─────────────────────────────────────────────────────

class VitalSigns(CamelModel):
    systolic_bp: int
    diastolic_bp: int
    heart_rate: int
    respiratory_rate: int
    temperature: float
    oxygen_saturation: int
    pain_level: int
    glucose_level: int | None = None


class SymptomEntry(CamelModel):
    category: str
    description: str
    severity: int
    duration_minutes: int
    is_ongoing: bool


class TriageCreate(CamelModel):
    ticket_id: str | None = None
    patient_id: str | None = None
    patient_name: str | None = None
    symptoms: list[SymptomEntry]
    vital_signs: VitalSigns
    chief_complaint: str
    computed_score: int | None = None
    suggested_priority: str | None = None
    final_priority: str | None = None
    nurse_override: bool = False
    nurse_override_reason: str | None = None
    nurse_id: str
    assessed_at: datetime | None = None
    ai_suggestion: str | None = None
    ai_confidence: float | None = None


class TriageOut(CamelModel):
    id: str
    ticket_id: str
    patient_id: str
    symptoms: list[SymptomEntry]
    vital_signs: VitalSigns
    chief_complaint: str
    computed_score: int
    suggested_priority: str
    final_priority: str
    nurse_override: bool
    nurse_override_reason: str | None = None
    nurse_id: str
    assessed_at: datetime
    ai_suggestion: str | None = None
    ai_confidence: float | None = None


# ─── Resources ──────────────────────────────────────────────────

class DoctorOut(CamelModel):
    id: str
    user_id: str
    name: str
    specialization: str
    status: str
    current_patient_id: str | None = None
    active_tickets: int
    shift_start: datetime
    shift_end: datetime


class BedOut(CamelModel):
    id: str
    ward: str
    bed_number: str
    type: str
    status: str
    current_patient_id: str | None = None
    last_sanitized_at: datetime | None = None


class EquipmentOut(CamelModel):
    id: str
    name: str
    type: str
    status: str
    location: str
    assigned_to_patient_id: str | None = None


class ResourceSnapshot(CamelModel):
    available_doctors: int
    total_doctors: int
    available_beds: int
    total_beds: int
    available_ventilators: int
    total_ventilators: int
    icu_occupancy: int
    emergency_occupancy: int


class AssignDoctorRequest(CamelModel):
    ticket_id: str
    doctor_id: str


class AssignBedRequest(CamelModel):
    ticket_id: str
    bed_id: str


# ─── Analytics ──────────────────────────────────────────────────

class DashboardMetrics(CamelModel):
    active_queue: int
    avg_wait_minutes: int
    occupancy_percentage: int
    triage_within_10_minutes_percentage: int
    patients_seen_today: int
    critical_cases_active: int
    avg_triage_time_minutes: int
    bed_turnover_rate: float


class HourlyLoadOut(CamelModel):
    hour: str
    patient_count: int
    avg_wait_minutes: int


class AuditEntryOut(CamelModel):
    id: str
    action: str
    performed_by: str
    performed_by_role: str
    target_id: str
    details: str
    timestamp: datetime


# ─── Hospitals ──────────────────────────────────────────────────

class HospitalOut(CamelModel):
    id: str
    name: str
    address: str
    distance_km: float
    occupancy_pct: int
    available_beds: int
    average_wait_minutes: int
    user_rating: float
    review_count: int
    status: str


class HospitalReviewCreate(CamelModel):
    hospital_id: str
    reporter_name: str
    reported_occupancy: int
    rating: int
    comments: str


class HospitalReviewOut(CamelModel):
    id: str
    hospital_id: str
    reporter_name: str
    reported_occupancy: int
    rating: int
    comments: str
    created_at: datetime

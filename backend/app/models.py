from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(255))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    phone: Mapped[str] = mapped_column(String(64))
    role: Mapped[str] = mapped_column(String(32))
    password_hash: Mapped[str] = mapped_column(String(255))
    avatar_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    department: Mapped[str | None] = mapped_column(String(128), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Patient(Base):
    __tablename__ = "patients"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[str] = mapped_column(String(64), index=True)
    name: Mapped[str] = mapped_column(String(255))
    age: Mapped[int] = mapped_column(Integer)
    gender: Mapped[str] = mapped_column(String(16))
    phone: Mapped[str] = mapped_column(String(64))
    id_number: Mapped[str | None] = mapped_column(String(64), nullable=True)
    blood_group: Mapped[str | None] = mapped_column(String(8), nullable=True)
    emergency_contact: Mapped[dict] = mapped_column(JSON)
    medical_history: Mapped[dict] = mapped_column(JSON)
    current_medications: Mapped[str] = mapped_column(Text, default="")
    allergies: Mapped[str] = mapped_column(Text, default="")
    registered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class QueueTicket(Base):
    __tablename__ = "queue_tickets"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    patient_id: Mapped[str] = mapped_column(String(64), index=True)
    patient_name: Mapped[str] = mapped_column(String(255))
    token_number: Mapped[int] = mapped_column(Integer)
    priority: Mapped[str] = mapped_column(String(16))
    status: Mapped[str] = mapped_column(String(32))
    symptoms: Mapped[str] = mapped_column(Text)
    estimated_wait_minutes: Mapped[int] = mapped_column(Integer, default=0)
    queue_position: Mapped[int] = mapped_column(Integer, default=0)
    triage_score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    assigned_doctor_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    assigned_bed_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    checked_in_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    triaged_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    assigned_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class TriageAssessment(Base):
    __tablename__ = "triage_assessments"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    ticket_id: Mapped[str] = mapped_column(String(64), index=True)
    patient_id: Mapped[str] = mapped_column(String(64))
    symptoms: Mapped[list] = mapped_column(JSON)
    vital_signs: Mapped[dict] = mapped_column(JSON)
    chief_complaint: Mapped[str] = mapped_column(Text)
    computed_score: Mapped[int] = mapped_column(Integer)
    suggested_priority: Mapped[str] = mapped_column(String(16))
    final_priority: Mapped[str] = mapped_column(String(16))
    nurse_override: Mapped[bool] = mapped_column(Boolean, default=False)
    nurse_override_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    nurse_id: Mapped[str] = mapped_column(String(64))
    assessed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ai_suggestion: Mapped[str | None] = mapped_column(Text, nullable=True)
    ai_confidence: Mapped[float | None] = mapped_column(Float, nullable=True)


class Doctor(Base):
    __tablename__ = "doctors"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[str] = mapped_column(String(64))
    name: Mapped[str] = mapped_column(String(255))
    specialization: Mapped[str] = mapped_column(String(128))
    status: Mapped[str] = mapped_column(String(32))
    current_patient_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    active_tickets: Mapped[int] = mapped_column(Integer, default=0)
    shift_start: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    shift_end: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Bed(Base):
    __tablename__ = "beds"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    ward: Mapped[str] = mapped_column(String(64))
    bed_number: Mapped[str] = mapped_column(String(32))
    type: Mapped[str] = mapped_column(String(32))
    status: Mapped[str] = mapped_column(String(32))
    current_patient_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    last_sanitized_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class Equipment(Base):
    __tablename__ = "equipment"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(128))
    type: Mapped[str] = mapped_column(String(32))
    status: Mapped[str] = mapped_column(String(32))
    location: Mapped[str] = mapped_column(String(128))
    assigned_to_patient_id: Mapped[str | None] = mapped_column(String(64), nullable=True)


class Hospital(Base):
    __tablename__ = "hospitals"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(255))
    address: Mapped[str] = mapped_column(String(512))
    distance_km: Mapped[float] = mapped_column(Float)
    occupancy_pct: Mapped[int] = mapped_column(Integer)
    available_beds: Mapped[int] = mapped_column(Integer)
    average_wait_minutes: Mapped[int] = mapped_column(Integer)
    user_rating: Mapped[float] = mapped_column(Float)
    review_count: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(16))


class HospitalReview(Base):
    __tablename__ = "hospital_reviews"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(String(64), index=True)
    reporter_name: Mapped[str] = mapped_column(String(128))
    reported_occupancy: Mapped[int] = mapped_column(Integer)
    rating: Mapped[int] = mapped_column(Integer)
    comments: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class AuditEntry(Base):
    __tablename__ = "audit_entries"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    action: Mapped[str] = mapped_column(String(64))
    performed_by: Mapped[str] = mapped_column(String(64))
    performed_by_role: Mapped[str] = mapped_column(String(32))
    target_id: Mapped[str] = mapped_column(String(64))
    details: Mapped[str] = mapped_column(Text)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class HourlyLoad(Base):
    __tablename__ = "hourly_load"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    hour: Mapped[str] = mapped_column(String(8))
    patient_count: Mapped[int] = mapped_column(Integer)
    avg_wait_minutes: Mapped[int] = mapped_column(Integer)

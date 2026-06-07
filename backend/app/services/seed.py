from datetime import UTC, datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import hash_password
from app.models import (
    AuditEntry,
    Bed,
    Doctor,
    Equipment,
    Hospital,
    HospitalReview,
    HourlyLoad,
    Patient,
    QueueTicket,
    User,
)


def parse_dt(s: str) -> datetime:
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


async def seed_database(db: AsyncSession) -> None:
    count = await db.scalar(select(func.count()).select_from(User))
    if count and count > 0:
        return

    now = datetime.now(UTC)
    demo_password = hash_password("demo123")

    users = [
        User(
            id="demo-patient-001",
            name="Ravi Kumar",
            email="ravi@demo.com",
            phone="+91 98765 43210",
            role="patient",
            password_hash=demo_password,
            created_at=now,
        ),
        User(
            id="demo-nurse-001",
            name="Priya Sharma",
            email="priya@hospital.com",
            phone="+91 98765 43211",
            role="nurse",
            password_hash=demo_password,
            department="Emergency",
            created_at=now,
        ),
        User(
            id="demo-doctor-001",
            name="Dr. Anand Mehta",
            email="anand@hospital.com",
            phone="+91 98765 43212",
            role="doctor",
            password_hash=demo_password,
            department="Emergency Medicine",
            created_at=now,
        ),
        User(
            id="demo-admin-001",
            name="Suresh Patel",
            email="admin@hospital.com",
            phone="+91 98765 43213",
            role="admin",
            password_hash=demo_password,
            department="Administration",
            created_at=now,
        ),
    ]
    db.add_all(users)

    db.add(
        Patient(
            id="P-001",
            user_id="demo-patient-001",
            name="Ravi Kumar",
            age=58,
            gender="male",
            phone="+91 98765 43210",
            id_number="1234-5678-9012",
            blood_group="B+",
            emergency_contact={"name": "Sunita Kumar", "relationship": "Wife", "phone": "+91 98765 43200"},
            medical_history={
                "diabetes": True,
                "hypertension": True,
                "heartDisease": False,
                "asthma": False,
                "kidneyDisease": False,
                "liverDisease": False,
                "cancer": False,
                "hiv": False,
                "tuberculosis": False,
                "other": "",
            },
            current_medications="Metformin 500mg, Amlodipine 5mg",
            allergies="Penicillin",
            registered_at=parse_dt("2026-06-04T10:12:00Z"),
        )
    )

    queue_data = [
        ("Q-1001", "P-001", "Ravi Kumar", 42, "critical", "in_triage", "Chest pain, shortness of breath, diaphoresis", 2, 1, 92, None, None, "2026-06-04T10:15:00Z", "2026-06-04T10:18:00Z", None, None),
        ("Q-1002", "P-002", "Anita Sharma", 43, "high", "waiting", "High fever (103°F), persistent vomiting, dehydration", 12, 2, 74, None, None, "2026-06-04T10:22:00Z", None, None, None),
        ("Q-1003", "P-003", "Naseem Ali", 44, "medium", "waiting", "Right ankle fracture suspected, severe swelling", 28, 3, 55, None, None, "2026-06-04T10:30:00Z", None, None, None),
        ("Q-1004", "P-004", "Meera Patel", 45, "critical", "assigned", "Severe allergic reaction, facial swelling, difficulty breathing", 0, 0, 96, "D-001", "B-E01", "2026-06-04T10:35:00Z", "2026-06-04T10:36:00Z", "2026-06-04T10:37:00Z", None),
        ("Q-1005", "P-005", "Suresh Reddy", 46, "low", "waiting", "Minor laceration on left forearm, no infection", 45, 5, 22, None, None, "2026-06-04T10:40:00Z", None, None, None),
        ("Q-1006", "P-006", "Fatima Begum", 47, "high", "triaged", "Acute abdominal pain, nausea, guarding on palpation", 15, 4, 71, None, None, "2026-06-04T10:42:00Z", "2026-06-04T10:48:00Z", None, None),
        ("Q-1007", "P-007", "Amit Joshi", 48, "medium", "waiting", "Persistent headache for 3 days, blurred vision", 35, 6, 48, None, None, "2026-06-04T10:50:00Z", None, None, None),
        ("Q-1008", "P-008", "Lakshmi Devi", 49, "high", "in_treatment", "Diabetic ketoacidosis, altered sensorium", 0, 0, 82, "D-002", "B-I03", "2026-06-04T09:45:00Z", "2026-06-04T09:48:00Z", "2026-06-04T09:50:00Z", None),
        ("Q-1009", "P-009", "Rajesh Iyer", 50, "low", "waiting", "Follow-up for stitches removal, wound healing well", 60, 8, 12, None, None, "2026-06-04T10:55:00Z", None, None, None),
        ("Q-1010", "P-010", "Kavita Singh", 51, "medium", "waiting", "Asthma exacerbation, wheezing, increased rescue inhaler use", 22, 7, 58, None, None, "2026-06-04T11:00:00Z", None, None, None),
    ]
    for row in queue_data:
        db.add(
            QueueTicket(
                id=row[0],
                patient_id=row[1],
                patient_name=row[2],
                token_number=row[3],
                priority=row[4],
                status=row[5],
                symptoms=row[6],
                estimated_wait_minutes=row[7],
                queue_position=row[8],
                triage_score=row[9],
                assigned_doctor_id=row[10],
                assigned_bed_id=row[11],
                checked_in_at=parse_dt(row[12]),
                triaged_at=parse_dt(row[13]) if row[13] else None,
                assigned_at=parse_dt(row[14]) if row[14] else None,
                completed_at=parse_dt(row[15]) if row[15] else None,
            )
        )

    doctors = [
        ("D-001", "U-D001", "Dr. Anand Mehta", "Emergency Medicine", "occupied", "P-004", 1, "2026-06-04T08:00:00Z", "2026-06-04T20:00:00Z"),
        ("D-002", "U-D002", "Dr. Shalini Rao", "Internal Medicine", "occupied", "P-008", 1, "2026-06-04T08:00:00Z", "2026-06-04T20:00:00Z"),
        ("D-003", "U-D003", "Dr. Vikram Desai", "Orthopedics", "available", None, 0, "2026-06-04T08:00:00Z", "2026-06-04T20:00:00Z"),
        ("D-004", "U-D004", "Dr. Preethi Nair", "Pediatrics", "available", None, 0, "2026-06-04T10:00:00Z", "2026-06-04T22:00:00Z"),
        ("D-005", "U-D005", "Dr. Farhan Khan", "Cardiology", "available", None, 0, "2026-06-04T08:00:00Z", "2026-06-04T20:00:00Z"),
        ("D-006", "U-D006", "Dr. Aishwarya Menon", "General Surgery", "maintenance", None, 0, "2026-06-04T14:00:00Z", "2026-06-05T02:00:00Z"),
    ]
    for d in doctors:
        db.add(
            Doctor(
                id=d[0],
                user_id=d[1],
                name=d[2],
                specialization=d[3],
                status=d[4],
                current_patient_id=d[5],
                active_tickets=d[6],
                shift_start=parse_dt(d[7]),
                shift_end=parse_dt(d[8]),
            )
        )

    beds = [
        ("B-E01", "Emergency", "E-1", "emergency", "occupied", "P-004", None),
        ("B-E02", "Emergency", "E-2", "emergency", "available", None, None),
        ("B-E03", "Emergency", "E-3", "emergency", "available", None, None),
        ("B-E04", "Emergency", "E-4", "emergency", "maintenance", None, None),
        ("B-I01", "ICU", "I-1", "icu", "occupied", None, None),
        ("B-I02", "ICU", "I-2", "icu", "occupied", None, None),
        ("B-I03", "ICU", "I-3", "icu", "occupied", "P-008", None),
        ("B-I04", "ICU", "I-4", "icu", "available", None, None),
        ("B-G01", "General", "G-1", "general", "available", None, None),
        ("B-G02", "General", "G-2", "general", "available", None, None),
        ("B-G03", "General", "G-3", "general", "occupied", None, None),
        ("B-G04", "General", "G-4", "general", "available", None, None),
        ("B-G05", "General", "G-5", "general", "available", None, None),
        ("B-O01", "Observation", "O-1", "observation", "available", None, None),
        ("B-O02", "Observation", "O-2", "observation", "occupied", None, None),
        ("B-O03", "Observation", "O-3", "observation", "available", None, None),
    ]
    for b in beds:
        db.add(Bed(id=b[0], ward=b[1], bed_number=b[2], type=b[3], status=b[4], current_patient_id=b[5], last_sanitized_at=None))

    equipment = [
        ("EQ-V01", "Ventilator A", "ventilator", "occupied", "ICU", "P-008"),
        ("EQ-V02", "Ventilator B", "ventilator", "available", "ICU", None),
        ("EQ-V03", "Ventilator C", "ventilator", "available", "Emergency", None),
        ("EQ-M01", "Cardiac Monitor 1", "monitor", "occupied", "Emergency", None),
        ("EQ-M02", "Cardiac Monitor 2", "monitor", "available", "ICU", None),
        ("EQ-D01", "Defibrillator", "defibrillator", "available", "Emergency", None),
        ("EQ-X01", "Portable X-Ray", "xray", "available", "Radiology", None),
        ("EQ-U01", "Bedside Ultrasound", "ultrasound", "occupied", "Emergency", None),
    ]
    for e in equipment:
        db.add(Equipment(id=e[0], name=e[1], type=e[2], status=e[3], location=e[4], assigned_to_patient_id=e[5]))

    hospitals = [
        ("H-001", "City General Hospital", "MG Road, Central District", 1.6, 72, 24, 18, 4.5, 82, "moderate"),
        ("H-002", "Metro Care Medical Center", "Sector 12, Near Metro Station", 3.4, 88, 9, 35, 4.1, 54, "high"),
        ("H-003", "Eastside Emergency Clinic", "Riverside Avenue", 5.0, 45, 38, 12, 4.8, 41, "low"),
    ]
    for h in hospitals:
        db.add(
            Hospital(
                id=h[0],
                name=h[1],
                address=h[2],
                distance_km=h[3],
                occupancy_pct=h[4],
                available_beds=h[5],
                average_wait_minutes=h[6],
                user_rating=h[7],
                review_count=h[8],
                status=h[9],
            )
        )

    reviews = [
        ("R-001", "H-001", "Sakshi", 70, 5, "Quick admission and friendly staff. Emergency room felt organized.", "2026-06-04T09:44:00Z"),
        ("R-002", "H-002", "Manish", 90, 4, "Long wait, but the doctors were very attentive once called.", "2026-06-04T10:10:00Z"),
    ]
    for r in reviews:
        db.add(
            HospitalReview(
                id=r[0],
                hospital_id=r[1],
                reporter_name=r[2],
                reported_occupancy=r[3],
                rating=r[4],
                comments=r[5],
                created_at=parse_dt(r[6]),
            )
        )

    hourly = [
        ("06:00", 3, 8), ("07:00", 7, 12), ("08:00", 14, 18), ("09:00", 22, 28),
        ("10:00", 31, 32), ("11:00", 28, 26), ("12:00", 19, 20), ("13:00", 15, 16),
        ("14:00", 21, 22), ("15:00", 26, 30), ("16:00", 18, 24), ("17:00", 12, 14),
    ]
    for h in hourly:
        db.add(HourlyLoad(hour=h[0], patient_count=h[1], avg_wait_minutes=h[2]))

    audits = [
        ("A-001", "patient_checked_in", "demo-nurse-001", "nurse", "P-001", "Patient Ravi Kumar checked in with chest pain complaint", "2026-06-04T10:15:00Z"),
        ("A-002", "triage_completed", "demo-nurse-001", "nurse", "Q-1001", "Triage score 92 -> Priority: Critical. Immediate attention required.", "2026-06-04T10:18:00Z"),
        ("A-003", "priority_overridden", "demo-nurse-001", "nurse", "Q-1002", "Nurse override: Medium -> High. Patient showing signs of dehydration.", "2026-06-04T10:25:00Z"),
        ("A-004", "doctor_assigned", "demo-admin-001", "admin", "Q-1004", "Dr. Anand Mehta assigned to Meera Patel (anaphylaxis)", "2026-06-04T10:37:00Z"),
        ("A-005", "bed_assigned", "demo-admin-001", "admin", "Q-1004", "Emergency Bay E-1 assigned to Meera Patel", "2026-06-04T10:37:30Z"),
        ("A-006", "equipment_assigned", "demo-nurse-001", "nurse", "P-008", "Ventilator A assigned to Lakshmi Devi (DKA)", "2026-06-04T09:52:00Z"),
        ("A-007", "patient_registered", "demo-patient-001", "patient", "P-010", "New patient Kavita Singh self-registered via kiosk", "2026-06-04T10:58:00Z"),
        ("A-008", "patient_discharged", "demo-doctor-001", "doctor", "P-011", "Patient Arun Nath discharged after wound treatment", "2026-06-04T09:30:00Z"),
    ]
    for a in audits:
        db.add(
            AuditEntry(
                id=a[0],
                action=a[1],
                performed_by=a[2],
                performed_by_role=a[3],
                target_id=a[4],
                details=a[5],
                timestamp=parse_dt(a[6]),
            )
        )

    await db.commit()

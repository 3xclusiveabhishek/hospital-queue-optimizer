from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user, require_roles
from app.database import get_db
from app.models import Bed, Doctor, Equipment, QueueTicket, User
from app.schemas import AssignBedRequest, AssignDoctorRequest, BedOut, DoctorOut, EquipmentOut, ResourceSnapshot
from app.services.audit_service import log_audit
from app.services.resource_service import build_snapshot

router = APIRouter(prefix="/resources", tags=["resources"])


@router.get("/snapshot", response_model=ResourceSnapshot)
async def snapshot(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    return await build_snapshot(db)


@router.get("/doctors", response_model=list[DoctorOut])
async def list_doctors(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(Doctor))
    return [DoctorOut.model_validate(d) for d in result.scalars().all()]


@router.get("/beds", response_model=list[BedOut])
async def list_beds(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(Bed))
    return [BedOut.model_validate(b) for b in result.scalars().all()]


@router.get("/equipment", response_model=list[EquipmentOut])
async def list_equipment(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(Equipment))
    return [EquipmentOut.model_validate(e) for e in result.scalars().all()]


@router.post("/assign-doctor")
async def assign_doctor(
    body: AssignDoctorRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_roles("nurse", "doctor", "admin")),
):
    ticket_result = await db.execute(select(QueueTicket).where(QueueTicket.id == body.ticket_id))
    ticket = ticket_result.scalar_one_or_none()
    if not ticket:
        raise HTTPException(404, "Ticket not found")

    doctor_result = await db.execute(select(Doctor).where(Doctor.id == body.doctor_id))
    doctor = doctor_result.scalar_one_or_none()
    if not doctor:
        raise HTTPException(404, "Doctor not found")
    if doctor.status != "available":
        raise HTTPException(400, "Doctor is not available")

    doctor.status = "occupied"
    doctor.current_patient_id = ticket.patient_id
    doctor.active_tickets += 1
    ticket.assigned_doctor_id = body.doctor_id
    ticket.status = "assigned"
    ticket.assigned_at = datetime.now(UTC)

    await log_audit(
        db,
        action="doctor_assigned",
        user=user,
        target_id=body.ticket_id,
        details=f"{doctor.name} assigned to {ticket.patient_name}",
    )
    await db.commit()


@router.post("/assign-bed")
async def assign_bed(
    body: AssignBedRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_roles("nurse", "doctor", "admin")),
):
    ticket_result = await db.execute(select(QueueTicket).where(QueueTicket.id == body.ticket_id))
    ticket = ticket_result.scalar_one_or_none()
    if not ticket:
        raise HTTPException(404, "Ticket not found")

    bed_result = await db.execute(select(Bed).where(Bed.id == body.bed_id))
    bed = bed_result.scalar_one_or_none()
    if not bed:
        raise HTTPException(404, "Bed not found")
    if bed.status != "available":
        raise HTTPException(400, "Bed is not available")

    bed.status = "occupied"
    bed.current_patient_id = ticket.patient_id
    ticket.assigned_bed_id = body.bed_id
    if ticket.status == "assigned":
        ticket.status = "in_treatment"
    else:
        ticket.status = "assigned"
    ticket.assigned_at = datetime.now(UTC)

    await log_audit(
        db,
        action="bed_assigned",
        user=user,
        target_id=body.ticket_id,
        details=f"{bed.ward} {bed.bed_number} assigned to {ticket.patient_name}",
    )
    await db.commit()

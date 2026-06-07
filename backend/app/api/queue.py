from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.database import get_db
from app.models import QueueTicket, User
from app.schemas import QueueTicketCreate, QueueTicketOut, QueueTicketUpdate
from app.services.audit_service import log_audit
from app.services.queue_service import get_next_token, new_ticket_id, recalculate_positions

router = APIRouter(prefix="/queue", tags=["queue"])


@router.get("", response_model=list[QueueTicketOut])
async def list_queue(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    result = await db.execute(select(QueueTicket).order_by(QueueTicket.token_number))
    return [QueueTicketOut.model_validate(t) for t in result.scalars().all()]


@router.get("/{ticket_id}", response_model=QueueTicketOut)
async def get_ticket(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    result = await db.execute(select(QueueTicket).where(QueueTicket.id == ticket_id))
    ticket = result.scalar_one_or_none()
    if not ticket:
        raise HTTPException(404, "Ticket not found")
    return QueueTicketOut.model_validate(ticket)


@router.post("", response_model=QueueTicketOut)
async def create_ticket(
    body: QueueTicketCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    now = datetime.now(UTC)
    token = body.token_number or await get_next_token(db)
    ticket = QueueTicket(
        id=new_ticket_id(),
        patient_id=body.patient_id,
        patient_name=body.patient_name,
        token_number=token,
        priority=body.priority,
        status=body.status,
        symptoms=body.symptoms,
        estimated_wait_minutes=body.estimated_wait_minutes or 0,
        queue_position=0,
        triage_score=body.triage_score,
        assigned_doctor_id=body.assigned_doctor_id,
        assigned_bed_id=body.assigned_bed_id,
        checked_in_at=now,
    )
    db.add(ticket)
    await log_audit(
        db,
        action="patient_checked_in",
        user=user,
        target_id=ticket.patient_id,
        details=f"Patient {body.patient_name} checked in — token #{token}",
    )
    await db.commit()
    await recalculate_positions(db)
    await db.refresh(ticket)
    return QueueTicketOut.model_validate(ticket)


@router.put("/{ticket_id}", response_model=QueueTicketOut)
async def update_ticket(
    ticket_id: str,
    body: QueueTicketUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(select(QueueTicket).where(QueueTicket.id == ticket_id))
    ticket = result.scalar_one_or_none()
    if not ticket:
        raise HTTPException(404, "Ticket not found")

    updates = body.model_dump(exclude_unset=True)
    old_priority = ticket.priority
    for key, value in updates.items():
        setattr(ticket, key, value)

    if "priority" in updates and updates["priority"] != old_priority:
        await log_audit(
            db,
            action="priority_overridden",
            user=user,
            target_id=ticket_id,
            details=f"Priority changed: {old_priority} -> {updates['priority']}",
        )
    if updates.get("status") == "discharged":
        ticket.completed_at = datetime.now(UTC)
        await log_audit(
            db,
            action="patient_discharged",
            user=user,
            target_id=ticket.patient_id,
            details=f"Patient {ticket.patient_name} discharged",
        )

    await db.commit()
    await recalculate_positions(db)
    await db.refresh(ticket)
    return QueueTicketOut.model_validate(ticket)

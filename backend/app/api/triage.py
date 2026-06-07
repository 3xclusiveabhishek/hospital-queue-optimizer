from datetime import UTC, datetime

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import require_roles
from app.database import get_db
from app.models import QueueTicket, TriageAssessment, User
from app.schemas import TriageCreate, TriageOut
from app.services.audit_service import log_audit
from app.services.queue_service import get_next_token, new_ticket_id, recalculate_positions
from app.services.triage_engine import compute_triage_score, estimate_wait_minutes, score_to_priority

router = APIRouter(prefix="/triage", tags=["triage"])


@router.post("", response_model=TriageOut)
async def submit_triage(
    body: TriageCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_roles("nurse", "doctor", "admin")),
):
    now = body.assessed_at or datetime.now(UTC)
    computed = body.computed_score or compute_triage_score(body.vital_signs, body.symptoms)
    suggested = body.suggested_priority or score_to_priority(computed)
    final_priority = body.final_priority or suggested

    patient_id = body.patient_id or f"P-NEW-{int(now.timestamp() * 1000)}"
    patient_name = body.patient_name or "New Patient"

    if body.ticket_id and body.ticket_id.strip():
        from sqlalchemy import select

        result = await db.execute(select(QueueTicket).where(QueueTicket.id == body.ticket_id))
        ticket = result.scalar_one_or_none()
        if ticket:
            ticket.priority = final_priority
            ticket.triage_score = computed
            ticket.status = "triaged"
            ticket.triaged_at = now
            ticket_id = ticket.id
        else:
            ticket_id = body.ticket_id
    else:
        token = await get_next_token(db)
        ticket = QueueTicket(
            id=new_ticket_id(),
            patient_id=patient_id,
            patient_name=patient_name,
            token_number=token,
            priority=final_priority,
            status="triaged",
            symptoms=body.chief_complaint,
            estimated_wait_minutes=estimate_wait_minutes(final_priority, 0),
            queue_position=0,
            triage_score=computed,
            checked_in_at=now,
            triaged_at=now,
        )
        db.add(ticket)
        ticket_id = ticket.id

    assessment = TriageAssessment(
        id=f"TR-{int(now.timestamp() * 1000)}",
        ticket_id=ticket_id,
        patient_id=patient_id,
        symptoms=[s.model_dump(by_alias=True) for s in body.symptoms],
        vital_signs=body.vital_signs.model_dump(by_alias=True),
        chief_complaint=body.chief_complaint,
        computed_score=computed,
        suggested_priority=suggested,
        final_priority=final_priority,
        nurse_override=body.nurse_override,
        nurse_override_reason=body.nurse_override_reason,
        nurse_id=body.nurse_id,
        assessed_at=now,
        ai_suggestion=body.ai_suggestion,
        ai_confidence=body.ai_confidence,
    )
    db.add(assessment)

    details = f"Triage score {computed} -> Priority: {final_priority.capitalize()}"
    if body.nurse_override:
        details += f" (nurse override from {suggested})"
    await log_audit(db, action="triage_completed", user=user, target_id=ticket_id, details=details)

    await db.commit()
    await recalculate_positions(db)
    await db.refresh(assessment)
    return TriageOut.model_validate(assessment)

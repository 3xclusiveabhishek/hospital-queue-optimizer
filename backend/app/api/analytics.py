from datetime import UTC, datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from fastapi import APIRouter, Depends

from app.core.deps import get_current_user
from app.database import get_db
from app.models import AuditEntry, Bed, HourlyLoad, QueueTicket, User
from app.schemas import AuditEntryOut, DashboardMetrics, HourlyLoadOut

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary", response_model=DashboardMetrics)
async def summary(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    tickets = list((await db.execute(select(QueueTicket))).scalars().all())
    beds = list((await db.execute(select(Bed))).scalars().all())

    active = [t for t in tickets if t.status in ("waiting", "in_triage", "triaged", "assigned", "in_treatment")]
    critical = [t for t in active if t.priority == "critical"]
    waits = [t.estimated_wait_minutes for t in active if t.estimated_wait_minutes > 0]
    avg_wait = round(sum(waits) / len(waits)) if waits else 0

    triaged = [t for t in tickets if t.triaged_at]
    within_10 = 0
    for t in triaged:
        if t.triaged_at and t.checked_in_at:
            delta = (t.triaged_at - t.checked_in_at).total_seconds() / 60
            if delta <= 10:
                within_10 += 1
    triage_pct = round(within_10 / len(triaged) * 100) if triaged else 0

    triage_times = []
    for t in triaged:
        if t.triaged_at and t.checked_in_at:
            triage_times.append((t.triaged_at - t.checked_in_at).total_seconds() / 60)
    avg_triage = round(sum(triage_times) / len(triage_times)) if triage_times else 0

    occupied_beds = sum(1 for b in beds if b.status == "occupied")
    occupancy = round(occupied_beds / len(beds) * 100) if beds else 0

    today = datetime.now(UTC).date()
    seen_today = sum(
        1
        for t in tickets
        if t.completed_at and t.completed_at.date() == today
    ) + len([t for t in tickets if t.status == "discharged"])

    return DashboardMetrics(
        active_queue=len(active),
        avg_wait_minutes=avg_wait,
        occupancy_percentage=occupancy,
        triage_within_10_minutes_percentage=triage_pct,
        patients_seen_today=max(seen_today, len(tickets) - len(active)),
        critical_cases_active=len(critical),
        avg_triage_time_minutes=avg_triage,
        bed_turnover_rate=3.2,
    )


@router.get("/audit", response_model=list[AuditEntryOut])
async def audit_log(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(AuditEntry).order_by(AuditEntry.timestamp.desc()))
    return [AuditEntryOut.model_validate(e) for e in result.scalars().all()]


@router.get("/hourly-load", response_model=list[HourlyLoadOut])
async def hourly_load(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(HourlyLoad).order_by(HourlyLoad.id))
    return [HourlyLoadOut.model_validate(h) for h in result.scalars().all()]

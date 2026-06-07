from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import QueueTicket
from app.services.triage_engine import estimate_wait_minutes

PRIORITY_ORDER = {"critical": 0, "high": 1, "medium": 2, "low": 3}
ACTIVE_STATUSES = {"waiting", "in_triage", "triaged", "assigned", "in_treatment"}


async def get_next_token(db: AsyncSession) -> int:
    result = await db.execute(select(QueueTicket.token_number).order_by(QueueTicket.token_number.desc()))
    last = result.scalar_one_or_none()
    return (last or 41) + 1


async def recalculate_positions(db: AsyncSession) -> None:
    result = await db.execute(select(QueueTicket))
    tickets = list(result.scalars().all())
    waiting = [
        t
        for t in tickets
        if t.status in ("waiting", "in_triage", "triaged")
    ]
    waiting.sort(key=lambda t: (PRIORITY_ORDER.get(t.priority, 9), t.checked_in_at))
    for idx, ticket in enumerate(waiting, start=1):
        ticket.queue_position = idx
        ahead = idx - 1
        ticket.estimated_wait_minutes = estimate_wait_minutes(ticket.priority, ahead)
    for ticket in tickets:
        if ticket.status not in ("waiting", "in_triage", "triaged"):
            ticket.queue_position = 0
            if ticket.status in ("assigned", "in_treatment"):
                ticket.estimated_wait_minutes = 0
    await db.commit()


def new_ticket_id() -> str:
    return f"Q-{int(datetime.now(UTC).timestamp() * 1000)}"

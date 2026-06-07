from datetime import UTC, datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.models import AuditEntry, User


async def log_audit(
    db: AsyncSession,
    *,
    action: str,
    user: User,
    target_id: str,
    details: str,
) -> AuditEntry:
    entry = AuditEntry(
        id=f"A-{int(datetime.now(UTC).timestamp() * 1000)}",
        action=action,
        performed_by=user.id,
        performed_by_role=user.role,
        target_id=target_id,
        details=details,
        timestamp=datetime.now(UTC),
    )
    db.add(entry)
    await db.flush()
    return entry

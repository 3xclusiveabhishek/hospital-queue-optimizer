from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Bed, Doctor, Equipment
from app.schemas import ResourceSnapshot


async def build_snapshot(db: AsyncSession) -> ResourceSnapshot:
    doctors = list((await db.execute(select(Doctor))).scalars().all())
    beds = list((await db.execute(select(Bed))).scalars().all())
    equipment = list((await db.execute(select(Equipment))).scalars().all())

    icu_beds = [b for b in beds if b.type == "icu"]
    emergency_beds = [b for b in beds if b.type == "emergency"]
    ventilators = [e for e in equipment if e.type == "ventilator"]

    return ResourceSnapshot(
        available_doctors=sum(1 for d in doctors if d.status == "available"),
        total_doctors=len(doctors),
        available_beds=sum(1 for b in beds if b.status == "available"),
        total_beds=len(beds),
        available_ventilators=sum(1 for v in ventilators if v.status == "available"),
        total_ventilators=len(ventilators),
        icu_occupancy=round(
            sum(1 for b in icu_beds if b.status == "occupied") / len(icu_beds) * 100
        )
        if icu_beds
        else 0,
        emergency_occupancy=round(
            sum(1 for b in emergency_beds if b.status == "occupied") / len(emergency_beds) * 100
        )
        if emergency_beds
        else 0,
    )

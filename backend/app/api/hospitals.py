from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.database import get_db
from app.models import Hospital, HospitalReview, User
from app.schemas import HospitalOut, HospitalReviewCreate, HospitalReviewOut

router = APIRouter(prefix="/hospitals", tags=["hospitals"])


@router.get("", response_model=list[HospitalOut])
async def list_hospitals(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(Hospital))
    return [HospitalOut.model_validate(h) for h in result.scalars().all()]


@router.get("/reviews", response_model=list[HospitalReviewOut])
async def list_reviews(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(HospitalReview).order_by(HospitalReview.created_at.desc()))
    return [HospitalReviewOut.model_validate(r) for r in result.scalars().all()]


@router.post("/reviews", response_model=HospitalReviewOut)
async def submit_review(
    body: HospitalReviewCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    result = await db.execute(select(Hospital).where(Hospital.id == body.hospital_id))
    hospital = result.scalar_one_or_none()
    if not hospital:
        raise HTTPException(404, "Hospital not found")

    now = datetime.now(UTC)
    review = HospitalReview(
        id=f"R-{int(now.timestamp() * 1000)}",
        hospital_id=body.hospital_id,
        reporter_name=body.reporter_name,
        reported_occupancy=body.reported_occupancy,
        rating=body.rating,
        comments=body.comments,
        created_at=now,
    )
    db.add(review)

    hospital.occupancy_pct = body.reported_occupancy
    hospital.available_beds = max(0, round((100 - body.reported_occupancy) / 100 * 32))
    hospital.review_count += 1
    hospital.status = (
        "high" if body.reported_occupancy >= 85 else "moderate" if body.reported_occupancy >= 60 else "low"
    )
    ratings = [body.rating]
    hospital.user_rating = round(sum(ratings) / len(ratings), 1)

    await db.commit()
    await db.refresh(review)
    return HospitalReviewOut.model_validate(review)

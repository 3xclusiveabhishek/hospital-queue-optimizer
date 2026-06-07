from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.database import get_db
from app.models import Patient, User
from app.schemas import (
    LoginRequest,
    LoginResponse,
    PatientOut,
    PatientRegisterRequest,
    RefreshRequest,
    TokenResponse,
    UserOut,
)
from app.services.audit_service import log_audit

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse)
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")
    token = create_access_token(user.id)
    return LoginResponse(user=UserOut.model_validate(user), token=token)


@router.post("/register", response_model=PatientOut)
async def register(body: PatientRegisterRequest, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Email already registered")

    now = datetime.now(UTC)
    user_id = f"U-{int(now.timestamp() * 1000)}"
    patient_id = f"P-{int(now.timestamp() * 1000)}"

    user = User(
        id=user_id,
        name=body.name,
        email=body.email,
        phone=body.phone,
        role="patient",
        password_hash=hash_password(body.password),
        created_at=now,
    )
    patient = Patient(
        id=patient_id,
        user_id=user_id,
        name=body.name,
        age=body.age,
        gender=body.gender,
        phone=body.phone,
        id_number=body.id_number,
        blood_group=body.blood_group,
        emergency_contact=body.emergency_contact.model_dump(by_alias=True),
        medical_history=body.medical_history.model_dump(by_alias=True),
        current_medications=body.current_medications,
        allergies=body.allergies,
        registered_at=now,
    )
    db.add(user)
    db.add(patient)
    await log_audit(
        db,
        action="patient_registered",
        user=user,
        target_id=patient_id,
        details=f"New patient {body.name} self-registered",
    )
    await db.commit()
    await db.refresh(patient)
    return PatientOut.model_validate(patient)


@router.post("/refresh", response_model=TokenResponse)
async def refresh(body: RefreshRequest, db: AsyncSession = Depends(get_db)):
    from app.core.security import decode_token

    user_id = decode_token(body.token)
    if not user_id:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid token")
    result = await db.execute(select(User).where(User.id == user_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "User not found")
    return TokenResponse(token=create_access_token(user_id))


@router.get("/me", response_model=UserOut)
async def me(user: User = Depends(get_current_user)):
    return UserOut.model_validate(user)

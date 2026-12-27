from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from backend.auth import (
    create_access_token,
    get_current_user,
    hash_password,
    require_roles,
    verify_password,
)
from backend.database import get_db
from backend.models import User
from backend.schemas import LoginRequest, LoginResponse, UserCreate, UserSummary

router = APIRouter(prefix="/api/auth", tags=["Auth"])


def _serialize_user(user: User) -> UserSummary:
    return UserSummary(
        id=user.id,
        email=user.email,
        username=user.username,
        full_name=user.full_name,
        full_name_bn=user.full_name_bn,
        role=user.role,
        phone=user.phone,
        is_active=user.is_active,
        teacher_id=user.teacher_profile.id if user.teacher_profile else None,
        student_id=user.student_profile.id if user.student_profile else None,
    )


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    ident = payload.identifier.strip().lower()
    user = (
        db.query(User)
        .filter(
            or_(User.email == ident, User.username == ident),
            User.is_active.is_(True),
        )
        .first()
    )
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email/username or password",
        )
    token = create_access_token(user)
    return LoginResponse(access_token=token, user=_serialize_user(user))


@router.get("/me", response_model=UserSummary)
def get_me(current_user: User = Depends(get_current_user)):
    return _serialize_user(current_user)


@router.get("/users")
def list_users(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    users = db.query(User).order_by(User.id.desc()).all()
    return [_serialize_user(u) for u in users]


@router.post("/users")
def create_user(
    payload: UserCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    if payload.role not in {"principal", "admin", "teacher", "student"}:
        raise HTTPException(status_code=400, detail="Invalid role specified")
    existing = (
        db.query(User)
        .filter(or_(User.email == payload.email.lower(), User.username == payload.username.lower()))
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Email or username already exists")
    user = User(
        email=payload.email.lower(),
        username=payload.username.lower(),
        full_name=payload.full_name,
        full_name_bn=payload.full_name_bn,
        role=payload.role,
        phone=payload.phone,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return _serialize_user(user)

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.auth import require_roles
from backend.config import settings as app_config
from backend.database import get_db
from backend.models import SchoolSettings, User
from backend.schemas import SchoolSettingsUpdate

router = APIRouter(prefix="/api/settings", tags=["Settings"])


def _serialize_settings(row: SchoolSettings) -> dict:
    return {
        "id": row.id,
        "name_en": row.name_en,
        "name_bn": row.name_bn,
        "tagline_en": row.tagline_en,
        "tagline_bn": row.tagline_bn,
        "address_en": row.address_en,
        "address_bn": row.address_bn,
        "phone": row.phone,
        "email": row.email,
        "website": row.website,
        "eiin": row.eiin,
        "established_year": row.established_year,
        "academic_year": row.academic_year,
        "currency_symbol": row.currency_symbol,
        "logo_url": row.logo_url,
        "primary_color": row.primary_color,
        "default_monthly_fee": row.default_monthly_fee,
        "principal_name_en": row.principal_name_en,
        "principal_name_bn": row.principal_name_bn,
        "storage_mode": "ephemeral_sqlite" if app_config.IS_EPHEMERAL_VERCEL_SQLITE else ("sqlite" if app_config.IS_SQLITE else "postgresql"),
        "payment_mode": app_config.PAYMENT_MODE,
    }


@router.get("")
def get_school_settings(db: Session = Depends(get_db)):
    row = db.query(SchoolSettings).first()
    if not row:
        row = SchoolSettings()
        db.add(row)
        db.commit()
        db.refresh(row)
    return _serialize_settings(row)


@router.put("")
def update_school_settings(
    payload: SchoolSettingsUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    row = db.query(SchoolSettings).first()
    if not row:
        row = SchoolSettings()
        db.add(row)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        if value is not None:
            setattr(row, field, value)
    db.commit()
    db.refresh(row)
    return _serialize_settings(row)

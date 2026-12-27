from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.auth import get_current_user, require_roles
from backend.database import get_db
from backend.models import SchoolClass, Student, Teacher, User
from backend.schemas import ClassCreate, ClassUpdate

router = APIRouter(prefix="/api/classes", tags=["Classes"])


def _serialize_class(c: SchoolClass, db: Session) -> dict:
    student_count = db.query(Student).filter(Student.class_id == c.id).count()
    teacher = db.query(Teacher).filter(Teacher.id == c.class_teacher_id).first() if c.class_teacher_id else None
    return {
        "id": c.id,
        "name_en": c.name_en,
        "name_bn": c.name_bn,
        "section": c.section,
        "room_no": c.room_no,
        "monthly_fee": c.monthly_fee,
        "class_teacher_id": c.class_teacher_id,
        "class_teacher_name": teacher.full_name if teacher else None,
        "class_teacher_name_bn": teacher.full_name_bn if teacher else None,
        "student_count": student_count,
    }


@router.get("")
def list_classes(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    classes = db.query(SchoolClass).order_by(SchoolClass.id.asc()).all()
    return [_serialize_class(c, db) for c in classes]


@router.post("")
def create_class(
    payload: ClassCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    row = SchoolClass(**payload.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return _serialize_class(row, db)


@router.put("/{class_id}")
def update_class(
    class_id: int,
    payload: ClassUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    row = db.query(SchoolClass).filter(SchoolClass.id == class_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Class not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(row, k, v)
    db.commit()
    db.refresh(row)
    return _serialize_class(row, db)


@router.delete("/{class_id}")
def delete_class(
    class_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    row = db.query(SchoolClass).filter(SchoolClass.id == class_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Class not found")
    db.delete(row)
    db.commit()
    return {"ok": True}

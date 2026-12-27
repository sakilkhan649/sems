import secrets
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.auth import get_current_user, require_roles
from backend.database import get_db
from backend.models import SchoolClass, Teacher, TeacherActivityLog, User
from backend.schemas import TeacherCreate

router = APIRouter(prefix="/api/teachers", tags=["Teachers"])


@router.get("")
def list_teachers(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    teachers = db.query(Teacher).order_by(Teacher.id.asc()).all()
    results = []
    for t in teachers:
        classes = db.query(SchoolClass).filter(SchoolClass.class_teacher_id == t.id).all()
        recent_logs = (
            db.query(TeacherActivityLog)
            .filter(TeacherActivityLog.teacher_id == t.id)
            .order_by(TeacherActivityLog.created_at.desc())
            .limit(3)
            .all()
        )
        results.append(
            {
                "id": t.id,
                "employee_code": t.employee_code,
                "full_name": t.full_name,
                "full_name_bn": t.full_name_bn,
                "designation": t.designation,
                "subject": t.subject,
                "qualification": t.qualification,
                "phone": t.phone,
                "email": t.email,
                "salary": t.salary,
                "joining_date": t.joining_date.isoformat() if t.joining_date else None,
                "status": t.status,
                "assigned_classes": [f"{c.name_en} ({c.section})" for c in classes],
                "recent_activity_count": len(recent_logs),
                "last_activity": recent_logs[0].action if recent_logs else "No recent log",
            }
        )
    return results


@router.post("")
def create_teacher(
    payload: TeacherCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    code = payload.employee_code or f"TCH-{secrets.randbelow(800) + 200}"
    if db.query(Teacher).filter(Teacher.employee_code == code).first():
        raise HTTPException(status_code=409, detail="Employee code already exists")
    row = Teacher(
        employee_code=code,
        full_name=payload.full_name,
        full_name_bn=payload.full_name_bn,
        designation=payload.designation,
        subject=payload.subject,
        qualification=payload.qualification,
        phone=payload.phone,
        email=payload.email,
        salary=payload.salary,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "employee_code": row.employee_code, "full_name": row.full_name}


@router.delete("/{teacher_id}")
def delete_teacher(
    teacher_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    row = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Teacher not found")
    db.delete(row)
    db.commit()
    return {"ok": True}


@router.get("/activity-logs")
def get_activity_logs(
    limit: int = 20,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin", "teacher")),
):
    logs = (
        db.query(TeacherActivityLog)
        .order_by(TeacherActivityLog.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": l.id,
            "teacher_name": l.teacher_name,
            "action": l.action,
            "details": l.details,
            "created_at": l.created_at.isoformat(),
        }
        for l in logs
    ]

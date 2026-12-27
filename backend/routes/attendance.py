from datetime import date, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.auth import get_current_user, require_roles
from backend.database import get_db
from backend.models import Attendance, Student, TeacherActivityLog, User
from backend.schemas import BulkAttendanceRequest

router = APIRouter(prefix="/api/attendance", tags=["Attendance"])


@router.get("")
def get_attendance_sheet(
    class_id: int = Query(...),
    target_date: Optional[date] = Query(default=None, alias="date"),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin", "teacher")),
):
    d = target_date or date.today()
    students = (
        db.query(Student)
        .filter(Student.class_id == class_id, Student.status == "active")
        .order_by(Student.roll_number.asc())
        .all()
    )
    existing = (
        db.query(Attendance)
        .filter(Attendance.class_id == class_id, Attendance.date == d)
        .all()
    )
    att_map = {a.student_id: a for a in existing}

    rows = []
    for s in students:
        rec = att_map.get(s.id)
        rows.append(
            {
                "student_id": s.id,
                "student_code": s.student_code,
                "roll_number": s.roll_number,
                "full_name": s.full_name,
                "full_name_bn": s.full_name_bn,
                "status": rec.status if rec else "present",
                "remarks": rec.remarks if rec and rec.remarks else "",
                "is_marked": rec is not None,
            }
        )
    return {
        "class_id": class_id,
        "date": d.isoformat(),
        "already_marked": len(existing) > 0,
        "records": rows,
    }


@router.post("/bulk")
def save_bulk_attendance(
    payload: BulkAttendanceRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("principal", "admin", "teacher")),
):
    saved_count = 0
    for item in payload.records:
        if item.status not in {"present", "absent", "late", "leave"}:
            continue
        existing = (
            db.query(Attendance)
            .filter(
                Attendance.student_id == item.student_id,
                Attendance.date == payload.date,
            )
            .first()
        )
        if existing:
            existing.status = item.status
            existing.remarks = item.remarks or ""
            existing.class_id = payload.class_id
            existing.marked_by_id = current_user.id
        else:
            db.add(
                Attendance(
                    student_id=item.student_id,
                    class_id=payload.class_id,
                    date=payload.date,
                    status=item.status,
                    remarks=item.remarks or "",
                    marked_by_id=current_user.id,
                )
            )
        saved_count += 1

    teacher = current_user.teacher_profile
    db.add(
        TeacherActivityLog(
            teacher_id=teacher.id if teacher else None,
            teacher_name=current_user.full_name,
            action="Attendance Marked",
            details=f"Recorded attendance for {saved_count} students on {payload.date.isoformat()}.",
        )
    )
    db.commit()
    return {"ok": True, "saved_count": saved_count, "date": payload.date.isoformat()}


@router.get("/summary")
def attendance_summary(
    days: int = Query(default=7, ge=1, le=30),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    today = date.today()
    trend = []
    for offset in range(days - 1, -1, -1):
        d = today - timedelta(days=offset)
        recs = db.query(Attendance).filter(Attendance.date == d).all()
        total = len(recs)
        present = sum(1 for r in recs if r.status in ("present", "late"))
        absent = sum(1 for r in recs if r.status == "absent")
        late = sum(1 for r in recs if r.status == "late")
        rate = round((present / total) * 100, 1) if total > 0 else 0.0
        trend.append(
            {
                "date": d.isoformat(),
                "label": d.strftime("%b %d"),
                "present": present,
                "absent": absent,
                "late": late,
                "total": total,
                "rate": rate,
            }
        )
    return {"days": days, "trend": trend}

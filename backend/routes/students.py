from datetime import datetime
from typing import Optional
import secrets

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from backend.auth import get_current_user, require_roles
from backend.database import get_db
from backend.models import (
    Attendance,
    Exam,
    ExamResult,
    FeeInvoice,
    ProgressUpdate,
    SchoolClass,
    Student,
    Teacher,
    TeacherActivityLog,
    User,
)
from backend.schemas import ProgressCreate, StudentCreate, StudentUpdate

router = APIRouter(prefix="/api/students", tags=["Students"])


def _serialize_student(s: Student, db: Session) -> dict:
    cls = db.query(SchoolClass).filter(SchoolClass.id == s.class_id).first() if s.class_id else None
    total_att = db.query(Attendance).filter(Attendance.student_id == s.id).count()
    present_att = (
        db.query(Attendance)
        .filter(Attendance.student_id == s.id, Attendance.status.in_(["present", "late"]))
        .count()
    )
    att_pct = round((present_att / total_att) * 100, 1) if total_att > 0 else 100.0
    due_invoices = (
        db.query(FeeInvoice)
        .filter(FeeInvoice.student_id == s.id, FeeInvoice.status == "unpaid")
        .all()
    )
    due_amount = sum(inv.amount for inv in due_invoices)
    return {
        "id": s.id,
        "student_code": s.student_code,
        "roll_number": s.roll_number,
        "full_name": s.full_name,
        "full_name_bn": s.full_name_bn,
        "gender": s.gender,
        "date_of_birth": s.date_of_birth.isoformat() if s.date_of_birth else None,
        "blood_group": s.blood_group,
        "class_id": s.class_id,
        "class_name_en": cls.name_en if cls else "Unassigned",
        "class_name_bn": cls.name_bn if cls else "অনির্ধারিত",
        "section": cls.section if cls else "-",
        "guardian_name": s.guardian_name,
        "guardian_phone": s.guardian_phone,
        "address": s.address,
        "admission_date": s.admission_date.isoformat() if s.admission_date else None,
        "academic_status": s.academic_status,
        "progress_note": s.progress_note or "",
        "status": s.status,
        "attendance_rate": att_pct,
        "due_amount": due_amount,
    }


@router.get("")
def list_students(
    class_id: Optional[int] = Query(default=None),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Student)
    if current_user.role == "student" and current_user.student_profile:
        query = query.filter(Student.id == current_user.student_profile.id)
    if class_id:
        query = query.filter(Student.class_id == class_id)
    if search and search.strip():
        like = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Student.full_name.ilike(like),
                Student.full_name_bn.ilike(like),
                Student.student_code.ilike(like),
                Student.guardian_name.ilike(like),
            )
        )
    students = query.order_by(Student.class_id.asc(), Student.roll_number.asc()).all()
    return [_serialize_student(s, db) for s in students]


@router.get("/{student_id}")
def get_student_profile(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role == "student":
        if not current_user.student_profile or current_user.student_profile.id != student_id:
            raise HTTPException(status_code=403, detail="You can only view your own profile")

    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    base = _serialize_student(student, db)
    att_rows = (
        db.query(Attendance)
        .filter(Attendance.student_id == student_id)
        .order_by(Attendance.date.desc())
        .limit(30)
        .all()
    )
    att_summary = {
        "present": sum(1 for a in att_rows if a.status == "present"),
        "absent": sum(1 for a in att_rows if a.status == "absent"),
        "late": sum(1 for a in att_rows if a.status == "late"),
        "leave": sum(1 for a in att_rows if a.status == "leave"),
    }

    # Group exam results by exam
    res_rows = (
        db.query(ExamResult)
        .filter(ExamResult.student_id == student_id)
        .order_by(ExamResult.exam_id.desc(), ExamResult.subject.asc())
        .all()
    )
    exam_groups: dict[int, dict] = {}
    for r in res_rows:
        if r.exam_id not in exam_groups:
            ex = db.query(Exam).filter(Exam.id == r.exam_id).first()
            exam_groups[r.exam_id] = {
                "exam_id": r.exam_id,
                "exam_name_en": ex.name_en if ex else "Exam",
                "exam_name_bn": ex.name_bn if ex else "পরীক্ষা",
                "term": ex.term if ex else "",
                "exam_date": ex.exam_date.isoformat() if ex and ex.exam_date else None,
                "subjects": [],
                "gpa": 0.0,
                "average_marks": 0.0,
            }
        exam_groups[r.exam_id]["subjects"].append(
            {
                "id": r.id,
                "subject": r.subject,
                "marks_obtained": r.marks_obtained,
                "total_marks": r.total_marks,
                "grade": r.grade,
                "gpa": r.gpa,
                "remarks": r.remarks or "",
            }
        )
    for grp in exam_groups.values():
        subs = grp["subjects"]
        if subs:
            if any(x["grade"] == "F" for x in subs):
                grp["gpa"] = 0.0
            else:
                grp["gpa"] = round(sum(x["gpa"] for x in subs) / len(subs), 2)
            grp["average_marks"] = round(sum(x["marks_obtained"] for x in subs) / len(subs), 1)

    invoices = (
        db.query(FeeInvoice)
        .filter(FeeInvoice.student_id == student_id)
        .order_by(FeeInvoice.due_date.desc())
        .all()
    )
    serialized_invoices = []
    for inv in invoices:
        serialized_invoices.append(
            {
                "id": inv.id,
                "invoice_no": inv.invoice_no,
                "title_en": inv.title_en,
                "title_bn": inv.title_bn,
                "fee_type": inv.fee_type,
                "month_label": inv.month_label,
                "amount": inv.amount,
                "due_date": inv.due_date.isoformat(),
                "status": inv.status,
                "payment": (
                    {
                        "receipt_no": inv.payment.receipt_no,
                        "transaction_id": inv.payment.transaction_id,
                        "method": inv.payment.method,
                        "payer_phone": inv.payment.payer_phone,
                        "paid_at": inv.payment.paid_at.isoformat(),
                    }
                    if inv.payment
                    else None
                ),
            }
        )

    progress_rows = (
        db.query(ProgressUpdate)
        .filter(ProgressUpdate.student_id == student_id)
        .order_by(ProgressUpdate.created_at.desc())
        .all()
    )

    return {
        **base,
        "attendance_summary": att_summary,
        "attendance_records": [
            {
                "id": a.id,
                "date": a.date.isoformat(),
                "status": a.status,
                "remarks": a.remarks or "",
            }
            for a in att_rows
        ],
        "exam_reports": list(exam_groups.values()),
        "invoices": serialized_invoices,
        "progress_updates": [
            {
                "id": p.id,
                "author_name": p.author_name,
                "category": p.category,
                "rating": p.rating,
                "note": p.note,
                "created_at": p.created_at.isoformat(),
            }
            for p in progress_rows
        ],
    }


@router.post("")
def create_student(
    payload: StudentCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    code = payload.student_code or f"SIS-{datetime.utcnow().year}-{secrets.randbelow(900) + 100}"
    if db.query(Student).filter(Student.student_code == code).first():
        raise HTTPException(status_code=409, detail="Student code already exists")
    row = Student(
        student_code=code,
        roll_number=payload.roll_number,
        full_name=payload.full_name,
        full_name_bn=payload.full_name_bn,
        gender=payload.gender,
        date_of_birth=payload.date_of_birth,
        blood_group=payload.blood_group,
        class_id=payload.class_id,
        guardian_name=payload.guardian_name,
        guardian_phone=payload.guardian_phone,
        address=payload.address,
        academic_status=payload.academic_status,
        progress_note=payload.progress_note or "",
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _serialize_student(row, db)


@router.put("/{student_id}")
def update_student(
    student_id: int,
    payload: StudentUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin", "teacher")),
):
    row = db.query(Student).filter(Student.id == student_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Student not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(row, k, v)
    db.commit()
    db.refresh(row)
    return _serialize_student(row, db)


@router.delete("/{student_id}")
def delete_student(
    student_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    row = db.query(Student).filter(Student.id == student_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Student not found")
    db.delete(row)
    db.commit()
    return {"ok": True}


@router.post("/{student_id}/progress")
def add_progress_update(
    student_id: int,
    payload: ProgressCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("principal", "admin", "teacher")),
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    teacher = current_user.teacher_profile
    entry = ProgressUpdate(
        student_id=student.id,
        teacher_id=teacher.id if teacher else None,
        author_name=current_user.full_name,
        category=payload.category,
        rating=payload.rating,
        note=payload.note,
    )
    student.progress_note = payload.note
    if payload.academic_status:
        student.academic_status = payload.academic_status
    db.add(entry)
    db.add(
        TeacherActivityLog(
            teacher_id=teacher.id if teacher else None,
            teacher_name=current_user.full_name,
            action="Progress Note Added",
            details=f"Updated progress for {student.full_name} ({payload.category}).",
        )
    )
    db.commit()
    db.refresh(entry)
    return {
        "id": entry.id,
        "author_name": entry.author_name,
        "category": entry.category,
        "rating": entry.rating,
        "note": entry.note,
        "created_at": entry.created_at.isoformat(),
    }

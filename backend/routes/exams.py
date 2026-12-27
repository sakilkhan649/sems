from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from backend.auth import calculate_grade_and_gpa, get_current_user, require_roles
from backend.database import get_db
from backend.models import Exam, ExamResult, SchoolClass, Student, TeacherActivityLog, User
from backend.schemas import BulkMarksRequest, ExamCreate

router = APIRouter(prefix="/api/exams", tags=["Exams"])


@router.get("")
def list_exams(
    class_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(Exam)
    if class_id:
        query = query.filter(Exam.class_id == class_id)
    exams = query.order_by(Exam.exam_date.desc(), Exam.id.desc()).all()
    out = []
    for e in exams:
        cls = db.query(SchoolClass).filter(SchoolClass.id == e.class_id).first() if e.class_id else None
        result_count = db.query(ExamResult).filter(ExamResult.exam_id == e.id).count()
        out.append(
            {
                "id": e.id,
                "name_en": e.name_en,
                "name_bn": e.name_bn,
                "term": e.term,
                "academic_year": e.academic_year,
                "class_id": e.class_id,
                "class_name_en": cls.name_en if cls else "All Classes",
                "class_name_bn": cls.name_bn if cls else "সকল শ্রেণি",
                "exam_date": e.exam_date.isoformat() if e.exam_date else None,
                "is_published": e.is_published,
                "result_count": result_count,
            }
        )
    return out


@router.post("")
def create_exam(
    payload: ExamCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin", "teacher")),
):
    exam = Exam(
        name_en=payload.name_en,
        name_bn=payload.name_bn,
        term=payload.term,
        academic_year=payload.academic_year,
        class_id=payload.class_id,
        exam_date=payload.exam_date or date.today(),
    )
    db.add(exam)
    db.commit()
    db.refresh(exam)
    return {"id": exam.id, "name_en": exam.name_en, "name_bn": exam.name_bn}


@router.get("/{exam_id}/results")
def get_exam_results(
    exam_id: int,
    subject: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    query = db.query(ExamResult).filter(ExamResult.exam_id == exam_id)
    if current_user.role == "student" and current_user.student_profile:
        query = query.filter(ExamResult.student_id == current_user.student_profile.id)
    if subject:
        query = query.filter(ExamResult.subject == subject)
    rows = query.order_by(ExamResult.student_id.asc(), ExamResult.subject.asc()).all()

    student_map: dict[int, dict] = {}
    for r in rows:
        if r.student_id not in student_map:
            s = db.query(Student).filter(Student.id == r.student_id).first()
            student_map[r.student_id] = {
                "student_id": r.student_id,
                "student_code": s.student_code if s else "",
                "roll_number": s.roll_number if s else 0,
                "full_name": s.full_name if s else "Unknown",
                "full_name_bn": s.full_name_bn if s else "",
                "subjects": [],
                "total_obtained": 0.0,
                "total_possible": 0.0,
                "gpa": 0.0,
                "final_grade": "F",
            }
        student_map[r.student_id]["subjects"].append(
            {
                "subject": r.subject,
                "marks_obtained": r.marks_obtained,
                "total_marks": r.total_marks,
                "grade": r.grade,
                "gpa": r.gpa,
                "remarks": r.remarks or "",
            }
        )
        student_map[r.student_id]["total_obtained"] += r.marks_obtained
        student_map[r.student_id]["total_possible"] += r.total_marks

    for st in student_map.values():
        subs = st["subjects"]
        if subs:
            if any(x["grade"] == "F" for x in subs):
                st["gpa"] = 0.0
                st["final_grade"] = "F"
            else:
                avg_gpa = round(sum(x["gpa"] for x in subs) / len(subs), 2)
                st["gpa"] = avg_gpa
                if avg_gpa >= 5.0:
                    st["final_grade"] = "A+"
                elif avg_gpa >= 4.0:
                    st["final_grade"] = "A"
                elif avg_gpa >= 3.5:
                    st["final_grade"] = "A-"
                elif avg_gpa >= 3.0:
                    st["final_grade"] = "B"
                elif avg_gpa >= 2.0:
                    st["final_grade"] = "C"
                else:
                    st["final_grade"] = "D"

    students_list = sorted(student_map.values(), key=lambda x: (-x["gpa"], -x["total_obtained"]))
    all_subjects = sorted(
        {
            r.subject
            for r in db.query(ExamResult.subject).filter(ExamResult.exam_id == exam_id).distinct().all()
        }
    )

    return {
        "exam": {
            "id": exam.id,
            "name_en": exam.name_en,
            "name_bn": exam.name_bn,
            "term": exam.term,
            "class_id": exam.class_id,
            "exam_date": exam.exam_date.isoformat() if exam.exam_date else None,
        },
        "subjects": all_subjects,
        "results": students_list,
    }


@router.post("/marks/bulk")
def save_bulk_marks(
    payload: BulkMarksRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("principal", "admin", "teacher")),
):
    exam = db.query(Exam).filter(Exam.id == payload.exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    saved = 0
    for item in payload.entries:
        grade, gpa = calculate_grade_and_gpa(item.marks_obtained, item.total_marks)
        existing = (
            db.query(ExamResult)
            .filter(
                ExamResult.exam_id == payload.exam_id,
                ExamResult.student_id == item.student_id,
                ExamResult.subject == payload.subject.strip(),
            )
            .first()
        )
        if existing:
            existing.marks_obtained = item.marks_obtained
            existing.total_marks = item.total_marks
            existing.grade = grade
            existing.gpa = gpa
            existing.remarks = item.remarks or ""
            existing.entered_by_id = current_user.id
        else:
            db.add(
                ExamResult(
                    exam_id=payload.exam_id,
                    student_id=item.student_id,
                    subject=payload.subject.strip(),
                    marks_obtained=item.marks_obtained,
                    total_marks=item.total_marks,
                    grade=grade,
                    gpa=gpa,
                    remarks=item.remarks or "",
                    entered_by_id=current_user.id,
                )
            )
        saved += 1

    teacher = current_user.teacher_profile
    db.add(
        TeacherActivityLog(
            teacher_id=teacher.id if teacher else None,
            teacher_name=current_user.full_name,
            action="Marks Updated",
            details=f"Saved {saved} scores for {payload.subject} ({exam.name_en}).",
        )
    )
    db.commit()
    return {"ok": True, "saved_count": saved}

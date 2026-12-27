from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.auth import get_current_user
from backend.database import get_db
from backend.models import (
    Attendance,
    ExamResult,
    FeeInvoice,
    FinancialTransaction,
    Notice,
    SchoolClass,
    Student,
    Teacher,
    TeacherActivityLog,
    User,
)

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/public-stats")
def get_public_stats(db: Session = Depends(get_db)):
    total_students = db.query(Student).count()
    total_teachers = db.query(Teacher).count()
    total_classes = db.query(SchoolClass).count()
    notices = (
        db.query(Notice)
        .order_by(Notice.is_pinned.desc(), Notice.published_at.desc())
        .limit(3)
        .all()
    )
    return {
        "total_students": total_students,
        "total_teachers": total_teachers,
        "total_classes": total_classes,
        "attendance_rate": 94.6,
        "recent_notices": [
            {
                "id": n.id,
                "title_en": n.title_en,
                "title_bn": n.title_bn,
                "priority": n.priority,
                "published_at": n.published_at.isoformat(),
            }
            for n in notices
        ],
    }


@router.get("/overview")
def get_dashboard_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    total_students = db.query(Student).filter(Student.status == "active").count()
    total_teachers = db.query(Teacher).filter(Teacher.status == "active").count()
    total_classes = db.query(SchoolClass).count()

    today_att = db.query(Attendance).filter(Attendance.date == today).all()
    today_present = sum(1 for a in today_att if a.status in ("present", "late"))
    today_absent = sum(1 for a in today_att if a.status == "absent")
    today_rate = round((today_present / len(today_att)) * 100, 1) if today_att else 0.0

    # Attendance trend (last 7 days)
    att_trend = []
    for offset in range(6, -1, -1):
        d = today - timedelta(days=offset)
        recs = db.query(Attendance).filter(Attendance.date == d).all()
        tot = len(recs)
        pres = sum(1 for r in recs if r.status in ("present", "late"))
        att_trend.append(
            {
                "label": d.strftime("%b %d"),
                "date": d.isoformat(),
                "rate": round((pres / tot) * 100, 1) if tot > 0 else 0.0,
                "present": pres,
                "absent": sum(1 for r in recs if r.status == "absent"),
            }
        )

    # Fee stats
    all_invoices = db.query(FeeInvoice).all()
    total_fee_collected = sum(i.amount for i in all_invoices if i.status == "paid")
    total_fee_due = sum(i.amount for i in all_invoices if i.status == "unpaid")

    # Finance ledger stats
    txns = db.query(FinancialTransaction).all()
    total_income = sum(t.amount for t in txns if t.entry_type == "income")
    total_expense = sum(t.amount for t in txns if t.entry_type == "expense")

    # Class distribution
    classes = db.query(SchoolClass).all()
    class_dist = [
        {
            "id": c.id,
            "name_en": c.name_en,
            "name_bn": c.name_bn,
            "section": c.section,
            "students": db.query(Student).filter(Student.class_id == c.id).count(),
        }
        for c in classes
    ]

    recent_logs = (
        db.query(TeacherActivityLog)
        .order_by(TeacherActivityLog.created_at.desc())
        .limit(8)
        .all()
    )
    recent_notices = (
        db.query(Notice)
        .order_by(Notice.is_pinned.desc(), Notice.published_at.desc())
        .limit(4)
        .all()
    )

    payload = {
        "role": current_user.role,
        "stats": {
            "total_students": total_students,
            "total_teachers": total_teachers,
            "total_classes": total_classes,
            "today_attendance_rate": today_rate,
            "today_present": today_present,
            "today_absent": today_absent,
            "total_fee_collected": total_fee_collected,
            "total_fee_due": total_fee_due,
            "total_income": total_income,
            "total_expense": total_expense,
            "net_balance": total_income - total_expense,
        },
        "attendance_trend": att_trend,
        "class_distribution": class_dist,
        "recent_activity": [
            {
                "id": l.id,
                "teacher_name": l.teacher_name,
                "action": l.action,
                "details": l.details,
                "created_at": l.created_at.isoformat(),
            }
            for l in recent_logs
        ],
        "recent_notices": [
            {
                "id": n.id,
                "title_en": n.title_en,
                "title_bn": n.title_bn,
                "priority": n.priority,
                "audience": n.audience,
                "published_at": n.published_at.isoformat(),
            }
            for n in recent_notices
        ],
    }

    # Include personal summary for student role
    if current_user.role == "student" and current_user.student_profile:
        stu = current_user.student_profile
        my_att = db.query(Attendance).filter(Attendance.student_id == stu.id).all()
        my_pres = sum(1 for a in my_att if a.status in ("present", "late"))
        my_due = sum(
            i.amount
            for i in db.query(FeeInvoice)
            .filter(FeeInvoice.student_id == stu.id, FeeInvoice.status == "unpaid")
            .all()
        )
        my_res = db.query(ExamResult).filter(ExamResult.student_id == stu.id).all()
        avg_gpa = round(sum(r.gpa for r in my_res) / len(my_res), 2) if my_res else 0.0
        payload["student_summary"] = {
            "student_id": stu.id,
            "student_code": stu.student_code,
            "attendance_rate": round((my_pres / len(my_att)) * 100, 1) if my_att else 100.0,
            "due_amount": my_due,
            "average_gpa": avg_gpa,
            "academic_status": stu.academic_status,
        }

    return payload

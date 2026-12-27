from datetime import date, datetime
import secrets
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from backend.auth import get_current_user, require_roles
from backend.database import get_db
from backend.models import (
    FeeInvoice,
    FinancialTransaction,
    Payment,
    SchoolClass,
    Student,
    User,
)
from backend.payments import SUPPORTED_METHODS, process_online_payment
from backend.schemas import BulkInvoiceRequest, InvoiceCreate, PayInvoiceRequest

router = APIRouter(prefix="/api/fees", tags=["Fees & Payments"])


def _serialize_invoice(inv: FeeInvoice, db: Session) -> dict:
    stu = db.query(Student).filter(Student.id == inv.student_id).first()
    cls = db.query(SchoolClass).filter(SchoolClass.id == stu.class_id).first() if stu and stu.class_id else None
    return {
        "id": inv.id,
        "invoice_no": inv.invoice_no,
        "student_id": inv.student_id,
        "student_code": stu.student_code if stu else "",
        "student_name": stu.full_name if stu else "Unknown",
        "student_name_bn": stu.full_name_bn if stu else "",
        "guardian_name": stu.guardian_name if stu else "",
        "guardian_phone": stu.guardian_phone if stu else "",
        "class_name_en": cls.name_en if cls else "-",
        "class_name_bn": cls.name_bn if cls else "-",
        "roll_number": stu.roll_number if stu else 0,
        "title_en": inv.title_en,
        "title_bn": inv.title_bn,
        "fee_type": inv.fee_type,
        "month_label": inv.month_label,
        "amount": inv.amount,
        "due_date": inv.due_date.isoformat(),
        "status": inv.status,
        "created_at": inv.created_at.isoformat() if inv.created_at else None,
        "payment": (
            {
                "id": inv.payment.id,
                "receipt_no": inv.payment.receipt_no,
                "transaction_id": inv.payment.transaction_id,
                "amount": inv.payment.amount,
                "method": inv.payment.method,
                "payer_phone": inv.payment.payer_phone,
                "gateway_mode": inv.payment.gateway_mode,
                "paid_at": inv.payment.paid_at.isoformat(),
            }
            if inv.payment
            else None
        ),
    }


@router.get("/methods")
def get_payment_methods():
    return [
        {"id": key, "label": val["label"], "color": val["color"]}
        for key, val in SUPPORTED_METHODS.items()
    ]


@router.get("/invoices")
def list_invoices(
    status: Optional[str] = Query(default=None),
    student_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(FeeInvoice)
    if current_user.role == "student" and current_user.student_profile:
        query = query.filter(FeeInvoice.student_id == current_user.student_profile.id)
    elif student_id:
        query = query.filter(FeeInvoice.student_id == student_id)
    if status in {"paid", "unpaid"}:
        query = query.filter(FeeInvoice.status == status)
    invoices = query.order_by(FeeInvoice.status.desc(), FeeInvoice.due_date.desc(), FeeInvoice.id.desc()).all()
    items = [_serialize_invoice(inv, db) for inv in invoices]
    total_paid = sum(i["amount"] for i in items if i["status"] == "paid")
    total_due = sum(i["amount"] for i in items if i["status"] == "unpaid")
    return {
        "summary": {
            "total_invoices": len(items),
            "paid_count": sum(1 for i in items if i["status"] == "paid"),
            "unpaid_count": sum(1 for i in items if i["status"] == "unpaid"),
            "total_collected": total_paid,
            "total_due": total_due,
        },
        "invoices": items,
    }


@router.post("/invoices")
def create_invoice(
    payload: InvoiceCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    inv_no = f"INV-{datetime.utcnow().strftime('%Y%m')}-{secrets.randbelow(9000) + 1000}"
    inv = FeeInvoice(
        invoice_no=inv_no,
        student_id=student.id,
        title_en=payload.title_en,
        title_bn=payload.title_bn,
        fee_type=payload.fee_type,
        month_label=payload.month_label,
        amount=payload.amount,
        due_date=payload.due_date,
        status="unpaid",
    )
    db.add(inv)
    db.commit()
    db.refresh(inv)
    return _serialize_invoice(inv, db)


@router.post("/invoices/bulk-generate")
def bulk_generate_invoices(
    payload: BulkInvoiceRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    cls = db.query(SchoolClass).filter(SchoolClass.id == payload.class_id).first()
    if not cls:
        raise HTTPException(status_code=404, detail="Class not found")
    students = (
        db.query(Student)
        .filter(Student.class_id == payload.class_id, Student.status == "active")
        .all()
    )
    amt = payload.amount if payload.amount and payload.amount > 0 else cls.monthly_fee
    created = 0
    for stu in students:
        inv_no = f"INV-{datetime.utcnow().strftime('%Y%m')}-{stu.id}-{secrets.randbelow(900) + 100}"
        db.add(
            FeeInvoice(
                invoice_no=inv_no,
                student_id=stu.id,
                title_en=payload.title_en,
                title_bn=payload.title_bn,
                fee_type=payload.fee_type,
                month_label=payload.month_label,
                amount=amt,
                due_date=payload.due_date,
                status="unpaid",
            )
        )
        created += 1
    db.commit()
    return {"ok": True, "created_count": created, "amount_per_student": amt}


@router.post("/invoices/{invoice_id}/pay")
def pay_invoice(
    invoice_id: int,
    payload: PayInvoiceRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    inv = db.query(FeeInvoice).filter(FeeInvoice.id == invoice_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")

    if current_user.role == "student":
        if not current_user.student_profile or inv.student_id != current_user.student_profile.id:
            raise HTTPException(status_code=403, detail="Cannot pay another student's invoice")

    if inv.status == "paid" and inv.payment:
        return {"ok": True, "message": "Invoice already paid", "invoice": _serialize_invoice(inv, db)}

    try:
        tx = process_online_payment(
            invoice_no=inv.invoice_no,
            amount=inv.amount,
            method=payload.method,
            payer_phone=payload.payer_phone,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    payment = Payment(
        receipt_no=tx["receipt_no"],
        transaction_id=tx["transaction_id"],
        invoice_id=inv.id,
        student_id=inv.student_id,
        amount=inv.amount,
        method=tx["method"],
        payer_phone=tx["payer_phone"],
        gateway_mode=tx["gateway_mode"],
        paid_at=tx["paid_at"],
    )
    inv.status = "paid"
    db.add(payment)

    # Automatically post income to the Principal's Income-Expense Ledger
    stu = db.query(Student).filter(Student.id == inv.student_id).first()
    db.add(
        FinancialTransaction(
            entry_type="income",
            category=f"{inv.fee_type.title()} Fees",
            description=f"{inv.title_en} — {stu.full_name if stu else 'Student'} ({tx['method'].upper()})",
            amount=inv.amount,
            reference_no=tx["receipt_no"],
            entry_date=date.today(),
            recorded_by="Auto Payment System",
        )
    )
    db.commit()
    db.refresh(inv)
    return {
        "ok": True,
        "message": "Payment successful! Digital receipt generated.",
        "invoice": _serialize_invoice(inv, db),
    }


@router.get("/receipts/{receipt_no}")
def get_receipt(
    receipt_no: str,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    payment = db.query(Payment).filter(Payment.receipt_no == receipt_no).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Receipt not found")
    inv = db.query(FeeInvoice).filter(FeeInvoice.id == payment.invoice_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Related invoice not found")
    return _serialize_invoice(inv, db)

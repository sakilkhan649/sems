from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from backend.auth import require_roles
from backend.database import get_db
from backend.models import FinancialTransaction, User
from backend.schemas import FinanceEntryCreate

router = APIRouter(prefix="/api/finance", tags=["Finance"])


@router.get("/summary")
def get_finance_summary(
    entry_type: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    all_entries = (
        db.query(FinancialTransaction)
        .order_by(FinancialTransaction.entry_date.desc(), FinancialTransaction.id.desc())
        .all()
    )
    total_income = sum(e.amount for e in all_entries if e.entry_type == "income")
    total_expense = sum(e.amount for e in all_entries if e.entry_type == "expense")
    net_balance = total_income - total_expense

    income_by_cat: dict[str, float] = {}
    expense_by_cat: dict[str, float] = {}
    for e in all_entries:
        if e.entry_type == "income":
            income_by_cat[e.category] = income_by_cat.get(e.category, 0.0) + e.amount
        else:
            expense_by_cat[e.category] = expense_by_cat.get(e.category, 0.0) + e.amount

    filtered = [
        e for e in all_entries if not entry_type or e.entry_type == entry_type
    ]
    return {
        "total_income": total_income,
        "total_expense": total_expense,
        "net_balance": net_balance,
        "income_breakdown": [{"category": k, "amount": v} for k, v in income_by_cat.items()],
        "expense_breakdown": [{"category": k, "amount": v} for k, v in expense_by_cat.items()],
        "entries": [
            {
                "id": e.id,
                "entry_type": e.entry_type,
                "category": e.category,
                "description": e.description,
                "amount": e.amount,
                "reference_no": e.reference_no or "",
                "entry_date": e.entry_date.isoformat(),
                "recorded_by": e.recorded_by,
            }
            for e in filtered
        ],
    }


@router.post("/entries")
def create_finance_entry(
    payload: FinanceEntryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("principal", "admin")),
):
    if payload.entry_type not in {"income", "expense"}:
        raise HTTPException(status_code=400, detail="entry_type must be income or expense")
    row = FinancialTransaction(
        entry_type=payload.entry_type,
        category=payload.category,
        description=payload.description,
        amount=payload.amount,
        reference_no=payload.reference_no or f"LED-{payload.entry_type[:3].upper()}",
        entry_date=payload.entry_date or date.today(),
        recorded_by=current_user.full_name,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {
        "id": row.id,
        "entry_type": row.entry_type,
        "category": row.category,
        "description": row.description,
        "amount": row.amount,
        "entry_date": row.entry_date.isoformat(),
    }


@router.delete("/entries/{entry_id}")
def delete_finance_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    row = db.query(FinancialTransaction).filter(FinancialTransaction.id == entry_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(row)
    db.commit()
    return {"ok": True}

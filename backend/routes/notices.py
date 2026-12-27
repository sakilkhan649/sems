from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.auth import get_current_user, require_roles
from backend.database import get_db
from backend.models import Notice, User
from backend.schemas import NoticeCreate

router = APIRouter(prefix="/api/notices", tags=["Notices"])


@router.get("")
def list_notices(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    notices = (
        db.query(Notice)
        .order_by(Notice.is_pinned.desc(), Notice.published_at.desc())
        .all()
    )
    return [
        {
            "id": n.id,
            "title_en": n.title_en,
            "title_bn": n.title_bn,
            "content_en": n.content_en,
            "content_bn": n.content_bn,
            "audience": n.audience,
            "priority": n.priority,
            "author_name": n.author_name,
            "is_pinned": n.is_pinned,
            "published_at": n.published_at.isoformat(),
        }
        for n in notices
    ]


@router.post("")
def create_notice(
    payload: NoticeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("principal", "admin", "teacher")),
):
    row = Notice(
        title_en=payload.title_en,
        title_bn=payload.title_bn,
        content_en=payload.content_en,
        content_bn=payload.content_bn,
        audience=payload.audience,
        priority=payload.priority,
        is_pinned=payload.is_pinned,
        author_name=current_user.full_name,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "title_en": row.title_en, "title_bn": row.title_bn}


@router.delete("/{notice_id}")
def delete_notice(
    notice_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("principal", "admin")),
):
    row = db.query(Notice).filter(Notice.id == notice_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Notice not found")
    db.delete(row)
    db.commit()
    return {"ok": True}

from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.config import settings
from backend.database import Base, SessionLocal, engine
from backend.routes import (
    attendance,
    auth,
    classes,
    dashboard,
    exams,
    fees,
    finance,
    notices,
    settings as school_settings,
    students,
    teachers,
)
from backend.seed import seed_database

import utils.transport
import utils.session
logger = logging.getLogger("sems")


def init_db_and_seed() -> None:
    try:
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        try:
            seed_database(db)
        finally:
            db.close()
    except Exception as exc:
        logger.warning("Database initialization warning: %s", exc)


# Ensure tables exist even if ASGI host skips lifespan (safe for serverless cold starts)
init_db_and_seed()


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db_and_seed()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

allow_origins = settings.ALLOWED_ORIGINS or ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=allow_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(school_settings.router)
app.include_router(classes.router)
app.include_router(students.router)
app.include_router(teachers.router)
app.include_router(attendance.router)
app.include_router(exams.router)
app.include_router(fees.router)
app.include_router(finance.router)
app.include_router(notices.router)
app.include_router(dashboard.router)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "database": "sqlite" if settings.IS_SQLITE else "postgresql",
        "ephemeral_demo_db": settings.IS_EPHEMERAL_VERCEL_SQLITE,
        "payment_mode": settings.PAYMENT_MODE,
    }

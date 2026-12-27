import os


def _resolve_database_url() -> str:
    raw_url = os.getenv("DATABASE_URL", "").strip()
    if raw_url:
        # Normalize legacy Heroku/Vercel Postgres prefix for SQLAlchemy 2.x
        if raw_url.startswith("postgres://"):
            return raw_url.replace("postgres://", "postgresql://", 1)
        return raw_url

    # Vercel serverless filesystem is read-only except /tmp
    if os.getenv("VERCEL") or os.getenv("AWS_LAMBDA_FUNCTION_NAME"):
        return "sqlite:////tmp/sems.db"

    # Local zero-config SQLite database stored at project root
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    db_path = os.path.join(root_dir, "sems.db").replace("\\", "/")
    return f"sqlite:///{db_path}"


class Settings:
    PROJECT_NAME: str = "Smart Education Management System (SEMS)"
    VERSION: str = "1.0.0"
    DATABASE_URL: str = _resolve_database_url()
    IS_SQLITE: bool = DATABASE_URL.startswith("sqlite")
    IS_EPHEMERAL_VERCEL_SQLITE: bool = bool(
        (os.getenv("VERCEL") or os.getenv("AWS_LAMBDA_FUNCTION_NAME"))
        and not os.getenv("DATABASE_URL", "").strip()
    )
    SECRET_KEY: str = os.getenv(
        "SECRET_KEY", "sems-shaheen-islamic-school-dev-secret-change-in-production"
    )
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
        os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440")
    )
    ALLOWED_ORIGINS: list[str] = [
        o.strip()
        for o in os.getenv("ALLOWED_ORIGINS", "*").split(",")
        if o.strip()
    ]
    PAYMENT_MODE: str = os.getenv("PAYMENT_MODE", "demo").lower()
    SSLCOMMERZ_STORE_ID: str = os.getenv("SSLCOMMERZ_STORE_ID", "")
    SSLCOMMERZ_STORE_PASSWORD: str = os.getenv("SSLCOMMERZ_STORE_PASSWORD", "")
    SSLCOMMERZ_IS_LIVE: bool = os.getenv("SSLCOMMERZ_IS_LIVE", "false").lower() == "true"


settings = Settings()

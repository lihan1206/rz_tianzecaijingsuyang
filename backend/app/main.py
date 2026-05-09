import logging
import time

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import OperationalError

from app.api import auth, quiz, admin, content
from app.core.config import settings
from app.core.logging import configure_logging
from app.db.session import Base, engine, SessionLocal
from app.services.seed import seed_database

configure_logging()
logger = logging.getLogger(__name__)

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.api_prefix)
app.include_router(quiz.router, prefix=settings.api_prefix)
app.include_router(admin.router, prefix=settings.api_prefix)
app.include_router(content.router, prefix=settings.api_prefix)


def wait_for_database(max_retries: int = 20, interval_seconds: int = 2) -> None:
    for attempt in range(1, max_retries + 1):
        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))
            logger.info("数据库连接就绪")
            return
        except OperationalError:
            logger.warning("数据库未就绪，正在重试 (%s/%s)", attempt, max_retries)
            time.sleep(interval_seconds)

    raise RuntimeError("数据库长时间未就绪，服务启动失败")


def ensure_schema_compatibility() -> None:
    with engine.begin() as connection:
        connection.execute(text("ALTER TABLE users ALTER COLUMN email DROP NOT NULL"))
        connection.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20)"))
        connection.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS ix_users_phone ON users (phone)"))


@app.on_event("startup")
def on_startup() -> None:
    wait_for_database()
    Base.metadata.create_all(bind=engine)
    ensure_schema_compatibility()
    with SessionLocal() as db:
        seed_database(db)
    logger.info("服务启动完成")


@app.get("/")
def root():
    return {"message": "天择财经素养测评系统后端运行中"}

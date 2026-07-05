"""
Database Connection Architecture.
Establishes the generic sqlite connection constraints via SQLAlchemy.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from .core.config import settings

# Thread configuration is required for SQLite since FastAPI routes run multithreaded natively
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(settings.DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """
    Dependency Generator for FastAPI Routes.
    Yields a SQLAlchemy SessionLocal for handling CRUD mechanics, and guarantees
    that the session is properly closed after the request wraps up. 
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

"""
Main Entry point for the FastAPI Backend.
Handles application lifecycle, CORS configuration, database seeding, and router integrations.
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, SessionLocal, engine
from .models import User
from .routers import chat


def seed_default_users():
    """
    Seed Default Users Matrix.
    Automatically populates the `users` SQLite table with 5 placeholder user accounts
    if the database is currently empty. This allows seamless user-selection on the frontend.
    """
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            for i in range(1, 6):
                db.add(User(label=f"User {i}"))
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    FastAPI Lifespan Context Manager.
    Executes startup logic (like creating database tables and seeding users) before the server starts receiving requests,
    and handles cleanup when the server shuts down.
    """
    # Create all database schemas defined in SQLAlchemy Base metadata
    Base.metadata.create_all(bind=engine)
    seed_default_users()
    yield


# Initialize the main FastAPI application instance
app = FastAPI(title="Chatbot API", version="1.0.0", lifespan=lifespan)

# Add Cross-Origin Resource Sharing (CORS) Middleware
# This allows the React Frontend (running on localhost:5173 or 3000) to communicate with this backend securely
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount the chat routes under the main application router
app.include_router(chat.router)


@app.get("/health")
def health():
    """
    Basic health check endpoint.
    Used by infrastructure or orchestration tools to verify the backend is running perfectly.
    """
    return {"status": "ok"}

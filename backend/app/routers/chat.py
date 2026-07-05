import json
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func as sql_func

from ..database import SessionLocal, get_db
from ..models import Conversation, Message, User
from ..schemas import (
    ChatRequest,
    ConversationSummary,
    CreateUserRequest,
    MessageResponse,
    UserResponse,
)
from ..services.groq_service import stream_chat

router = APIRouter(prefix="/chat", tags=["chat"])


# ── User endpoints ──────────────────────────────────────────────────────────


@router.get("/users", response_model=List[UserResponse])
def list_users(db: Session = Depends(get_db)):
    """
    Fetch all users in the system.
    Returns the user data and calculates their current total number of active conversations.
    """
    users = db.query(User).order_by(User.id).all()
    result = []
    for u in users:
        conv_count = (
            db.query(Conversation).filter(Conversation.user_id == u.id).count()
        )
        result.append(
            UserResponse(
                id=u.id,
                label=u.label,
                created_at=u.created_at,
                conversation_count=conv_count,
            )
        )
    return result


@router.post("/users", response_model=UserResponse)
def create_user(payload: CreateUserRequest, db: Session = Depends(get_db)):
    """
    Register a new user profile.
    Checks to ensure the username isn't a duplicate, avoiding SQLAlchemy Integrity errors.
    """
    existing = db.query(User).filter(User.label == payload.label).first()
    if existing:
        raise HTTPException(status_code=409, detail="User already exists")
    user = User(label=payload.label)
    db.add(user)
    db.commit()
    db.refresh(user)
    return UserResponse(
        id=user.id,
        label=user.label,
        created_at=user.created_at,
        conversation_count=0,
    )


# ── Conversation endpoints ──────────────────────────────────────────────────


@router.get("/users/{user_id}/conversations", response_model=List[ConversationSummary])
def list_conversations(user_id: int, db: Session = Depends(get_db)):
    """
    Retrieve conversational history for a specific user.
    Generates a lightweight summary view for rendering on the frontend sidebar, returning
    a truncated preview of the last message sent in each thread.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    conversations = (
        db.query(Conversation)
        .filter(Conversation.user_id == user_id)
        .order_by(Conversation.updated_at.desc())
        .all()
    )
    result = []
    for conv in conversations:
        msg_count = (
            db.query(Message).filter(Message.conversation_id == conv.id).count()
        )
        last_msg = (
            db.query(Message)
            .filter(Message.conversation_id == conv.id)
            .order_by(Message.created_at.desc())
            .first()
        )
        preview = ""
        if last_msg:
            preview = last_msg.content[:80] + ("..." if len(last_msg.content) > 80 else "")

        result.append(
            ConversationSummary(
                id=conv.id,
                title=conv.title or "New Chat",
                created_at=conv.created_at,
                updated_at=conv.updated_at,
                message_count=msg_count,
                last_message_preview=preview,
            )
        )
    return result


# ── Chat streaming ───────────────────────────────────────────────────────────


@router.post("/{session_id}/stream")
def chat_stream(
    session_id: str,
    payload: ChatRequest,
    user_id: int = 0,
    db: Session = Depends(get_db),
):
    """
    Core Server Sent Events (SSE) AI Streaming Endpoint.
    Receives user messages, orchestrates DB history storage, delegates the generation 
    chain to Groq models, and recursively streams chunks back to the client interface seamlessly.
    Automatically assigns a title based on the first message sent in a new session.
    """
    conversation = (
        db.query(Conversation).filter(Conversation.id == session_id).first()
    )

    if not conversation:
        # Create conversation for the user
        conversation = Conversation(id=session_id, user_id=user_id, title="New Chat")
        db.add(conversation)
        db.commit()
        db.refresh(conversation)

    user_msg = Message(
        conversation_id=session_id,
        role="user",
        content=payload.message,
    )
    db.add(user_msg)
    db.commit()

    # Auto-title: use first user message as title if still "New Chat"
    if conversation.title == "New Chat":
        title = payload.message[:50] + ("..." if len(payload.message) > 50 else "")
        conversation.title = title
        db.commit()

    prior_messages = (
        db.query(Message)
        .filter(
            Message.conversation_id == session_id,
            Message.id != user_msg.id,
        )
        .order_by(Message.created_at)
        .all()
    )
    history = [{"role": m.role, "content": m.content} for m in prior_messages]

    full_response: list[str] = []

    def generate():
        try:
            for token in stream_chat(history, payload.message):
                full_response.append(token)
                yield f"data: {json.dumps({'token': token})}\n\n"
        finally:
            save_db = SessionLocal()
            try:
                assistant_msg = Message(
                    conversation_id=session_id,
                    role="assistant",
                    content="".join(full_response),
                )
                save_db.add(assistant_msg)
                save_db.commit()
            finally:
                save_db.close()

        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/{session_id}/history", response_model=List[MessageResponse])
def get_history(session_id: str, db: Session = Depends(get_db)):
    """
    Extract Full Chat Thread Context.
    Retrieves and sequentially lists all historical messages inside a specific conversation instance.
    """
    conversation = (
        db.query(Conversation).filter(Conversation.id == session_id).first()
    )

    if not conversation:
        return []

    return conversation.messages


@router.delete("/{session_id}")
def clear_conversation(session_id: str, db: Session = Depends(get_db)):
    """
    Purge Chat Thread.
    Locates and permanently cascades the deletion of a conversation and all its relational
    linked messages from the SQLite database.
    """
    conversation = (
        db.query(Conversation).filter(Conversation.id == session_id).first()
    )

    if conversation:
        db.delete(conversation)
        db.commit()

    return {"cleared": True}

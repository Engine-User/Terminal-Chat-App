"""
SQLAlchemy Database Models.
Defines the Object-Relational Mapping (ORM) for the SQLite DB.
Includes User, Conversation, and Message entities.
"""

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from .database import Base


class User(Base):
    """
    User Table Model.
    Represents an individual user profile. Contains a one-to-many relationship with Conversations.
    """
    __tablename__ = "users"


    id = Column(Integer, primary_key=True, index=True)
    label = Column(String, unique=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    conversations = relationship(
        "Conversation",
        back_populates="user",
        order_by="Conversation.created_at.desc()",
        cascade="all, delete",
    )


class Conversation(Base):
    """
    Conversation (Chat Session) Table Model.
    Represents a unique chat session initiated by a User.
    Contains a many-to-one relationship with Users, and a one-to-many relationship with Messages.
    """
    __tablename__ = "conversations"

    id = Column(String(36), primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, default="New Chat")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    user = relationship("User", back_populates="conversations")
    messages = relationship(
        "Message",
        back_populates="conversation",
        order_by="Message.created_at",
        cascade="all, delete",
    )


class Message(Base):
    """
    Message Table Model.
    Represents a single message (either strictly User or Assistant role) within a specific Conversation.
    Contains foreign keys bridging it to exactly one Conversation.
    """
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(String(36), ForeignKey("conversations.id"), nullable=False)
    role = Column(String(20), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    conversation = relationship("Conversation", back_populates="messages")

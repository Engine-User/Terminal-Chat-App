"""
Pydantic Schemas.
Responsible for validation of API structures interacting internally with FastAPI Endpoints.
Guarantees strict type mappings translating JSON payload elements back and forth.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class MessageResponse(BaseModel):
    """Schema representing a single message response mapping to frontend API requests."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    content: str
    created_at: datetime


class ConversationResponse(BaseModel):
    """Schema representing the deep fetched chat details, fully nesting inside it the sequence of inner Messages."""
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    created_at: datetime
    messages: List[MessageResponse] = []


class ConversationSummary(BaseModel):
    """Schema mapping to the user Sidebar summaries without requiring fetching the heavy raw message context."""
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    message_count: int = 0
    last_message_preview: str = ""


class ChatRequest(BaseModel):
    message: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    label: str
    created_at: datetime
    conversation_count: int = 0


class CreateUserRequest(BaseModel):
    label: str

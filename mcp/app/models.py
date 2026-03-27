from __future__ import annotations

from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class GenerateRequest(BaseModel):
    question: str = Field(min_length=1)
    sessionId: Optional[str] = None


class GenerateResponse(BaseModel):
    success: bool
    answer: str
    sessionId: str
    citations: List[Any] = Field(default_factory=list)


class ConversationState(BaseModel):
    required_fields: Dict[str, Any] = Field(default_factory=dict)
    pending_fields: List[str] = Field(default_factory=list)
    quote_payload: Dict[str, Any] = Field(default_factory=dict)
    quote_in_progress: bool = False
    last_user_message: Optional[str] = None

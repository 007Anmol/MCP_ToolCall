from __future__ import annotations

from typing import Dict
from uuid import uuid4

from fastapi import FastAPI

from .config import get_settings
from .models import ConversationState, GenerateRequest, GenerateResponse
from .orchestrator import ChatOrchestrator
from .quote_client import QuoteClient

settings = get_settings()
app = FastAPI(title="MCP Chat Orchestrator", version="0.1.0")

_session_store: Dict[str, ConversationState] = {}
quote_client = QuoteClient(settings)
orchestrator = ChatOrchestrator(quote_client, settings)


@app.get("/health")
async def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.post("/api/rag/generate", response_model=GenerateResponse)
async def generate(request: GenerateRequest) -> GenerateResponse:
    session_id = request.sessionId or str(uuid4())
    state = _session_store.setdefault(session_id, ConversationState())

    result = await orchestrator.handle_message(request.question, session_id, state)

    return GenerateResponse(
        success=True,
        answer=result.answer,
        sessionId=session_id,
        citations=result.citations,
    )

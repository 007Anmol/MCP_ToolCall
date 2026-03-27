# MCP Orchestrator (Python)

This service keeps your existing chat contract and adds MCP-style orchestration:
- Normal questions -> RAG handler (`app/rag.py`)
- Quotation intent -> collects compulsory payload fields, obtains JWT token, calls quotation API

## API Contract

`POST /api/rag/generate`

Request:
```json
{
  "question": "I need a quote",
  "sessionId": "optional-session-id"
}
```

Response:
```json
{
  "success": true,
  "answer": "Assistant text",
  "sessionId": "session-id",
  "citations": []
}
```

## Setup

1. Copy `.env.example` to `.env` and fill real API values.
2. Create a virtual environment and install dependencies:

```bash
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
```

3. Run server:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload
```

Your frontend already points to `http://localhost:8080` by default, so no frontend change is required.

## Where to Customize

- Replace placeholder RAG logic in `app/rag.py` with your KB + LLM code.
- Adjust compulsory quote fields in `app/orchestrator.py`.
- Update auth/token parsing in `app/quote_client.py` if token field is different.
- If the quotation API expects nested payload structure, map `state.quote_payload` before calling `get_quote`.

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any, Dict, List, Tuple

from .config import Settings
from .models import ConversationState
from .quote_client import QuoteApiError, QuoteClient
from .rag import generate_rag_answer


REQUIRED_QUOTE_FIELDS: List[str] = [
    "name",
    "age",
    "city",
    "sum_assured",
    "policy_term_years",
]


@dataclass
class OrchestratorResult:
    answer: str
    citations: List[Any]


class ChatOrchestrator:
    def __init__(self, quote_client: QuoteClient, settings: Settings) -> None:
        self.quote_client = quote_client
        self.settings = settings

    async def handle_message(self, question: str, session_id: str, state: ConversationState) -> OrchestratorResult:
        state.last_user_message = question

        if self._looks_like_quote_intent(question) or state.quote_in_progress:
            return await self._handle_quote_flow(question, session_id, state)

        rag_answer = await generate_rag_answer(question, session_id, self.settings)
        return OrchestratorResult(answer=rag_answer, citations=[])

    def _looks_like_quote_intent(self, text: str) -> bool:
        q = text.lower()
        triggers = [
            "quote", "quotation", "premium", "price", "policy quote", "insurance quote",
            "get a quote", "need a quote", "plan", "compare plans", "which plan",
            "coverage", "sum insured", "sum assured", "calculate", "cost",
            "how much", "what is the cost", "what's the price",
        ]
        return any(word in q for word in triggers)

    def _extract_fields(self, text: str) -> Dict[str, Any]:
        lowered = text.lower()
        fields: Dict[str, Any] = {}

        name_match = re.search(r"(?:my name is|name is|i am)\s+([a-zA-Z ]{2,50})", text, re.IGNORECASE)
        if name_match:
            fields["name"] = " ".join(name_match.group(1).split())

        age_match = re.search(r"\b(?:age\s*[:=]?\s*)?(\d{1,2})\b", lowered)
        if age_match:
            age = int(age_match.group(1))
            if 1 <= age <= 100:
                fields["age"] = age

        city_match = re.search(r"(?:city is|from|city)\s+([a-zA-Z ]{2,40})", text, re.IGNORECASE)
        if city_match:
            fields["city"] = " ".join(city_match.group(1).split())

        sum_match = re.search(r"(?:sum assured|coverage|cover)\s*(?:of|is|=|:)?\s*([\d,]+)", lowered)
        if sum_match:
            fields["sum_assured"] = int(sum_match.group(1).replace(",", ""))

        term_match = re.search(r"(?:term|policy term|tenure)\s*(?:of|is|=|:)?\s*(\d{1,2})", lowered)
        if term_match:
            fields["policy_term_years"] = int(term_match.group(1))

        return fields

    def _missing_fields(self, payload: Dict[str, Any]) -> List[str]:
        return [field for field in REQUIRED_QUOTE_FIELDS if field not in payload or payload[field] in (None, "")]

    def _field_prompt(self, missing: List[str]) -> str:
        pretty = ", ".join(missing)
        return (
            "I can fetch a live quotation, but I still need these compulsory fields: "
            f"{pretty}. Please provide them in one message."
        )

    def _format_quote_response(self, quote_response: Dict[str, Any]) -> str:
        premium = quote_response.get("premium")
        plan_name = quote_response.get("plan_name") or quote_response.get("plan")

        lines = ["Here is your live quotation result:"]
        if plan_name:
            lines.append(f"- Plan: {plan_name}")
        if premium is not None:
            lines.append(f"- Premium: {premium}")

        lines.append("- Raw response payload available for rendering in UI metadata.")
        return "\n".join(lines)

    async def _handle_quote_flow(
        self, question: str, session_id: str, state: ConversationState
    ) -> OrchestratorResult:
        del session_id

        state.quote_in_progress = True
        extracted = self._extract_fields(question)
        state.quote_payload.update(extracted)

        missing = self._missing_fields(state.quote_payload)
        state.pending_fields = missing
        if missing:
            return OrchestratorResult(answer=self._field_prompt(missing), citations=[])

        try:
            quote_response = await self.quote_client.get_quote(state.quote_payload)
        except QuoteApiError as exc:
            return OrchestratorResult(
                answer=(
                    "I collected all compulsory fields, but quotation API call failed. "
                    f"Details: {exc}"
                ),
                citations=[],
            )

        # Reset state after a successful quote so next queries can start fresh.
        state.quote_in_progress = False
        state.pending_fields = []

        answer = self._format_quote_response(quote_response)
        citations: List[Any] = [{"type": "quote_api", "data": quote_response}]
        return OrchestratorResult(answer=answer, citations=citations)

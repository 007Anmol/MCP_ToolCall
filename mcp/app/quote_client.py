from __future__ import annotations

from typing import Any, Dict, Optional

import httpx

from .config import Settings


class QuoteApiError(RuntimeError):
    pass


class QuoteClient:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._cached_token: Optional[str] = None

    async def get_token(self) -> str:
        if self._cached_token:
            return self._cached_token

        if not self.settings.auth_url:
            raise QuoteApiError("AUTH_URL is not configured")

        payload: Dict[str, Any] = {
            "client_id": self.settings.auth_client_id,
            "client_secret": self.settings.auth_client_secret,
        }
        if self.settings.auth_scope:
            payload["scope"] = self.settings.auth_scope
        if self.settings.auth_audience:
            payload["audience"] = self.settings.auth_audience

        async with httpx.AsyncClient(timeout=self.settings.auth_timeout_seconds) as client:
            response = await client.request(
                self.settings.auth_method,
                self.settings.auth_url,
                json=payload,
                headers={"Content-Type": "application/json"},
            )

        if response.status_code >= 400:
            raise QuoteApiError(
                f"Token request failed ({response.status_code}): {response.text[:200]}"
            )

        data = response.json()
        token = (
            data.get("access_token")
            or data.get("token")
            or data.get("jwt")
            or data.get("id_token")
        )
        if not token or not isinstance(token, str):
            raise QuoteApiError("Token response did not include a JWT token field")

        self._cached_token = token
        return token

    async def get_quote(self, quote_payload: Dict[str, Any]) -> Dict[str, Any]:
        if not self.settings.quote_url:
            raise QuoteApiError("QUOTE_URL is not configured")

        token = await self.get_token()
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            **self.settings.quote_static_headers,
        }

        async with httpx.AsyncClient(timeout=self.settings.quote_timeout_seconds) as client:
            response = await client.request(
                self.settings.quote_method,
                self.settings.quote_url,
                json=quote_payload,
                headers=headers,
            )

        if response.status_code >= 400:
            raise QuoteApiError(
                f"Quote request failed ({response.status_code}): {response.text[:300]}"
            )

        content_type = response.headers.get("content-type", "")
        if "application/json" in content_type.lower():
            return response.json()

        return {"raw": response.text}

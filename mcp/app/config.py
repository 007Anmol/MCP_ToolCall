from __future__ import annotations

import json
import os
from dataclasses import dataclass
from typing import Dict

from dotenv import load_dotenv


load_dotenv()


@dataclass(frozen=True)
class Settings:
    host: str
    port: int

    auth_url: str
    auth_method: str
    auth_client_id: str
    auth_client_secret: str
    auth_scope: str
    auth_audience: str
    auth_timeout_seconds: float

    quote_url: str
    quote_method: str
    quote_timeout_seconds: float
    quote_static_headers: Dict[str, str]

    gemini_api_key: str
    gemini_model: str



def _to_float(name: str, default: float) -> float:
    raw = os.getenv(name)
    if not raw:
        return default
    try:
        return float(raw)
    except ValueError:
        return default



def _to_int(name: str, default: int) -> int:
    raw = os.getenv(name)
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError:
        return default



def _parse_json_headers(raw: str) -> Dict[str, str]:
    if not raw.strip():
        return {}
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return {}
    if not isinstance(data, dict):
        return {}
    out: Dict[str, str] = {}
    for key, value in data.items():
        out[str(key)] = str(value)
    return out



def get_settings() -> Settings:
    return Settings(
        host=os.getenv("HOST", "0.0.0.0"),
        port=_to_int("PORT", 8080),
        auth_url=os.getenv("AUTH_URL", ""),
        auth_method=os.getenv("AUTH_METHOD", "POST").upper(),
        auth_client_id=os.getenv("AUTH_CLIENT_ID", ""),
        auth_client_secret=os.getenv("AUTH_CLIENT_SECRET", ""),
        auth_scope=os.getenv("AUTH_SCOPE", ""),
        auth_audience=os.getenv("AUTH_AUDIENCE", ""),
        auth_timeout_seconds=_to_float("AUTH_TIMEOUT_SECONDS", 15.0),
        quote_url=os.getenv("QUOTE_URL", ""),
        quote_method=os.getenv("QUOTE_METHOD", "POST").upper(),
        quote_timeout_seconds=_to_float("QUOTE_TIMEOUT_SECONDS", 20.0),
        quote_static_headers=_parse_json_headers(os.getenv("QUOTE_STATIC_HEADERS", "{}")),
        gemini_api_key=os.getenv("GEMINI_API_KEY", ""),
        gemini_model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
    )

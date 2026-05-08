"""FastAPI server for Project 9 — e-commerce + AI customer support."""
import os
import time
from collections import deque
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

import order_lookup
import product_lookup
import user_lookup
from pipeline import run_pipeline

load_dotenv()

app = FastAPI(title="Project 9 — Customer Support AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# In-memory stats (process-local, fine for a demo).
_chat_count = 0
_escalation_count = 0
_latency_window: deque[int] = deque(maxlen=200)
_token_totals: dict[str, int] = {
    "input_tokens": 0,
    "output_tokens": 0,
    "cache_creation_input_tokens": 0,
    "cache_read_input_tokens": 0,
}


class ChatRequest(BaseModel):
    text: str
    history: list[dict[str, Any]] = Field(default_factory=list)
    customer_id: str = "C001"


class OrderRequest(BaseModel):
    customer_id: str
    product_id: str


class LoginRequest(BaseModel):
    customer_id: str


class SignupRequest(BaseModel):
    name: str
    email: str


@app.get("/health")
def health() -> dict[str, Any]:
    has_key = bool(os.environ.get("ANTHROPIC_API_KEY"))
    return {"status": "ok", "models_loaded": has_key}


@app.get("/products")
def list_products() -> list[dict]:
    return product_lookup.list_products()


@app.post("/auth/login")
def login(req: LoginRequest) -> dict:
    user = user_lookup.find_user(req.customer_id)
    if user is None:
        raise HTTPException(
            status_code=404,
            detail=f"No account found for {req.customer_id}. Try signing up instead.",
        )
    return user


@app.post("/auth/signup")
def signup(req: SignupRequest) -> dict:
    try:
        return user_lookup.create_user(req.name, req.email)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/orders/{customer_id}")
def list_orders(customer_id: str) -> list[dict]:
    return order_lookup.list_orders(customer_id)


@app.post("/orders")
def create_order(req: OrderRequest) -> dict:
    record = order_lookup.create_order(req.customer_id, req.product_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return record


@app.post("/chat")
def chat(req: ChatRequest) -> dict[str, Any]:
    global _chat_count, _escalation_count
    if not os.environ.get("ANTHROPIC_API_KEY"):
        raise HTTPException(
            status_code=503,
            detail="ANTHROPIC_API_KEY is not set. Configure backend/.env to enable chat.",
        )
    started = time.time()
    try:
        result = run_pipeline(req.text, req.history, req.customer_id)
    except Exception as exc:  # noqa: BLE001 - surface upstream errors to the demo UI
        raise HTTPException(status_code=500, detail=f"pipeline error: {exc}") from exc

    _chat_count += 1
    if result.get("escalate"):
        _escalation_count += 1
    _latency_window.append(int((time.time() - started) * 1000))

    usage = result.get("usage") or {}
    for k in _token_totals:
        _token_totals[k] += int(usage.get(k, 0) or 0)

    return result


@app.get("/stats")
def stats() -> dict[str, Any]:
    avg = (sum(_latency_window) / len(_latency_window)) if _latency_window else 0
    cached = _token_totals["cache_read_input_tokens"]
    cacheable = (
        cached
        + _token_totals["cache_creation_input_tokens"]
        + _token_totals["input_tokens"]
    )
    cache_hit_rate = (cached / cacheable) if cacheable else 0.0
    return {
        "total_requests": _chat_count,
        "escalations": _escalation_count,
        "avg_latency_ms": int(avg),
        "tokens": {
            **_token_totals,
            "cache_hit_rate": round(cache_hit_rate, 4),
        },
    }

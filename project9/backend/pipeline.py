"""Two-call Claude pipeline: analysis JSON, then natural language response.

Both calls use prompt caching on the (large, static) system prompt so repeat
demos pay ~10% of the input cost on cached tokens. The pipeline returns the
usage block so the FastAPI layer can aggregate cache hit-rate stats.
"""
import json
import os
import re
import time
from typing import Any

from anthropic import Anthropic

from order_lookup import find_order, list_filtered
from prompts import ANALYSIS_PROMPT, RESPONSE_PROMPT

MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-6")

# Demo throttle — pad each chat response to a token-scaled latency window so
# the typing indicator stays visible long enough to be appreciable.
# Real (in-scope) answers use the longer 15-30s window; out-of-scope answers
# get a faster 12-15s window since they're shorter and more dismissive.
CHAT_MIN_LATENCY_S = float(os.environ.get("CHAT_MIN_LATENCY_S", "15.0"))
CHAT_MAX_LATENCY_S = float(os.environ.get("CHAT_MAX_LATENCY_S", "30.0"))
CHAT_PER_TOKEN_S   = float(os.environ.get("CHAT_PER_TOKEN_S",   "0.04"))

CHAT_OOS_MIN_LATENCY_S = float(os.environ.get("CHAT_OOS_MIN_LATENCY_S", "12.0"))
CHAT_OOS_MAX_LATENCY_S = float(os.environ.get("CHAT_OOS_MAX_LATENCY_S", "15.0"))
CHAT_OOS_PER_TOKEN_S   = float(os.environ.get("CHAT_OOS_PER_TOKEN_S",   "0.02"))


def _throttle(start: float, output_tokens: int, *, is_oos: bool = False) -> int:
    """Sleep until total elapsed reaches a token-scaled target latency.
    Uses the OOS window when is_oos=True, the standard window otherwise.
    Returns final latency_ms."""
    if is_oos:
        lo, hi, per_tok = CHAT_OOS_MIN_LATENCY_S, CHAT_OOS_MAX_LATENCY_S, CHAT_OOS_PER_TOKEN_S
    else:
        lo, hi, per_tok = CHAT_MIN_LATENCY_S, CHAT_MAX_LATENCY_S, CHAT_PER_TOKEN_S
    target = lo + max(0, output_tokens) * per_tok
    target = min(hi, max(lo, target))
    elapsed = time.time() - start
    if elapsed < target:
        time.sleep(target - elapsed)
    return int((time.time() - start) * 1000)

_client: Anthropic | None = None


def _get_client() -> Anthropic:
    global _client
    if _client is None:
        _client = Anthropic()
    return _client


def _default_analysis() -> dict[str, Any]:
    return {
        "is_oos": False,
        "oos_reason": None,
        "intent": "general_inquiry",
        "intent_confidence": 0.5,
        "sentiment": "neutral",
        "sentiment_confidence": 0.5,
        "sentiment_reasoning": "Defaulted - analysis JSON could not be parsed.",
        "urgency": "normal",
        "urgency_confidence": 0.5,
        "entities": [],
        "escalate": False,
    }


def _extract_json(text: str) -> dict[str, Any]:
    text = text.strip()
    if not text:
        return _default_analysis()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if match:
            try:
                return json.loads(match.group(0))
            except json.JSONDecodeError:
                pass
    return _default_analysis()


def _normalize_analysis(data: dict[str, Any]) -> dict[str, Any]:
    base = _default_analysis()
    base.update({k: v for k, v in data.items() if v is not None or k == "oos_reason"})
    base.setdefault("entities", [])
    if not isinstance(base["entities"], list):
        base["entities"] = []

    # Re-apply escalation rules server-side as a safety net.
    urgency = str(base.get("urgency", "normal")).lower()
    sentiment = str(base.get("sentiment", "neutral")).lower()
    if urgency == "critical":
        base["escalate"] = True
    elif urgency == "high" and sentiment == "negative":
        base["escalate"] = True
    else:
        base["escalate"] = bool(base.get("escalate", False))

    return base


def _entity_value(entities: list[dict], label: str) -> str | None:
    """Return first entity text matching label, or None."""
    for e in entities:
        if not isinstance(e, dict):
            continue
        if str(e.get("label", "")).upper() == label:
            text = str(e.get("text", "")).strip()
            if text:
                return text
    return None


def _entity_values(entities: list[dict], *labels: str) -> list[str]:
    """Return ALL entity texts matching any of the labels (in order, deduped)."""
    seen = []
    for e in entities:
        if not isinstance(e, dict):
            continue
        if str(e.get("label", "")).upper() in {l.upper() for l in labels}:
            text = str(e.get("text", "")).strip()
            if text and text not in seen:
                seen.append(text)
    return seen


def _usage_dict(usage: Any) -> dict[str, int]:
    """Extract the four usage fields we care about from a Claude response."""
    return {
        "input_tokens": int(getattr(usage, "input_tokens", 0) or 0),
        "output_tokens": int(getattr(usage, "output_tokens", 0) or 0),
        "cache_creation_input_tokens": int(
            getattr(usage, "cache_creation_input_tokens", 0) or 0
        ),
        "cache_read_input_tokens": int(
            getattr(usage, "cache_read_input_tokens", 0) or 0
        ),
    }


def _merge_usage(a: dict[str, int], b: dict[str, int]) -> dict[str, int]:
    return {k: a.get(k, 0) + b.get(k, 0) for k in set(a) | set(b)}


def run_pipeline(text: str, history: list, customer_id: str) -> dict[str, Any]:
    start = time.time()
    client = _get_client()

    history_str = json.dumps(history, ensure_ascii=False) if history else "[]"
    user_msg = (
        f"Customer ID: {customer_id}\n"
        f"Message: {text}\n"
        f"Conversation history: {history_str}"
    )

    # API Call 1 - Analysis. System prompt cached (>2048 tokens, the Sonnet 4.6 minimum).
    response1 = client.messages.create(
        model=MODEL,
        max_tokens=800,
        system=[
            {
                "type": "text",
                "text": ANALYSIS_PROMPT,
                "cache_control": {"type": "ephemeral"},
            }
        ],
        messages=[{"role": "user", "content": user_msg}],
    )
    raw = response1.content[0].text if response1.content else ""
    analysis = _normalize_analysis(_extract_json(raw))
    usage_total = _usage_dict(response1.usage)

    # OOS shortcut — skip API Call 2 entirely
    if analysis.get("is_oos"):
        latency_ms = _throttle(start, usage_total.get("output_tokens", 0), is_oos=True)
        return {
            **analysis,
            "order": None,
            "response": (
                "I am a customer support assistant for order and product enquiries. "
                "I am not able to help with that. "
                "Is there anything about your orders I can help with?"
            ),
            "latency_ms": latency_ms,
            "usage": usage_total,
        }

    # Order lookup — collect ALL referenced orders (multi-order queries supported).
    entities = analysis.get("entities", [])
    order_ids = _entity_values(entities, "ORDER_ID")
    products  = _entity_values(entities, "PRODUCT", "BRAND")
    statuses  = _entity_values(entities, "STATUS")
    windows   = _entity_values(entities, "DELIVERY_WINDOW")

    matched_orders: list[dict] = []
    seen_ids: set[int] = set()

    def _add(record):
        if isinstance(record, dict):
            oid = record.get("order_id")
            if oid not in seen_ids:
                seen_ids.add(oid)
                matched_orders.append(record)

    # 1. Explicit ORDER_ID always wins
    for oid in order_ids:
        _add(find_order(customer_id, order_id=oid))

    # 2. STATUS / DELIVERY_WINDOW present → filter-list query
    if not order_ids and (statuses or windows):
        if products:
            for pname in products:
                for rec in list_filtered(
                    customer_id,
                    statuses=statuses or None,
                    windows=windows or None,
                    product_name=pname,
                ):
                    _add(rec)
        else:
            for rec in list_filtered(
                customer_id,
                statuses=statuses or None,
                windows=windows or None,
            ):
                _add(rec)
    elif not order_ids:
        # 3. Product-only fallback (existing single-match behavior)
        for pname in products:
            _add(find_order(customer_id, product_name=pname))

    # Backward-compat single-order field (first match) so existing UI still works.
    order_data = matched_orders[0] if matched_orders else None

    # API Call 2 - Response generation. System prompt is small but still mark for cache;
    # API silently no-ops if below threshold.
    if matched_orders:
        order_section = json.dumps(matched_orders, indent=2)
    else:
        order_section = "No orders found for this query."

    user_payload = (
        f"Customer message: {text}\n"
        f"Intent: {analysis.get('intent')}\n"
        f"Sentiment: {analysis.get('sentiment')}\n"
        f"Urgency: {analysis.get('urgency')}\n"
        f"Escalate: {analysis.get('escalate')}\n\n"
        f"Order details ({len(matched_orders)} order"
        f"{'s' if len(matched_orders) != 1 else ''} matched):\n{order_section}\n\n"
        "If multiple orders are present, address each one specifically (status, ETA, "
        "tracking) — do NOT pick one and ignore the rest. Generate a helpful response."
    )
    response2 = client.messages.create(
        model=MODEL,
        max_tokens=600,
        system=[
            {
                "type": "text",
                "text": RESPONSE_PROMPT,
                "cache_control": {"type": "ephemeral"},
            }
        ],
        messages=[{"role": "user", "content": user_payload}],
    )
    natural = response2.content[0].text.strip() if response2.content else ""
    usage_total = _merge_usage(usage_total, _usage_dict(response2.usage))

    latency_ms = _throttle(start, usage_total.get("output_tokens", 0))
    return {
        **analysis,
        "order": order_data,        # backward-compat: first matched order
        "orders": matched_orders,   # full list for multi-order queries
        "response": natural,
        "latency_ms": latency_ms,
        "usage": usage_total,
    }

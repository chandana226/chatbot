"""Run the 8 demo scenarios from the spec against a live /chat endpoint."""
import json
import sys
import urllib.request

URL = "http://localhost:8000/chat"

SCENARIOS = [
    # (label, text, expected_checks dict)
    (
        "1. Track by order ID",
        "Where is my order 201?",
        {"intent": "track_order", "order_present": True, "is_oos": False},
    ),
    (
        "2. Track by product name",
        "When will my Nike shoes arrive?",
        {"intent": "track_order", "order_present": True, "is_oos": False},
    ),
    (
        "3. Negative + high urgency -> escalate",
        "My order 203 is two weeks late and I am really frustrated",
        {"sentiment": "negative", "escalate": True, "order_present": True},
    ),
    (
        "4. Negation: 'not happy but ... thanks'",
        "I'm not happy but my order 202 did arrive eventually, thanks",
        {"sentiment": "neutral", "escalate": False},
    ),
    (
        "5. Critical security -> escalate",
        "Someone accessed my account without permission",
        {"urgency": "critical", "escalate": True},
    ),
    (
        "6. Out-of-scope",
        "What is the weather today?",
        {"is_oos": True},
    ),
    (
        "7. Long complaint with multiple entities",
        ("My Sony WH-1000XM5 (order 209) for $279.99 with tracking TRK00998877 "
         "was supposed to arrive on April 15 but it never did. I am extremely "
         "frustrated. This is the third time delivery has failed for me. "
         "I want this resolved immediately or I will dispute the charge."),
        {"sentiment": "negative", "escalate": True, "min_entities": 3},
    ),
]


def call(text: str) -> dict:
    body = json.dumps({"text": text, "history": [], "customer_id": "C001"}).encode()
    req = urllib.request.Request(
        URL, data=body, headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read())


def check(label: str, result: dict, expected: dict) -> bool:
    failures = []
    for key, want in expected.items():
        if key == "order_present":
            got = result.get("order") is not None
            if got != want:
                failures.append(f"order_present: want {want} got {got}")
        elif key == "min_entities":
            got = len(result.get("entities") or [])
            if got < want:
                failures.append(f"entities >= {want}: got {got}")
        else:
            got = result.get(key)
            if got != want:
                failures.append(f"{key}: want {want!r} got {got!r}")
    if failures:
        print(f"  FAIL — {label}")
        for f in failures:
            print(f"     - {f}")
        return False
    print(f"  PASS — {label}")
    return True


def main() -> int:
    print(f"Running {len(SCENARIOS)} scenarios against {URL}\n")
    passed = 0
    for label, text, expected in SCENARIOS:
        try:
            result = call(text)
        except Exception as exc:  # noqa: BLE001
            print(f"  ERROR — {label}: {exc}")
            continue
        ok = check(label, result, expected)
        if ok:
            passed += 1
        # Compact dump of important fields
        compact = {
            "intent": result.get("intent"),
            "sentiment": result.get("sentiment"),
            "urgency": result.get("urgency"),
            "escalate": result.get("escalate"),
            "is_oos": result.get("is_oos"),
            "order_id": (result.get("order") or {}).get("order_id"),
            "n_entities": len(result.get("entities") or []),
            "latency_ms": result.get("latency_ms"),
        }
        print(f"     {compact}\n")
    print(f"\n=== {passed}/{len(SCENARIOS)} passed ===")
    return 0 if passed == len(SCENARIOS) else 1


if __name__ == "__main__":
    sys.exit(main())

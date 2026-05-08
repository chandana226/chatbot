"""Order lookup module — queries orders_database.csv by customer_id."""
import os
import random
from datetime import datetime, timedelta
from typing import Optional

import pandas as pd

DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "orders_database.csv")
PRODUCTS_PATH = os.path.join(os.path.dirname(__file__), "data", "products_database.csv")

CARRIERS = ["FedEx", "UPS", "USPS", "DHL"]

CANONICAL_STATUSES = {
    "processing": "Processing",
    "in transit": "In Transit",
    "out for delivery": "Out for Delivery",
    "delivered": "Delivered",
    "delayed": "Delayed",
    "cancelled": "Cancelled",
    "canceled": "Cancelled",
    "returned": "Returned",
}


def _read_orders() -> pd.DataFrame:
    df = pd.read_csv(DATA_PATH, dtype={"order_id": int, "customer_id": str})
    return df.fillna("")


def _read_products() -> pd.DataFrame:
    return pd.read_csv(PRODUCTS_PATH).fillna("")


def list_orders(customer_id: str) -> list[dict]:
    df = _read_orders()
    rows = df[df["customer_id"] == customer_id]
    return rows.to_dict("records")


def find_order(
    customer_id: str,
    order_id: Optional[str] = None,
    product_name: Optional[str] = None,
) -> Optional[dict] | list[dict]:
    """Return one matching order dict, or all customer orders if no filters,
    or None if filters specified but nothing matched."""
    df = _read_orders()
    customer_orders = df[df["customer_id"] == customer_id]

    if order_id:
        try:
            target_id = int(str(order_id).strip())
        except ValueError:
            target_id = None
        if target_id is not None:
            result = customer_orders[customer_orders["order_id"] == target_id]
            if not result.empty:
                return result.iloc[0].to_dict()

    if product_name:
        clean = str(product_name).strip()
        if clean:
            result = customer_orders[
                customer_orders["product_name"].str.contains(
                    clean, case=False, na=False, regex=False
                )
            ]
            if not result.empty:
                return result.iloc[0].to_dict()
            for token in [t for t in clean.split() if len(t) >= 3]:
                result = customer_orders[
                    customer_orders["product_name"].str.contains(
                        token, case=False, na=False, regex=False
                    )
                ]
                if not result.empty:
                    return result.iloc[0].to_dict()

    if not order_id and not product_name:
        return customer_orders.to_dict("records")

    return None


def _parse_order_date(value):
    """Parse 'May 8 2026' style strings; return a date or None."""
    if not value:
        return None
    s = str(value).strip()
    if not s:
        return None
    try:
        return datetime.strptime(s, "%b %d %Y").date()
    except ValueError:
        return None


def _matches_window(window, est, actual, status, today):
    """Return True if the order satisfies the named delivery window."""
    w = str(window or "").strip().lower().replace(" ", "_")
    if w == "today":
        return (actual == today) or (est == today)
    if w == "tomorrow":
        return est == (today + timedelta(days=1))
    if w == "this_week":
        return bool(est) and (today <= est <= today + timedelta(days=7))
    if w == "next_week":
        return bool(est) and (
            today + timedelta(days=7) < est <= today + timedelta(days=14)
        )
    if w == "past_week":
        return bool(actual) and (today - timedelta(days=7) <= actual <= today)
    if w == "overdue":
        return (
            bool(est)
            and est < today
            and status in {"In Transit", "Out for Delivery", "Processing", "Delayed"}
        )
    return False


def list_filtered(
    customer_id: str,
    statuses=None,
    windows=None,
    product_name: Optional[str] = None,
) -> list[dict]:
    """Return all orders for a customer matching the given filters (AND).

    statuses     — iterable of status values (case-insensitive; mapped to canonical).
    windows      — iterable of canonical tokens: today | tomorrow | this_week |
                   next_week | past_week | overdue.
    product_name — substring match against product_name (case-insensitive).
    """
    df = _read_orders()
    rows = df[df["customer_id"] == customer_id]

    if statuses:
        wanted = set()
        for s in statuses:
            canonical = CANONICAL_STATUSES.get(str(s).strip().lower())
            if canonical:
                wanted.add(canonical)
        if wanted:
            rows = rows[rows["status"].isin(wanted)]

    if product_name:
        clean = str(product_name).strip()
        if clean:
            rows = rows[
                rows["product_name"].str.contains(
                    clean, case=False, na=False, regex=False
                )
            ]

    if windows:
        today = datetime.now().date()
        keep = []
        for _, row in rows.iterrows():
            est = _parse_order_date(row.get("est_delivery"))
            actual = _parse_order_date(row.get("actual_delivery"))
            status = str(row.get("status", ""))
            if any(_matches_window(w, est, actual, status, today) for w in windows):
                keep.append(row.name)
        rows = rows[rows.index.isin(keep)]

    return rows.to_dict("records")


def _next_order_id(df: pd.DataFrame) -> int:
    if df.empty:
        return 221
    return int(df["order_id"].max()) + 1


def _format_date(dt: datetime) -> str:
    return dt.strftime("%b %-d %Y") if hasattr(dt, "strftime") else str(dt)


def _add_business_days(start: datetime, days: int) -> datetime:
    current = start
    added = 0
    while added < days:
        current += timedelta(days=1)
        if current.weekday() < 5:
            added += 1
    return current


def _random_tracking() -> str:
    return f"TRK{random.randint(0, 99_999_999):08d}"


def create_order(customer_id: str, product_id: str) -> Optional[dict]:
    """Append a new order built from products CSV. Returns the new record."""
    products = _read_products()
    match = products[products["product_id"] == product_id]
    if match.empty:
        return None
    p = match.iloc[0]

    df = _read_orders()
    new_id = _next_order_id(df)
    today = datetime.now()
    eta = _add_business_days(today, 5)

    new_row = {
        "order_id": new_id,
        "customer_id": customer_id,
        "product_id": product_id,
        "product_name": p["name"],
        "brand": p["brand"],
        "price": float(p["price"]),
        "order_date": _format_date(today),
        "est_delivery": _format_date(eta),
        "actual_delivery": "",
        "status": "Processing",
        "tracking_id": _random_tracking(),
        "carrier": random.choice(CARRIERS),
        "notes": "",
    }

    appended = pd.concat([df, pd.DataFrame([new_row])], ignore_index=True)
    appended.to_csv(DATA_PATH, index=False)
    return new_row


if __name__ == "__main__":
    print("Sample orders for C001:")
    for o in list_orders("C001")[:3]:
        print(o)
    print("\nLookup order 201:")
    print(find_order("C001", order_id="201"))
    print("\nLookup by product 'Nike':")
    print(find_order("C001", product_name="Nike"))

"""One-off seeding script — appends realistic orders for C002–C010.

Idempotent: if the customer already has orders, nothing is added for them.
Run:  python -m scripts.seed_user_orders   (from backend/)
"""
import os
import random
import sys
from datetime import datetime, timedelta

import pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDERS_CSV = os.path.join(ROOT, "data", "orders_database.csv")
PRODUCTS_CSV = os.path.join(ROOT, "data", "products_database.csv")

CARRIERS = ["FedEx", "UPS", "USPS", "DHL"]
STATUSES = [
    "Processing",
    "In Transit",
    "Out for Delivery",
    "Delivered",
    "Delayed",
    "Cancelled",
    "Returned",
]

# Notes by status — realistic flavor text the chat can echo back.
STATUS_NOTES = {
    "Processing": ["", "", "Awaiting fulfillment from warehouse"],
    "In Transit": ["", "", "Hub scan complete - arriving on schedule"],
    "Out for Delivery": ["", "Driver currently on route"],
    "Delivered": ["", "Left at front door", "Signed for at reception"],
    "Delayed": [
        "Original ETA missed - weather delay at sorting facility",
        "Customs hold - rerouted via secondary carrier",
        "Carrier handoff delayed",
    ],
    "Cancelled": ["Cancelled by customer", "Cancelled - payment authorization failed"],
    "Returned": [
        "Returned - did not match description",
        "Returned - size issue",
        "Returned for refund - defect reported",
    ],
}

# Curated product picks per user — consistent persona, varied catalog coverage.
USER_PRODUCT_MIX = {
    # Maya — runner, kitchen, fitness
    "C002": ["P001", "P006", "P007", "P035", "P040", "P049"],
    # Daniel — tech-heavy
    "C003": ["P011", "P018", "P019", "P020", "P022", "P017", "P010"],
    # Sophia — fashion + home
    "C004": ["P024", "P025", "P027", "P033", "P044", "P045"],
    # Liam — outdoor + electronics
    "C005": ["P008", "P026", "P032", "P017", "P050", "P049"],
    # Aisha — kitchen creator + tracker
    "C006": ["P034", "P036", "P038", "P041", "P016", "P037"],
    # Noah — gamer + audio
    "C007": ["P014", "P012", "P009", "P010", "P019", "P018"],
    # Priya — wellness + reading
    "C008": ["P015", "P047", "P048", "P049", "P028", "P033"],
    # Ethan — home enthusiast + camera
    "C009": ["P042", "P043", "P046", "P013", "P044", "P020"],
    # Zara — clothing + everyday tech
    "C010": ["P024", "P029", "P030", "P031", "P010", "P023", "P016"],
}

# Status mix per user — gives every demo persona at least one in-flight + one
# delivered + at least one "interesting" (delayed/cancelled/returned) order.
USER_STATUS_MIX = {
    "C002": ["In Transit", "Delivered", "Processing", "Delivered", "Delayed", "Out for Delivery"],
    "C003": ["Delivered", "In Transit", "Cancelled", "Out for Delivery", "Processing", "Delivered", "Delayed"],
    "C004": ["Delivered", "Returned", "In Transit", "Delivered", "Processing", "Delayed"],
    "C005": ["In Transit", "Delivered", "Processing", "Delivered", "Out for Delivery", "Returned"],
    "C006": ["Processing", "In Transit", "Delivered", "Delayed", "Delivered", "Cancelled"],
    "C007": ["Delivered", "Out for Delivery", "In Transit", "Returned", "Delivered", "Processing"],
    "C008": ["Delivered", "In Transit", "Processing", "Delivered", "Out for Delivery", "Delayed"],
    "C009": ["Delivered", "Delayed", "Cancelled", "In Transit", "Delivered", "Processing"],
    "C010": ["Processing", "Delivered", "In Transit", "Returned", "Delivered", "Out for Delivery", "Delayed"],
}


def add_business_days(start: datetime, days: int) -> datetime:
    cur = start
    added = 0
    while added < days:
        cur += timedelta(days=1)
        if cur.weekday() < 5:
            added += 1
    return cur


def fmt(d: datetime) -> str:
    return d.strftime("%b %-d %Y")


def random_tracking() -> str:
    return f"TRK{random.randint(0, 99_999_999):08d}"


def build_order(order_id: int, customer_id: str, product: pd.Series, status: str, base_date: datetime) -> dict:
    rng = random.Random(order_id)
    order_date = base_date - timedelta(days=rng.randint(0, 35))
    eta = add_business_days(order_date, rng.randint(4, 9))
    actual = ""
    if status == "Delivered":
        actual = fmt(eta - timedelta(days=rng.randint(0, 2)))
    elif status == "Delayed":
        eta = add_business_days(eta, rng.randint(4, 14))
    elif status == "Returned":
        actual = fmt(eta - timedelta(days=rng.randint(0, 2)))
    notes = rng.choice(STATUS_NOTES[status])
    return {
        "order_id": order_id,
        "customer_id": customer_id,
        "product_id": product["product_id"],
        "product_name": product["name"],
        "brand": product["brand"],
        "price": float(product["price"]),
        "order_date": fmt(order_date),
        "est_delivery": fmt(eta),
        "actual_delivery": actual,
        "status": status,
        "tracking_id": random_tracking(),
        "carrier": rng.choice(CARRIERS),
        "notes": notes,
    }


def main() -> None:
    random.seed(20260507)
    products = pd.read_csv(PRODUCTS_CSV)
    products_by_id = {p["product_id"]: p for _, p in products.iterrows()}

    orders = pd.read_csv(ORDERS_CSV)
    existing_customers = set(orders["customer_id"].astype(str).unique())
    next_id = int(orders["order_id"].max()) + 1
    base = datetime(2026, 5, 7)

    new_rows: list[dict] = []
    for cid, products_list in USER_PRODUCT_MIX.items():
        if cid in existing_customers:
            print(f"[skip] {cid} already has orders.")
            continue
        statuses = USER_STATUS_MIX[cid]
        n = min(len(products_list), len(statuses))
        for i in range(n):
            product = products_by_id[products_list[i]]
            status = statuses[i]
            new_rows.append(build_order(next_id, cid, product, status, base))
            next_id += 1

    if not new_rows:
        print("Nothing to seed — all 10 users already have orders.")
        return

    appended = pd.concat([orders, pd.DataFrame(new_rows)], ignore_index=True)
    appended.to_csv(ORDERS_CSV, index=False)
    print(f"Seeded {len(new_rows)} orders across {len(USER_PRODUCT_MIX)} users.")


if __name__ == "__main__":
    sys.exit(main())

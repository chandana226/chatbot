"""User lookup module — manages users_database.csv (sign-in / sign-up)."""
import os
import re
from datetime import datetime
from typing import Optional

import pandas as pd

DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "users_database.csv")


def _read() -> pd.DataFrame:
    df = pd.read_csv(DATA_PATH, dtype={"customer_id": str})
    return df.fillna("")


def list_users() -> list[dict]:
    return _read().to_dict("records")


def find_user(customer_id: str) -> Optional[dict]:
    df = _read()
    match = df[df["customer_id"].str.upper() == customer_id.strip().upper()]
    if match.empty:
        return None
    return match.iloc[0].to_dict()


def find_user_by_email(email: str) -> Optional[dict]:
    df = _read()
    match = df[df["email"].str.lower() == email.strip().lower()]
    if match.empty:
        return None
    return match.iloc[0].to_dict()


def _next_customer_id(df: pd.DataFrame) -> str:
    pattern = re.compile(r"^C(\d+)$")
    nums = []
    for cid in df["customer_id"]:
        m = pattern.match(str(cid).strip())
        if m:
            nums.append(int(m.group(1)))
    nxt = (max(nums) + 1) if nums else 1
    return f"C{nxt:03d}"


def create_user(name: str, email: str) -> dict:
    """Create a new user. Raises ValueError if email already exists."""
    name = (name or "").strip()
    email = (email or "").strip()
    if not name:
        raise ValueError("Name is required.")
    if not email:
        raise ValueError("Email is required.")
    if "@" not in email or "." not in email.split("@")[-1]:
        raise ValueError("Email is not valid.")

    df = _read()
    existing = df[df["email"].str.lower() == email.lower()]
    if not existing.empty:
        raise ValueError("An account with this email already exists.")

    new_id = _next_customer_id(df)
    new_row = {
        "customer_id": new_id,
        "name": name,
        "email": email,
        "joined": datetime.now().strftime("%Y-%m-%d"),
        "tier": "Member",
    }
    appended = pd.concat([df, pd.DataFrame([new_row])], ignore_index=True)
    appended.to_csv(DATA_PATH, index=False)
    return new_row


if __name__ == "__main__":
    print("All users:")
    for u in list_users():
        print(u)

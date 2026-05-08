"""Test setup — make backend modules importable and isolate the orders CSV.

Each test runs against a temporary copy of orders_database.csv so create_order
side effects don't leak between tests or pollute the real demo data.
"""
import shutil
import sys
from pathlib import Path

import pytest

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))


@pytest.fixture(autouse=True)
def isolated_orders_csv(tmp_path, monkeypatch):
    """Copy the canonical orders CSV to a tmp path and rebind the lookup module to it."""
    canonical = BACKEND_ROOT / "data" / "orders_database.canonical.csv"
    if not canonical.exists():
        canonical = BACKEND_ROOT / "data" / "orders_database.csv"
    target = tmp_path / "orders_database.csv"
    shutil.copy(canonical, target)

    import order_lookup

    monkeypatch.setattr(order_lookup, "DATA_PATH", str(target))
    yield target

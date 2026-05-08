"""Order lookup tests — no Claude API key required."""
import order_lookup
import product_lookup


def test_list_orders_returns_canonical_twenty():
    rows = order_lookup.list_orders("C001")
    assert len(rows) == 20
    assert {r["customer_id"] for r in rows} == {"C001"}


def test_list_orders_unknown_customer_is_empty():
    assert order_lookup.list_orders("Z999") == []


def test_list_orders_covers_all_seven_statuses():
    rows = order_lookup.list_orders("C001")
    statuses = {r["status"] for r in rows}
    expected = {
        "Processing",
        "In Transit",
        "Out for Delivery",
        "Delivered",
        "Delayed",
        "Cancelled",
        "Returned",
    }
    assert statuses == expected


def test_find_order_by_id_returns_dict():
    record = order_lookup.find_order("C001", order_id="201")
    assert isinstance(record, dict)
    assert record["order_id"] == 201
    assert record["product_name"] == "Nike Air Max 270"
    assert record["status"] == "In Transit"


def test_find_order_by_id_handles_string_padding():
    # User typing "  201 " should still match.
    record = order_lookup.find_order("C001", order_id="  201 ")
    assert record and record["order_id"] == 201


def test_find_order_by_id_unknown_returns_none():
    assert order_lookup.find_order("C001", order_id="9999") is None


def test_find_order_by_product_name_full_match():
    record = order_lookup.find_order("C001", product_name="Nike Air Max 270")
    assert record and record["order_id"] == 201


def test_find_order_by_product_name_partial_token_fallback():
    # "Nike" alone should still find the Nike order via token fallback.
    record = order_lookup.find_order("C001", product_name="Nike")
    assert record and record["product_name"].startswith("Nike")


def test_find_order_by_product_name_case_insensitive():
    assert order_lookup.find_order("C001", product_name="nike") is not None
    assert order_lookup.find_order("C001", product_name="NIKE") is not None


def test_find_order_no_filters_returns_all():
    result = order_lookup.find_order("C001")
    assert isinstance(result, list)
    assert len(result) == 20


def test_find_order_unrelated_product_returns_none():
    # An unrelated product name should not false-positive against C001's catalog.
    assert order_lookup.find_order("C001", product_name="zucchini") is None


def test_create_order_appends_with_processing_status():
    new_order = order_lookup.create_order("C001", "P004")
    assert new_order is not None
    assert new_order["customer_id"] == "C001"
    assert new_order["product_id"] == "P004"
    assert new_order["product_name"] == "Converse Chuck Taylor All Star"
    assert new_order["status"] == "Processing"
    assert new_order["tracking_id"].startswith("TRK")
    assert new_order["carrier"] in {"FedEx", "UPS", "USPS", "DHL"}


def test_create_order_increments_id():
    a = order_lookup.create_order("C001", "P004")
    b = order_lookup.create_order("C001", "P005")
    assert b["order_id"] == a["order_id"] + 1


def test_create_order_then_find_by_id_works_immediately():
    """Demo scenario 8: buy a product, then ask about it in chat."""
    new = order_lookup.create_order("C001", "P019")
    found = order_lookup.find_order("C001", order_id=str(new["order_id"]))
    assert found is not None
    assert found["order_id"] == new["order_id"]
    assert found["product_name"] == "Logitech MX Master 3S"


def test_create_order_unknown_product_returns_none():
    assert order_lookup.create_order("C001", "P_DOES_NOT_EXIST") is None


def test_products_catalog_has_50_items():
    items = product_lookup.list_products()
    assert len(items) == 50
    assert {p["category"] for p in items} == {
        "Shoes",
        "Electronics",
        "Clothing",
        "Kitchen",
        "Home",
        "Health",
    }


def test_get_product_returns_typed_in_stock():
    p = product_lookup.get_product("P001")
    assert p is not None
    assert p["product_id"] == "P001"
    assert isinstance(p["in_stock"], bool)
    assert p["in_stock"] is True

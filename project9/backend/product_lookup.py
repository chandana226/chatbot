"""Product catalog reader."""
import os
import pandas as pd

DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "products_database.csv")


def list_products() -> list[dict]:
    df = pd.read_csv(DATA_PATH).fillna("")
    df["in_stock"] = df["in_stock"].astype(str).str.lower() == "true"
    return df.to_dict("records")


def get_product(product_id: str) -> dict | None:
    df = pd.read_csv(DATA_PATH).fillna("")
    match = df[df["product_id"] == product_id]
    if match.empty:
        return None
    row = match.iloc[0].to_dict()
    row["in_stock"] = str(row.get("in_stock", "")).lower() == "true"
    return row


if __name__ == "__main__":
    items = list_products()
    print(f"Loaded {len(items)} products")
    print(items[0])

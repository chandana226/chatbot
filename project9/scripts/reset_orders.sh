#!/bin/sh
# Restore orders_database.csv to the canonical 20-order demo state.
# Run this before each professor demo so newly-created orders don't accumulate.
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BACKUP="$ROOT/backend/data/orders_database.canonical.csv"
TARGET="$ROOT/backend/data/orders_database.csv"

if [ ! -f "$BACKUP" ]; then
  echo "Saving current CSV as the canonical baseline..."
  cp "$TARGET" "$BACKUP"
  echo "Saved -> $BACKUP"
  echo "Future runs of this script will restore from this baseline."
  exit 0
fi

cp "$BACKUP" "$TARGET"
COUNT=$(($(wc -l < "$TARGET") - 1))
echo "Restored $TARGET to canonical baseline ($COUNT orders)."

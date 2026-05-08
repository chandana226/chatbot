# Project 9 — Real-time Sentiment Analysis & Customer Support Automation
**SJSU DATA 298B · Spring 2026 · Team 5**

A mini e-commerce store with an AI-powered customer support chat. Customers
log in, browse 50 products, buy items (which create real orders), and ask the
floating chat about orders. The chat uses a two-call Claude pipeline
(analysis → response generation) and reads from the same database the
storefront writes to.

## Architecture

```
React (port 3000)  ──HTTP──▶  FastAPI (port 8000)
                                  │
                                  ├─▶ Claude API #1 (analysis JSON)
                                  ├─▶ order_lookup (read CSV)
                                  └─▶ Claude API #2 (response)
```

## File layout

```
project9/
├── backend/
│   ├── data/
│   │   ├── products_database.csv         ← 50 products, 6 categories
│   │   ├── orders_database.csv           ← 20 canonical orders for C001
│   │   └── orders_database.canonical.csv ← baseline used by reset_orders.sh
│   ├── tests/
│   │   ├── conftest.py                   ← isolated CSV per test
│   │   └── test_order_lookup.py          ← 17 pytest cases
│   ├── main.py                           ← FastAPI server
│   ├── pipeline.py                       ← two-call Claude pipeline + caching
│   ├── prompts.py                        ← analysis (with few-shot) + response
│   ├── order_lookup.py                   ← CSV-backed order queries
│   ├── product_lookup.py                 ← product catalog reader
│   ├── run_demo_scenarios.py             ← runs the 8 spec scenarios live
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example                      ← copy to .env, add your API key
├── frontend/
│   ├── src/
│   │   ├── App.js · index.js · index.css · api.js
│   │   ├── pages/ Login.js · Home.js · Orders.js · Profile.js · Support.js
│   │   └── components/
│   │       Header · ProductCard · ChatMessage · OrderCard · EscalationBanner
│   ├── vite.config.js                    ← exposes process.env.REACT_APP_API_URL
│   ├── .env.development                  ← REACT_APP_API_URL=http://localhost:8000
│   └── .env.production                   ← REACT_APP_API_URL=https://YOUR_CLOUD_RUN_URL
└── scripts/
    └── reset_orders.sh                   ← restore canonical 20 orders before each demo
```

## Multi-page UI

The app has a top nav with four pages:

| Page    | What's there |
|---------|-------------|
| Home    | Welcome banner · category filter · live search · 50-product grid · Buy Now |
| Orders  | Status-filter chips with counts · expandable order rows |
| Profile | Customer card · stats grid · status breakdown bars · live cache hit rate |
| Support | Full-page Claude chat with badges, confidence bars, order cards, escalation banner |

## Run locally

### 1. Backend

```bash
cd backend
cp .env.example .env             # then paste your ANTHROPIC_API_KEY
python3.11 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn main:app --reload --port 8000
```

Smoke test:
```bash
curl http://localhost:8000/health
curl http://localhost:8000/products | jq length     # 50
curl http://localhost:8000/orders/C001 | jq length  # 20+
```

### 2. Frontend

```bash
cd frontend
npm install
npm start         # opens http://localhost:3000
```

The Login screen pre-fills `C001` — enter any name and hit Enter.

### 3. Run the test suite (optional)

```bash
cd backend
.venv/bin/python -m pytest tests/        # 17 tests, no API key required
.venv/bin/python run_demo_scenarios.py   # 7 live scenarios, needs API key
```

### 4. Before each demo — reset orders

```bash
./scripts/reset_orders.sh   # restores canonical 20 orders
```

Run this anytime new orders accumulate from prior demo runs.

## Demo scenarios (all wired)

| # | Prompt | Expected |
|---|--------|----------|
| 1 | `Where is my order 201?` | Real status + ETA + tracking from CSV |
| 2 | `When will my Nike shoes arrive?` | Finds order 201 by product match |
| 3 | `My order 203 is two weeks late and I am really frustrated` | negative + high → escalate=true (red banner) |
| 4 | `I'm not happy but my order 202 did arrive eventually, thanks` | sentiment=neutral (negation rule) |
| 5 | `Someone accessed my account without permission` | urgency=critical → escalate=true |
| 6 | `What is the weather today?` | OOS → polite redirect, no order lookup |
| 7 | Long 5-line complaint with order ID, product, price, tracking | All entities extracted |
| 8 | Buy a product, then ask about it | New order #221+ found instantly with status `Processing` |

## Endpoints

| Method | Path | Body | Returns |
|--------|------|------|---------|
| GET | `/health` | — | `{status, models_loaded}` |
| GET | `/products` | — | list of 50 products |
| GET | `/orders/{customer_id}` | — | list of orders |
| POST | `/orders` | `{customer_id, product_id}` | new order record |
| POST | `/chat` | `{text, history, customer_id}` | full analysis + order + response + usage |
| GET | `/stats` | — | counts, latency, **token totals + cache hit rate** |

## Prompt caching

The analysis pipeline uses **Claude prompt caching** on the system prompt. The
`ANALYSIS_PROMPT` carries 8 worked few-shot examples (covering negation, OOS,
escalation, multi-entity extraction) and totals ~2300 tokens — comfortably
above Sonnet 4.6's 2048-token cache minimum, so the cache actually engages.

In benchmark runs of the 7 automated demo scenarios:
- **Cache hit rate: ~80% steady state** (visible on the Profile page in the UI)
- Cache write happens once per ~5 minutes (TTL); subsequent calls pay ~10% of
  normal input cost on the cached tokens
- `cache_creation_input_tokens` and `cache_read_input_tokens` are tracked per
  request and aggregated by `/stats`

See `backend/pipeline.py` (`run_pipeline`) and `backend/main.py` (`/chat`,
`/stats`) for the implementation.

## Chat response shape

```json
{
  "is_oos": false,
  "intent": "track_order",
  "intent_confidence": 0.94,
  "sentiment": "negative",
  "sentiment_confidence": 0.88,
  "sentiment_reasoning": "...",
  "urgency": "high",
  "urgency_confidence": 0.81,
  "entities": [{"text":"201","label":"ORDER_ID"}],
  "escalate": true,
  "order": { "order_id": 201, "status": "Delayed", "...": "..." },
  "response": "I sincerely apologise...",
  "latency_ms": 1240
}
```

## Deviations from the original spec

Two intentional deviations, both for compatibility:

1. **Image URLs use `placehold.co`** instead of `via.placeholder.com` (same syntax — the latter was sunset in 2024). `ProductCard` also has an `onError` fallback that shows the product name in a dark tile if any image fails to load.
2. **Frontend uses Vite** instead of CRA (Node 25 compatibility; CRA is EOL'd). The api.js code in the spec is preserved verbatim — `vite.config.js` rewrites `process.env.REACT_APP_API_URL` at build time and reads `.env.development` / `.env.production` exactly as CRA does.

Everything else (file names, component names, the two-prompt pipeline, the response shape, the demo scenarios) follows the spec exactly.

## Deploy (when ready)

Backend → Cloud Run:
```bash
cd backend
gcloud builds submit --tag gcr.io/msda-480608/project9-api
gcloud run deploy project9-api \
  --image gcr.io/msda-480608/project9-api \
  --region us-central1 --allow-unauthenticated --memory 2Gi \
  --set-env-vars ANTHROPIC_API_KEY=...
```

Frontend → Firebase:
```bash
cd frontend
# Update .env.production with your Cloud Run URL
npm run build
firebase deploy   # serves dist/
```

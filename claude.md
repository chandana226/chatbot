# CLAUDE.md — Project 9: Real-time Sentiment Analysis & Customer Support Automation
# SJSU DATA 298B — Spring 2026 — Team 5

---

## READ THIS FIRST — WHAT THIS PROJECT IS

This is a mini e-commerce customer support website. The professor wants a working product
that can be demoed live. The focus is entirely on the customer support chat.

The website has:
- A login screen (customer ID + name, no password needed)
- A 4-tab logged-in layout: Home (products), Orders, Profile, Support
- Buy Now on every product card creates a real order in the database
- A dedicated Support tab hosts the AI chat (full-page chat, not a floating widget)

When a customer buys a product it creates a real order in the database.
When they switch to the Support tab and ask about their order, the chat reads from
that same database and returns real specific information — status, ETA, tracking number.

The professor will log in, buy something, open Support, ask about it. The chat
must know about it immediately and respond with real data.

NOTE — DEVIATION FROM ORIGINAL SPEC: the original brief called for a floating
chat widget. The shipped UI uses a dedicated Support tab in a 4-tab header
instead. Functionality is preserved end-to-end; only the navigation surface
differs. If the professor expects a floating widget, this is the gap to flag.

---

## ARCHITECTURE — UNDERSTAND THIS BEFORE WRITING ANY CODE

```
Frontend (React)                    Backend (FastAPI)
─────────────────                   ─────────────────
Login page                          GET  /products
Product listing + Buy Now     ───▶  POST /orders  (creates order)
My Orders section             ───▶  GET  /orders/{customer_id}
Support Chat widget           ───▶  POST /chat
                              ◀───  JSON response with everything

Backend (FastAPI)
      ↓
Pipeline (pipeline.py)
      ↓
API Call 1 — Analysis (Claude API)
  → OOS detection
  → Intent classification
  → Sentiment analysis
  → Urgency detection
  → NER entity extraction
  All 5 tasks in ONE API call returning structured JSON
      ↓
Order Lookup (order_lookup.py)
  → Uses customer_id from request
  → If ORDER_ID or PRODUCT found in entities → query orders_database.csv
  → Returns real order record
      ↓
API Call 2 — Response Generation (Claude API)
  → Takes analysis output + order data
  → Returns natural language response
      ↓
FastAPI returns complete JSON to React
React renders badges, order card, escalation banner
```

---

## FILE STRUCTURE — AS BUILT

```
project9/
├── backend/
│   ├── data/
│   │   ├── products_database.csv             ← 50 products across 6 categories
│   │   ├── orders_database.csv               ← live demo orders (mutated by Buy Now)
│   │   └── orders_database.canonical.csv     ← pristine 20-order snapshot for tests
│   ├── main.py                               ← FastAPI server (CORS, /chat, /stats, etc.)
│   ├── pipeline.py                           ← two-call Claude pipeline + caching
│   ├── order_lookup.py                       ← orders queries + create_order
│   ├── product_lookup.py                     ← product catalog reader
│   ├── prompts.py                            ← ANALYSIS_PROMPT + RESPONSE_PROMPT
│   ├── run_demo_scenarios.py                 ← runs 7 scripted scenarios against /chat
│   ├── tests/
│   │   ├── conftest.py                       ← isolates orders CSV per test
│   │   └── test_order_lookup.py              ← 17 tests (lookups, create_order, catalog)
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env / .env.example                   ← ANTHROPIC_API_KEY (not committed)
│
└── frontend/
    ├── src/
    │   ├── App.js                  ← session state + router across 4 tabs
    │   ├── api.js                  ← getProducts/getOrders/buyProduct/sendChatMessage/getHealth
    │   ├── index.js, index.css
    │   ├── pages/
    │   │   ├── Login.js            ← customer ID + name entry
    │   │   ├── Home.js             ← product grid with category + search filters
    │   │   ├── Orders.js           ← orders list with status filter + expandable rows
    │   │   ├── Profile.js          ← customer card + spend stats + /stats panel
    │   │   └── Support.js          ← full-page chat (replaces SupportChat widget)
    │   └── components/
    │       ├── Header.js           ← sticky header w/ tab nav + user pill
    │       ├── ProductCard.js      ← product tile with Buy Now
    │       ├── OrderCard.js        ← order status card shown inline in chat
    │       ├── ChatMessage.js      ← message + badges + confidence bars + entities
    │       └── EscalationBanner.js ← red pulsing banner shown when escalate=true
    ├── index.html, vite.config.js
    ├── .env.development            ← REACT_APP_API_URL=http://localhost:8000
    ├── .env.production             ← REACT_APP_API_URL=https://YOUR_CLOUD_RUN_URL
    └── package.json                ← React 18 + Vite 5
```

Differences from the original spec:
- React build tool is **Vite** (not CRA). Page paths land in `src/pages/`.
- No `OrderList.js` or `SupportChat.js` components — `Orders.js` page replaces
  the former, and the Support page hosts the chat directly.
- A canonical orders CSV is kept alongside the live one so tests don't pollute
  demo data; `conftest.py` rebinds `order_lookup.DATA_PATH` per test.

---

## THE TWO DATABASES

### products_database.csv

Columns: product_id, name, brand, price, category, description, in_stock, image_url

Use 50 products across 6 categories so the store looks full and real.
The professor needs to see variety — like a real store catalog.

Categories and products:

SHOES (8 products)
```
P001, Nike Air Max 270, Nike, 129.99, Shoes, Lightweight running shoe with Air unit heel, true
P002, Adidas Ultraboost 23, Adidas, 189.99, Shoes, Responsive running shoe with Boost midsole, true
P003, New Balance 990v6, New Balance, 184.99, Shoes, Made in USA premium running shoe, true
P004, Converse Chuck Taylor All Star, Converse, 64.99, Shoes, Classic canvas high top sneaker, true
P005, Vans Old Skool, Vans, 69.99, Shoes, Classic skate shoe with side stripe, true
P006, Brooks Ghost 15, Brooks, 139.99, Shoes, Versatile everyday running shoe, true
P007, Hoka Clifton 9, Hoka, 139.99, Shoes, Maximum cushion road running shoe, true
P008, Timberland 6-Inch Boot, Timberland, 198.99, Shoes, Waterproof nubuck leather boot, true
```

ELECTRONICS (15 products)
```
P009, Sony WH-1000XM5, Sony, 279.99, Electronics, Industry-leading noise cancelling headphones, true
P010, Apple AirPods Pro 2nd Gen, Apple, 249.99, Electronics, Active noise cancellation earbuds, true
P011, Samsung Galaxy S24, Samsung, 799.99, Electronics, Flagship Android smartphone, true
P012, Bose QuietComfort 45, Bose, 329.99, Electronics, Wireless Bluetooth headphones, true
P013, Canon EOS R50, Canon, 679.99, Electronics, 24.2MP mirrorless camera, true
P014, Nintendo Switch OLED, Nintendo, 349.99, Electronics, Gaming console with OLED screen, true
P015, Kindle Paperwhite 11th Gen, Amazon, 139.99, Electronics, 6.8 inch display waterproof e-reader, true
P016, Fitbit Charge 6, Fitbit, 159.99, Electronics, Advanced fitness and health tracker, true
P017, GoPro Hero 12 Black, GoPro, 399.99, Electronics, 5.3K waterproof action camera, true
P018, Anker PowerCore 26800, Anker, 59.99, Electronics, 26800mAh portable charger, true
P019, Logitech MX Master 3S, Logitech, 99.99, Electronics, Advanced wireless mouse, true
P020, Dell 27 4K Monitor, Dell, 549.99, Electronics, 27 inch IPS 4K USB-C monitor, true
P021, Samsung T7 SSD 1TB, Samsung, 89.99, Electronics, Portable solid state drive, true
P022, Jabra Evolve2 55, Jabra, 449.99, Electronics, Professional wireless headset, true
P023, Tile Pro Tracker, Tile, 34.99, Electronics, Bluetooth item finder, true
```

CLOTHING (10 products)
```
P024, Levi 501 Original Jeans, Levis, 89.99, Clothing, Classic straight leg jeans, true
P025, North Face Puffer Jacket, North Face, 229.99, Clothing, 550-fill down insulated jacket, true
P026, Patagonia Nano Puff Jacket, Patagonia, 199.99, Clothing, Lightweight insulated jacket, true
P027, Champion Reverse Weave Hoodie, Champion, 64.99, Clothing, Classic fleece pullover hoodie, true
P028, Columbia Fleece Jacket, Columbia, 89.99, Clothing, Steens Mountain full zip fleece, true
P029, Under Armour Tech Tee, Under Armour, 29.99, Clothing, Loose fit training t-shirt, true
P030, Carhartt Beanie, Carhartt, 19.99, Clothing, Acrylic watch hat, true
P031, Hanes Crewneck 3-Pack, Hanes, 34.99, Clothing, Comfort blend crewneck t-shirts, true
P032, Eddie Bauer Down Vest, Eddie Bauer, 119.99, Clothing, 650-fill power down vest, true
P033, Smartwool Merino Socks 4-Pack, Smartwool, 54.99, Clothing, Performance merino wool socks, true
```

KITCHEN (8 products)
```
P034, KitchenAid Stand Mixer, KitchenAid, 399.99, Kitchen, 5-quart tilt-head stand mixer, true
P035, Instant Pot Duo 7-in-1, Instant Pot, 99.99, Kitchen, 6-quart multi-use pressure cooker, true
P036, Vitamix E310 Blender, Vitamix, 349.99, Kitchen, Variable speed professional blender, true
P037, Yeti Rambler 30oz Tumbler, Yeti, 44.99, Kitchen, Vacuum insulated stainless tumbler, true
P038, Cuisinart 12-Cup Coffee Maker, Cuisinart, 79.99, Kitchen, Programmable coffee maker, true
P039, OXO Good Grips Pan Set, OXO, 119.99, Kitchen, 3-piece hard anodized cookware set, true
P040, Ninja Air Fryer 4qt, Ninja, 99.99, Kitchen, 4-quart air fryer with 4-in-1 functions, true
P041, Lodge Cast Iron Skillet 12in, Lodge, 49.99, Kitchen, Pre-seasoned cast iron skillet, true
```

HOME (5 products)
```
P042, Dyson V15 Detect, Dyson, 649.99, Home, Cordless vacuum with laser dust detection, true
P043, Roomba j7+, iRobot, 599.99, Home, Self-emptying robot vacuum, true
P044, Philips Hue Starter Kit, Philips, 199.99, Home, Smart LED bulb kit with hub, true
P045, Nest Thermostat, Google, 129.99, Home, Smart programmable thermostat, true
P046, Dyson Purifier Hot+Cool, Dyson, 549.99, Home, Air purifier heater and fan, true
```

HEALTH (4 products)
```
P047, Theragun Prime, Therabody, 299.99, Health, Percussive therapy massage device, true
P048, Withings Body+ Scale, Withings, 99.99, Health, Wi-Fi smart body composition scale, true
P049, Hydro Flask 32oz, Hydro Flask, 49.99, Health, Insulated stainless water bottle, true
P050, Garmin Forerunner 255, Garmin, 349.99, Health, GPS running smartwatch, true
```

For image_url the catalog uses Unsplash CDN URLs of the form
`https://images.unsplash.com/photo-{id}?w=400&h=400&fit=crop&auto=format&q=80`,
hand-picked per product so each tile shows a category-appropriate stock photo
(running shoe, headphones, jeans, mixer, etc.). All 50 IDs return HTTP 200;
`ProductCard.js` has an `onError` handler that swaps the broken image for the
product name as a defensive fallback.

The Home page supports filtering by category (Shoes, Electronics, Clothing,
Kitchen, Home, Health) plus a free-text search box that matches name, brand,
and description.

---

### orders_database.csv

Columns: order_id, customer_id, product_id, product_name, brand, price,
         order_date, est_delivery, actual_delivery, status, tracking_id, carrier, notes

IMPORTANT: Only one customer — C001. This is the demo user.
Total orders: 20. That is enough to cover all scenarios and look realistic.

Orders must cover all 7 statuses so every demo scenario works:

```
Order 201: Nike Air Max 270 (P001)        → In Transit
Order 202: Sony WH-1000XM5 (P009)         → Delivered
Order 203: Dyson V15 Detect (P042)        → Delayed
Order 204: KitchenAid Stand Mixer (P034)  → Processing
Order 205: Samsung Galaxy S24 (P011)      → Out for Delivery
Order 206: Patagonia Nano Puff (P026)     → Cancelled
Order 207: Vitamix E310 Blender (P036)    → Returned
Order 208: Adidas Ultraboost 23 (P002)    → Delivered
Order 209: Apple AirPods Pro (P010)       → In Transit
Order 210: Fitbit Charge 6 (P016)         → Delivered
Order 211: Instant Pot Duo (P035)         → Processing
Order 212: North Face Puffer Jacket (P025)→ In Transit
Order 213: Nintendo Switch OLED (P014)    → Delivered
Order 214: Kindle Paperwhite (P015)       → Delayed
Order 215: Theragun Prime (P047)          → In Transit
Order 216: Hoka Clifton 9 (P007)          → Processing
Order 217: Canon EOS R50 (P013)           → Delivered
Order 218: Yeti Rambler Tumbler (P037)    → Out for Delivery
Order 219: Levi 501 Jeans (P024)          → Returned
Order 220: Garmin Forerunner 255 (P050)   → In Transit
```

Use realistic dates for April–May 2026.
Tracking ID format: TRK + 8 digits (e.g. TRK00456789)
Carriers: FedEx, UPS, USPS, DHL — vary across orders

When a new order is created via POST /orders:
- order_id: 221, 222, 223... (incrementing from 220)
- customer_id: C001
- status: Processing
- order_date: today
- est_delivery: today + 5 business days
- tracking_id: TRK + random 8 digits
- carrier: random from list above
- actual_delivery: empty
- notes: empty

New orders are appended to orders_database.csv and immediately available
for the chat to query. This is how the professor buys something and asks
about it in the chat right away.

---

## BACKEND — main.py

FastAPI server. CORS must be enabled for React to call it.

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Endpoints:

GET /health
  Returns: {"status": "ok", "models_loaded": true}

GET /products
  Returns: list of all products from products_database.csv

POST /orders
  Body: {"customer_id": "C001", "product_id": "P001"}
  Action: create new order, append to orders_database.csv
  Returns: the new order record

GET /orders/{customer_id}
  Returns: all orders for that customer from orders_database.csv

POST /chat
  Body: {"text": "...", "history": [...], "customer_id": "C001"}
  Action: run pipeline, return analysis + response
  Returns: see response format below

GET /stats
  Returns: process-local counters since the server started.
  Shape:
  {
    "total_requests": 12,
    "escalations": 3,
    "avg_latency_ms": 1180,
    "tokens": {
      "input_tokens": 420,
      "output_tokens": 890,
      "cache_creation_input_tokens": 2310,
      "cache_read_input_tokens": 18480,
      "cache_hit_rate": 0.8917
    }
  }
  The Profile page renders cache_hit_rate to demonstrate that prompt caching
  on the analysis system prompt is engaged.

---

## BACKEND — prompts.py

TWO prompts. These are the most important part of the project.

The shipped `ANALYSIS_PROMPT` includes 8 worked input/output examples covering
the demo scenarios (track_order, negation with "but … thanks", critical
security, OOS, multi-entity long complaint, return). This serves two purposes:
(a) better accuracy on the negation and urgency edge cases, (b) it pushes the
prompt over Sonnet 4.6's 2048-token cache minimum so prompt caching engages.

Both prompts are sent with `cache_control: {"type": "ephemeral"}` on the
system block. After the first `/chat` request in a session, the bulk of input
tokens read from cache (visible in `/stats.tokens.cache_hit_rate`).

### ANALYSIS_PROMPT (API Call 1)

System prompt:
```
You are an NLP analysis engine for an e-commerce customer support system.
Analyze the customer message and return ONLY a valid JSON object.
No explanation. No markdown. No extra text. Just the JSON.

JSON structure:
{
  "is_oos": boolean,
  "oos_reason": string or null,
  "intent": one of exactly these values:
    track_order | cancel_order | get_refund | payment_issue |
    recover_password | return_item | contact_human_agent |
    delivery_issue | product_complaint | general_inquiry,
  "intent_confidence": float 0.0 to 1.0,
  "sentiment": one of: positive | negative | neutral,
  "sentiment_confidence": float 0.0 to 1.0,
  "sentiment_reasoning": one sentence explaining the decision,
  "urgency": one of: normal | high | critical,
  "urgency_confidence": float 0.0 to 1.0,
  "entities": [
    {"text": "extracted text", "label": "ORDER_ID | PRODUCT | BRAND | PRICE | DATE | TRACKING_ID | COLOR | SIZE"}
  ],
  "escalate": boolean
}

Out-of-scope means unrelated to e-commerce support (weather, jokes, politics, math).
Everything about orders, products, shipping, returns, payments is IN scope.

NEGATION RULES — critical, read carefully:
- "not happy but satisfied" → sentiment: neutral (but/however overrides negative)
- "not bad at all" → sentiment: positive (negated negative = positive)
- "can't say I'm disappointed" → sentiment: positive (double negation)
- "not the worst experience" → sentiment: neutral (understatement)
- "wouldn't call this great" → sentiment: negative (negated positive)
- Always read the FULL sentence before deciding. Never pattern-match on single words.

URGENCY RULES:
- critical: fraud, unauthorized account access, unauthorized charge, security incident
- high: time-sensitive event soon, long unexplained wait, repeated support failures
- normal: everything else

ESCALATION RULES:
- escalate = true if urgency is critical (always)
- escalate = true if urgency is high AND sentiment is negative
- escalate = false otherwise
```

User message format:
```
Customer ID: {customer_id}
Message: {text}
Conversation history: {history}
```

---

### RESPONSE_PROMPT (API Call 2)

System prompt:
```
You are a helpful e-commerce customer support agent.
Generate a natural, empathetic response to the customer.
Be specific — use the real order details provided.
Never make up information that is not in the context.
Keep responses under 3 sentences unless the situation requires more.
If escalating, tell the customer they will be contacted within 2 hours.
```

User message format:
```
Customer message: {text}
Intent: {intent}
Sentiment: {sentiment}
Urgency: {urgency}
Escalate: {escalate}

Order details: {order_details or "No order found for this query"}

Generate a helpful response.
```

---

## BACKEND — order_lookup.py

```python
import pandas as pd

def find_order(customer_id, order_id=None, product_name=None):
    df = pd.read_csv("data/orders_database.csv")
    customer_orders = df[df["customer_id"] == customer_id]

    if order_id:
        result = customer_orders[
            customer_orders["order_id"] == int(order_id)
        ]
        if not result.empty:
            return result.iloc[0].to_dict()

    if product_name:
        result = customer_orders[
            customer_orders["product_name"].str.contains(
                product_name, case=False, na=False
            )
        ]
        if not result.empty:
            return result.iloc[0].to_dict()

    if not order_id and not product_name:
        return customer_orders.to_dict("records")

    return None

def create_order(customer_id, product_id, product_name, brand, price):
    df = pd.read_csv("data/orders_database.csv")
    new_id = int(df["order_id"].max()) + 1
    # build new row, append, save
    # return new order dict
```

---

## BACKEND — pipeline.py

The shipped pipeline matches the original two-call shape but adds three things
that aren't in the spec sketch:

1. **Prompt caching** on the analysis (and response) system prompt via
   `cache_control: {"type": "ephemeral"}` so repeat demos amortize input cost.
2. **Multi-order support.** Both `ORDER_ID` and `PRODUCT`/`BRAND` entities are
   collected (deduped) and ALL matching orders are looked up. The response
   prompt is told to address each order explicitly. The pipeline returns:
     - `order` (first match — backward-compat for older UI code)
     - `orders` (the full list, used by ChatMessage to render multiple cards)
3. **Server-side escalation safety net** in `_normalize_analysis()`: even if
   the model returns `escalate: false`, the server forces `escalate=true` when
   `urgency == "critical"`, or when `urgency == "high"` and `sentiment == "negative"`.

Robust JSON extraction: `_extract_json()` first tries `json.loads`, then falls
back to a `{ ... }` regex match before returning a safe default. `usage` from
each API call is captured and merged so `/stats` can compute cache hit rate.

---

## BACKEND — requirements.txt

```
fastapi==0.115.0
uvicorn==0.30.0
anthropic>=0.40.0
pandas>=2.2.0
python-dotenv>=1.0.0
pydantic>=2.7.0
```

---

## BACKEND — .env

```
ANTHROPIC_API_KEY=your_key_here
ANTHROPIC_MODEL=claude-sonnet-4-6   # optional override
```

Load with:
```python
from dotenv import load_dotenv
load_dotenv()
```

The repo includes `.env.example` as a template. The real `.env` is gitignored.

---

## BACKEND — Dockerfile

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8080
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
```

---

## FRONTEND — Design

Clean, professional, dark navy theme matching the existing Demo-2 slides.
Primary color: #6366f1 (indigo/purple)
Background: #0f172a (dark navy)
Cards: #1e293b
Text: white and #94a3b8

Keep it simple. No complex animations except the escalation banner pulse.

---

## FRONTEND — api.js

All backend calls go through this one file.

```javascript
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000"

export const getProducts = async () => {
  const res = await fetch(`${API_URL}/products`)
  return res.json()
}

export const getOrders = async (customerId) => {
  const res = await fetch(`${API_URL}/orders/${customerId}`)
  return res.json()
}

export const buyProduct = async (customerId, productId) => {
  const res = await fetch(`${API_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customer_id: customerId, product_id: productId })
  })
  return res.json()
}

export const sendChatMessage = async (text, history, customerId) => {
  const res = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, history, customer_id: customerId })
  })
  return res.json()
}
```

---

## FRONTEND — App.js

Two states: logged out (show Login) and logged in (show Header + active page).
Owns `session = {customerId, name}`, `page` (`home | orders | profile | support`),
plus the cached `products`, `orders`, and `chatMessages` arrays so navigating
between tabs does NOT reset the conversation.

On login, fetches `/products` and `/orders/{customerId}` once. Buy Now calls
`POST /orders` then re-fetches the orders list and shows a toast.

---

## FRONTEND — Login.js

Centered form. Two inputs: Customer ID (defaults to `C001`) and Name.
On submit: calls `onLogin(customerId, name)` which sets the session.

---

## FRONTEND — Home.js

The product browse page. Calls `GET /products` (via App on mount).
- Hero card with welcome line + "Open Support Chat" shortcut
- Filter pills: All / Shoes / Electronics / Clothing / Kitchen / Home / Health
- Free-text search box matching name, brand, description
- Responsive product grid (`auto-fill, minmax(220px, 1fr)`)
- Skeleton shimmer placeholders while products load

Each product tile (`ProductCard.js`) shows brand, name, description, price,
and a Buy Now button that calls `POST /orders`.

---

## FRONTEND — Orders.js

Customer's orders list. Reads from the cached `orders` prop (refetched after
each purchase by App).
- Status filter pills with per-status counts (All, Processing, In Transit,
  Out for Delivery, Delivered, Delayed, Cancelled, Returned)
- Newest order first
- Each row expands to show order date, ETA / actual delivery, carrier,
  tracking ID, and notes (e.g. "Returned - size too small")

---

## FRONTEND — Profile.js

Customer overview. Two-column layout (collapses to one on mobile).
- Identity card: avatar with initials, customer ID, "Active Member" pill,
  shortcuts to Orders and Support
- Stats row: Total orders, Lifetime spend (excludes Cancelled/Returned),
  In transit count, Delivered count
- Status breakdown bars (per-status count + percentage of total)
- "Support activity (this session)" panel rendered from `GET /stats`:
  chat requests, escalations, avg latency, cache hit rate, plus token
  totals (cached read / cache write / uncached input / output)

---

## FRONTEND — Support.js (the chat)

Replaces the spec's floating SupportChat widget. Full-page chat surface.
- Header: page title + AI status dot (green if `/health` returns
  `models_loaded: true`, red if API key missing) + "New conversation" button
- Suggestion chips above the input — dynamically built from the customer's
  actual orders (e.g. "Where is my order 215?" picked from an In Transit row,
  "Tell me about orders 201 and 209" when 2+ orders exist)
- Message list with a typing indicator while a response is in flight
- Input + Send (disabled while busy or if API key missing)

On send:
- Append user message + `{role: "typing"}` placeholder
- Build `history` from prior `user`/`bot` messages mapped to
  `{role: "user" | "assistant", content}`
- Call `sendChatMessage(text, history, customerId)`
- Replace typing placeholder with the bot reply, including `analysis`,
  `order`, `orders`, `latency_ms` for ChatMessage to render
- If the reply contained any orders, refresh the global orders list (so a
  newly-mentioned order surfaces in the Orders tab)

---

## FRONTEND — ChatMessage.js

Bot messages show, in order:
- Response text rendered with a tiny markdown helper that supports `**bold**`,
  `` `inline code` ``, paragraph breaks (`\n\n`), single newlines (`<br>`),
  and `-`/`*` bulleted lists. React escapes content by default, so it's XSS-safe.
- Three badge pills: [intent] [sentiment] [urgency]
  - intent: purple badge
  - sentiment: green (positive) / gray (neutral) / red (negative)
  - urgency: blue (normal) / amber (high) / red pulsing (critical)
- Three confidence bars below badges, color-thresholded:
  green ≥ 85%, amber 65–84%, red < 65%
- One-line `sentiment_reasoning` rendered as a quote
- OrderCard(s) inline:
  - if `msg.orders` has length > 1, one OrderCard per order
  - else if `msg.order` present, a single OrderCard
- EscalationBanner if `escalate = true`
- Entity chips with `text · LABEL` for any extracted entities
- Tail line with `latency_ms`

---

## FRONTEND — OrderCard.js

Shown inline in chat when an order is found.

Shows:
- Order ID and status (color coded)
- Product name
- Price
- ETA or actual delivery date
- Tracking number and carrier

Status colors:
- In Transit: blue
- Delivered: green
- Processing: gray
- Delayed: orange
- Out for Delivery: blue pulsing
- Cancelled: red
- Returned: gray

---

## FRONTEND — EscalationBanner.js

Red banner with pulsing dot.
Text: "This case has been escalated to our support team. You will be contacted within 2 hours."
Only shown when escalate = true in the API response.

---

## FRONTEND — .env.development

```
REACT_APP_API_URL=http://localhost:8000
```

## FRONTEND — .env.production

```
REACT_APP_API_URL=https://YOUR_CLOUD_RUN_URL
```

---

## THE CHAT API RESPONSE FORMAT

The /chat endpoint returns this shape every time:

```json
{
  "is_oos": false,
  "oos_reason": null,
  "intent": "track_order",
  "intent_confidence": 0.94,
  "sentiment": "negative",
  "sentiment_confidence": 0.88,
  "sentiment_reasoning": "Customer expresses frustration about late delivery",
  "urgency": "high",
  "urgency_confidence": 0.81,
  "entities": [
    {"text": "201", "label": "ORDER_ID"},
    {"text": "Nike Air Max 270", "label": "PRODUCT"}
  ],
  "escalate": true,
  "order": { /* first matched order — backward-compat */ },
  "orders": [ /* full list of matched orders, possibly 0..N */ ],
  "response": "I sincerely apologise for the delay on your Nike Air Max 270 order 201. ...",
  "latency_ms": 1240,
  "usage": {
    "input_tokens": 18,
    "output_tokens": 245,
    "cache_creation_input_tokens": 0,
    "cache_read_input_tokens": 2310
  }
}
```

Each order in `orders` (and the single `order`) has the shape:
```json
{
  "order_id": 201,
  "customer_id": "C001",
  "product_id": "P001",
  "product_name": "Nike Air Max 270",
  "brand": "Nike",
  "price": 129.99,
  "order_date": "Apr 28 2026",
  "est_delivery": "May 8 2026",
  "actual_delivery": "",
  "status": "In Transit",
  "tracking_id": "TRK00456789",
  "carrier": "FedEx",
  "notes": ""
}
```

If `is_oos` is true, the pipeline short-circuits and returns a canned redirect
response without making the second API call. `order` is null and `orders` is
omitted in that path.

---

## DEMO SCENARIOS — ALL MUST WORK

These are exactly what the professor will test. Build until all pass.

```
1. "Where is my order 201?"
   → Returns real status + ETA + tracking from database

2. "When will my Nike shoes arrive?"
   → No order ID — searches by product name for C001's orders
   → Finds order 201, returns real data

3. "My order 203 is two weeks late and I am really frustrated"
   → Negative sentiment, high urgency, escalate = true
   → Escalation banner fires

4. "I'm not happy but my order 202 did arrive eventually, thanks"
   → Sentiment must be NEUTRAL not negative
   → No escalation

5. "Someone accessed my account without permission"
   → Critical urgency, escalate = true immediately

6. "What is the weather today?"
   → OOS blocked, polite redirect, no model runs further

7. Five-line complaint with order ID, product, price, tracking
   → All entities extracted correctly
   → Correct intent, sentiment, urgency

8. Professor buys a new product, immediately asks about it in chat
   → Chat finds the brand new order
   → Returns Processing status with ETA
```

---

## RUN LOCALLY

Backend:
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # then edit .env to put in a real ANTHROPIC_API_KEY
uvicorn main:app --reload --port 8000
```

Run the backend test suite (no API key needed — these only exercise the
order/product modules):
```bash
cd backend
.venv/bin/pytest -q     # 17 tests
```

Frontend (Vite, not CRA):
```bash
cd frontend
npm install
npm start               # vite --port 3000 --host
# opens http://localhost:3000
```

Test the chat endpoint directly:
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"text": "where is my order 201", "history": [], "customer_id": "C001"}'
```

Run the 7 scripted demo scenarios end-to-end against a live backend:
```bash
cd backend
python run_demo_scenarios.py
```

---

## DEPLOY

Backend to Cloud Run:
```bash
cd backend
gcloud builds submit --tag gcr.io/msda-480608/project9-api
gcloud run deploy project9-api \
  --image gcr.io/msda-480608/project9-api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 2Gi \
  --set-env-vars ANTHROPIC_API_KEY=your_key
```

Frontend to Firebase:
```bash
cd frontend
npm run build
firebase deploy
```

---

## CONSTRAINTS / GUARDRAILS

- React state holds the customer session — no `localStorage`
- The Claude API is never called from React — always through FastAPI `/chat`
- API URL flows through `process.env.REACT_APP_API_URL` (set in
  `.env.development` / `.env.production`); never hardcoded in components
- Default model is `claude-sonnet-4-6`; can be overridden with
  `ANTHROPIC_MODEL` env var
- No auth beyond the customer-ID login form
- Plain JavaScript only (no TypeScript)
- Plain CSS + inline styles only (no Tailwind / styled-components)

KNOWN DRIFT FROM ORIGINAL SPEC (decided to keep):
- 4-tab logged-in layout (Home, Orders, Profile, Support) instead of one Main
  page with a floating chat widget. Chat moved to its own tab.
- CSV is re-read per request rather than cached at startup. Spec called for
  the cache, but `create_order` writes to the same file and a naive cache
  would go stale; for a demo the disk hit is negligible compared to two LLM
  calls. Revisit if scaling.

---

## WHAT THE PROFESSOR CARES ABOUT

1. The chat handles negation correctly
   "I'm not happy but satisfied" must return NEUTRAL not NEGATIVE

2. The chat handles long messages
   5-line complaints must still extract all entities and return correct analysis

3. The order lookup is real
   When a customer asks about order 201 the response must use actual database data
   not a generic template

4. Buy Now creates a real order
   Professor buys something, asks about it in chat, chat knows immediately

5. Escalation fires correctly
   Critical urgency always escalates
   High urgency + negative sentiment always escalates

6. The system works end to end
   Not just individual models working in isolation
   The full flow: message → analysis → lookup → response → UI renders

---

## STATUS

Backend: built, all 17 tests passing, demo scenario script in place.
Frontend: built (Vite + React 18), 4-tab layout wired to all backend
endpoints, chat surface live with badges/order cards/escalation banner.
Caching: prompt caching enabled and visible in /stats.

Original build order, for reference:
1. CSVs (products_database.csv, orders_database.csv)
2. order_lookup.py + tests
3. prompts.py + the 8 worked examples for caching threshold
4. pipeline.py wiring two API calls + order lookup + safety nets
5. main.py FastAPI wrapper with /health, /products, /orders, /chat, /stats
6. React frontend: Login → Header → Home/Orders/Profile/Support pages
7. Local end-to-end: login, buy, ask in chat, see real response
8. Deploy backend to Cloud Run, frontend to Firebase
9. Re-run demo scenarios on live URL
import React, { useEffect, useMemo, useRef, useState } from "react";
import { sendChatMessage, getHealth } from "../api";
import ChatMessage from "../components/ChatMessage";

const FALLBACK_SUGGESTIONS = [
  "Where is my order 201?",
  "Show me all orders that are in transit",
  "Which orders will arrive this week?",
  "When will my Nike shoes arrive?",
  "My order 203 is two weeks late and I am really frustrated",
  "I'm not happy but my order 202 did arrive eventually, thanks",
  "Someone accessed my account without permission",
];

function buildSuggestions(orders) {
  if (!orders || orders.length === 0) return FALLBACK_SUGGESTIONS;
  const byStatus = (s) => orders.find((o) => o.status === s);
  const inTransit = byStatus("In Transit") || byStatus("Out for Delivery");
  const delayed = byStatus("Delayed");
  const delivered = byStatus("Delivered");
  const list = [];
  if (inTransit) list.push(`Where is my order ${inTransit.order_id}?`);
  if (delayed)
    list.push(
      `My order ${delayed.order_id} is delayed and I'm really frustrated`
    );
  if (delivered)
    list.push(
      `I'm not happy but my order ${delivered.order_id} did arrive eventually, thanks`
    );
  if (orders.length >= 2) {
    list.push(`Tell me about orders ${orders[0].order_id} and ${orders[1].order_id}`);
  }
  list.push("Show me all orders that are in transit");
  list.push("Which orders will arrive this week?");
  list.push("Someone accessed my account without permission");
  return list;
}

export default function Support({
  customerId,
  orders,
  onRefreshOrders,
  chatMessages,
  setChatMessages,
  resetChat,
}) {
  const SUGGESTIONS = useMemo(() => buildSuggestions(orders), [orders]);
  const messages = chatMessages;
  const setMessages = setChatMessages;
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [healthy, setHealthy] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    getHealth()
      .then((h) => setHealthy(!!h.models_loaded))
      .catch(() => setHealthy(false));
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const send = async (textArg) => {
    const text = (textArg ?? input).trim();
    if (!text || busy) return;

    const newUser = { role: "user", text };
    const history = messages
      .filter((m) => m.role === "user" || m.role === "bot")
      .map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      }));

    setMessages((prev) => [...prev, newUser, { role: "typing" }]);
    setInput("");
    setBusy(true);

    try {
      const result = await sendChatMessage(text, history, customerId);
      setMessages((prev) => {
        const without = prev.filter((m) => m.role !== "typing");
        return [
          ...without,
          {
            role: "bot",
            text: result.response,
            analysis: result,
            order: result.order,
            orders: result.orders,
            latency_ms: result.latency_ms,
          },
        ];
      });
      if (
        (result.order || (result.orders && result.orders.length)) &&
        onRefreshOrders
      ) {
        onRefreshOrders();
      }
    } catch (err) {
      setMessages((prev) => {
        const without = prev.filter((m) => m.role !== "typing");
        return [
          ...without,
          {
            role: "bot",
            text: `Sorry — couldn't reach the support backend. (${err.message})`,
            analysis: { is_oos: true },
          },
        ];
      });
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    resetChat();
    setInput("");
  };

  const statusLabel =
    healthy === null
      ? "Connecting…"
      : healthy
        ? "Online · ready to help"
        : "Offline · API key not configured";

  return (
    <main
      style={{
        padding: "24px 32px",
        maxWidth: 1200,
        margin: "0 auto",
        display: "grid",
        gridTemplateRows: "auto 1fr",
        gap: 16,
        height: "calc(100vh - 76px)",
        boxSizing: "border-box",
      }}
    >
      {/* Page heading */}
      <section
        className="fade-up"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Customer support
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              flexWrap: "wrap",
            }}
          >
            <h1
              className="display-tight"
              style={{
                fontSize: "clamp(28px, 4vw, 38px)",
                margin: 0,
                fontWeight: 700,
                letterSpacing: "-0.03em",
              }}
            >
              How can we help?
            </h1>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "5px 12px 5px 10px",
                fontSize: 12,
                color:
                  healthy === false
                    ? "var(--hot-deep)"
                    : healthy
                      ? "var(--accent-deep)"
                      : "var(--ink-muted)",
                background:
                  healthy === false
                    ? "var(--hot-tint)"
                    : healthy
                      ? "var(--accent-tint)"
                      : "var(--surface-2)",
                borderRadius: "var(--radius-pill)",
                fontWeight: 600,
              }}
            >
              <span
                className={healthy ? "pulse-dot" : ""}
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background:
                    healthy === false
                      ? "var(--hot)"
                      : healthy
                        ? "var(--accent)"
                        : "var(--ink-fade)",
                  color:
                    healthy === false
                      ? "var(--hot)"
                      : healthy
                        ? "var(--accent)"
                        : "var(--ink-fade)",
                  display: "inline-block",
                }}
              />
              {statusLabel}
            </span>
          </div>
        </div>
        <button
          onClick={reset}
          disabled={messages.length <= 1}
          className="btn btn-ghost"
          style={{ padding: "10px 16px", fontSize: 12.5 }}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 8a6 6 0 0 1 10.5-3.9" />
            <path d="M13 2.5v3h-3" />
            <path d="M14 8a6 6 0 0 1-10.5 3.9" />
            <path d="M3 13.5v-3h3" />
          </svg>
          New chat
        </button>
      </section>

      {/* Chat container */}
      <section
        className="card"
        style={{
          display: "grid",
          gridTemplateRows: "1fr auto auto",
          minHeight: 0,
          padding: 0,
          overflow: "hidden",
        }}
      >
        <div
          ref={scrollRef}
          className="scroll-y"
          style={{
            padding: "24px 28px 16px",
            minHeight: 0,
          }}
        >
          {messages.map((m, i) => (
            <ChatMessage key={i} msg={m} />
          ))}
        </div>

        {messages.length <= 1 && (
          <div
            style={{
              padding: "10px 28px 14px",
              borderTop: "1px solid var(--rule-soft)",
              background: "var(--bg-tint)",
            }}
          >
            <div
              className="eyebrow"
              style={{
                fontSize: 10,
                marginBottom: 10,
                color: "var(--ink-muted)",
              }}
            >
              Suggested questions
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  disabled={busy}
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--rule)",
                    padding: "7px 12px",
                    borderRadius: "var(--radius-pill)",
                    fontSize: 12.5,
                    color: "var(--ink-soft)",
                    cursor: busy ? "not-allowed" : "pointer",
                    opacity: busy ? 0.5 : 1,
                    transition: "all 160ms",
                    fontWeight: 500,
                  }}
                  onMouseEnter={(e) => {
                    if (!busy) {
                      e.currentTarget.style.background = "var(--ink)";
                      e.currentTarget.style.color = "#fff";
                      e.currentTarget.style.borderColor = "var(--ink)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "var(--surface)";
                    e.currentTarget.style.color = "var(--ink-soft)";
                    e.currentTarget.style.borderColor = "var(--rule)";
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div
          style={{
            padding: "14px 18px",
            borderTop: "1px solid var(--rule-soft)",
            background: "var(--surface)",
            display: "flex",
            gap: 10,
            alignItems: "center",
          }}
        >
          <div
            style={{
              flex: 1,
              position: "relative",
              display: "flex",
              alignItems: "center",
              background: "var(--surface-2)",
              borderRadius: "var(--radius-pill)",
              padding: "4px 4px 4px 18px",
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask about your orders, returns, deliveries…"
              disabled={busy || healthy === false}
              style={{
                flex: 1,
                background: "transparent",
                border: 0,
                outline: 0,
                fontSize: 14,
                padding: "10px 6px",
                color: "var(--ink)",
              }}
            />
            <button
              onClick={() => send()}
              disabled={busy || !input.trim() || healthy === false}
              className="btn btn-buy"
              style={{
                padding: "9px 18px",
                fontSize: 12.5,
                minWidth: 76,
              }}
              aria-label="Send message"
            >
              {busy ? (
                <span className="spinner" />
              ) : (
                <>
                  Send
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2 8h11" />
                    <path d="m9 4 4 4-4 4" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

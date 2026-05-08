import React from "react";
import OrderCard from "./OrderCard";
import EscalationBanner from "./EscalationBanner";

// Tiny safe markdown — **bold**, `code`, paragraphs, single newlines, - bullets.
function renderInline(text, key) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/);
  return (
    <React.Fragment key={key}>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**")) {
          return (
            <strong key={i} style={{ fontWeight: 700, color: "var(--ink)" }}>
              {p.slice(2, -2)}
            </strong>
          );
        }
        if (p.startsWith("`") && p.endsWith("`")) {
          return (
            <code
              key={i}
              className="mono"
              style={{
                background: "var(--surface-2)",
                padding: "1px 6px",
                borderRadius: 4,
                fontSize: "0.92em",
                color: "var(--ink)",
              }}
            >
              {p.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={i}>{p}</React.Fragment>;
      })}
    </React.Fragment>
  );
}

function renderMarkdown(text) {
  if (!text) return null;
  const paragraphs = text.split(/\n{2,}/);
  return paragraphs.map((p, i) => {
    const lines = p.split(/\n/);
    const isAllBullets = lines.every((l) => /^\s*[-*]\s+/.test(l));
    if (isAllBullets && lines.length >= 1) {
      return (
        <ul
          key={i}
          style={{
            margin: "8px 0 4px",
            paddingLeft: 0,
            listStyle: "none",
          }}
        >
          {lines.map((l, j) => (
            <li
              key={j}
              style={{
                position: "relative",
                paddingLeft: 18,
                marginBottom: 5,
                lineHeight: 1.55,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: 4,
                  top: "0.6em",
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: "var(--accent)",
                }}
              />
              {renderInline(l.replace(/^\s*[-*]\s+/, ""), j)}
            </li>
          ))}
        </ul>
      );
    }
    return (
      <p
        key={i}
        style={{
          margin: i === 0 ? "0 0 6px" : "6px 0",
          lineHeight: 1.6,
        }}
      >
        {lines.map((l, j) => (
          <React.Fragment key={j}>
            {renderInline(l, j)}
            {j < lines.length - 1 && <br />}
          </React.Fragment>
        ))}
      </p>
    );
  });
}

const sentimentStyle = (s) => {
  if (s === "positive")
    return { fg: "var(--accent-deep)", bg: "var(--accent-tint)" };
  if (s === "negative")
    return { fg: "var(--hot-deep)", bg: "var(--hot-tint)" };
  return { fg: "var(--ink-soft)", bg: "var(--surface-2)" };
};
const urgencyStyle = (u) => {
  if (u === "critical")
    return { fg: "var(--hot-deep)", bg: "var(--hot-tint)" };
  if (u === "high")
    return { fg: "var(--warn)", bg: "var(--warn-soft)" };
  return { fg: "var(--info)", bg: "var(--info-soft)" };
};

function Pill({ label, value, fg, bg }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: "var(--radius-pill)",
        fontSize: 11,
        fontWeight: 600,
        background: bg,
        color: fg,
      }}
    >
      <span
        style={{
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          opacity: 0.65,
        }}
      >
        {label}
      </span>
      {value}
    </span>
  );
}

function ConfBar({ label, value }) {
  const pct = Math.round((Number(value) || 0) * 100);
  return (
    <div style={{ flex: 1, minWidth: 100 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10,
          fontWeight: 600,
          color: "var(--ink-muted)",
          marginBottom: 5,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
        }}
      >
        <span>{label}</span>
        <span className="tabular" style={{ color: "var(--ink)" }}>
          {pct}%
        </span>
      </div>
      <div className="conf-bar">
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function BotAvatar() {
  return (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: "50%",
        background: "linear-gradient(135deg, #1c8f4f 0%, #0f5b32 100%)",
        color: "#fff",
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
        boxShadow: "0 4px 12px rgba(28, 143, 79, 0.3)",
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2.5" y="4" width="11" height="9" rx="2.5" />
        <path d="M8 1.5v2.5" />
        <circle cx="8" cy="2" r="0.6" fill="currentColor" />
        <circle cx="6" cy="8.2" r="0.8" fill="currentColor" />
        <circle cx="10" cy="8.2" r="0.8" fill="currentColor" />
        <path d="M6.5 11h3" />
      </svg>
    </div>
  );
}

export default function ChatMessage({ msg }) {
  if (msg.role === "user") {
    return (
      <div
        className="fade-up"
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: 16,
        }}
      >
        <div
          style={{
            maxWidth: "78%",
            background: "var(--ink)",
            color: "#fff",
            padding: "10px 14px",
            fontSize: 14,
            lineHeight: 1.5,
            borderRadius: "18px 18px 4px 18px",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            boxShadow: "var(--shadow-1)",
          }}
        >
          {msg.text}
        </div>
      </div>
    );
  }

  if (msg.role === "typing") {
    return (
      <div
        className="fade-up"
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 16,
          alignItems: "flex-end",
        }}
      >
        <BotAvatar />
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--rule)",
            padding: "12px 16px",
            borderRadius: "18px 18px 18px 4px",
            display: "inline-flex",
            alignItems: "center",
            boxShadow: "var(--shadow-1)",
          }}
        >
          <span className="type-dot" />
          <span className="type-dot" />
          <span className="type-dot" />
        </div>
      </div>
    );
  }

  // bot
  const a = msg.analysis || {};
  const showMeta = !a.is_oos && a.intent;

  return (
    <div
      className="fade-up"
      style={{
        display: "flex",
        gap: 10,
        marginBottom: 22,
        alignItems: "flex-start",
        maxWidth: "92%",
      }}
    >
      <BotAvatar />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 6,
          }}
        >
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--ink)",
            }}
          >
            SHOP9 Assistant
          </span>
        </div>

        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--rule)",
            padding: "12px 16px",
            borderRadius: "4px 16px 16px 16px",
            fontSize: 14,
            lineHeight: 1.6,
            color: "var(--ink-soft)",
            boxShadow: "var(--shadow-1)",
          }}
        >
          {renderMarkdown(msg.text)}
        </div>

        {showMeta && (
          <div
            style={{
              marginTop: 10,
              padding: "12px 14px",
              background: "var(--bg-tint)",
              border: "1px solid var(--rule-soft)",
              borderRadius: "var(--radius-md)",
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 6,
                marginBottom: 12,
              }}
            >
              <Pill
                label="Intent"
                value={String(a.intent).replace(/_/g, " ")}
                fg="var(--ink)"
                bg="var(--surface)"
              />
              <Pill
                label="Sentiment"
                value={a.sentiment || "neutral"}
                {...sentimentStyle(a.sentiment)}
              />
              <Pill
                label="Urgency"
                value={a.urgency || "normal"}
                {...urgencyStyle(a.urgency)}
              />
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 16,
              }}
            >
              <ConfBar label="Intent" value={a.intent_confidence} />
              <ConfBar label="Sentiment" value={a.sentiment_confidence} />
              <ConfBar label="Urgency" value={a.urgency_confidence} />
            </div>

          </div>
        )}

        {Array.isArray(msg.orders) && msg.orders.length > 1
          ? msg.orders.map((o) => <OrderCard key={o.order_id} order={o} />)
          : msg.order && <OrderCard order={msg.order} />}

        {a.escalate && <EscalationBanner />}

        {Array.isArray(a.entities) && a.entities.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <div
              className="eyebrow"
              style={{
                fontSize: 9.5,
                color: "var(--ink-muted)",
                marginBottom: 6,
              }}
            >
              Detected entities
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {a.entities.map((e, i) => (
                <span
                  key={i}
                  style={{
                    fontSize: 11,
                    padding: "3px 9px 3px 4px",
                    background: "var(--surface)",
                    border: "1px solid var(--rule)",
                    borderRadius: "var(--radius-pill)",
                    color: "var(--ink)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontWeight: 500,
                  }}
                >
                  <span
                    className="mono"
                    style={{
                      fontSize: 8.5,
                      letterSpacing: "0.04em",
                      background: "var(--surface-2)",
                      padding: "2px 6px",
                      borderRadius: 999,
                      color: "var(--ink-muted)",
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    {e.label}
                  </span>
                  {e.text}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

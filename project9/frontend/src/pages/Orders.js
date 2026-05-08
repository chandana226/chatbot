import React, { useMemo, useState } from "react";
import { statusColor, StatusPill, noteTone, NoteIcon } from "../components/OrderCard";

const STATUS_FILTERS = [
  "All",
  "Processing",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Delayed",
  "Cancelled",
  "Returned",
];

export default function Orders({ orders, onNavigate }) {
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState(null);

  const counts = useMemo(() => {
    const map = { All: orders.length };
    for (const o of orders) map[o.status] = (map[o.status] || 0) + 1;
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    let list = orders;
    if (filter !== "All") list = list.filter((o) => o.status === filter);
    return list.slice().reverse();
  }, [orders, filter]);

  return (
    <main style={{ padding: "32px 32px 80px", maxWidth: 1200, margin: "0 auto" }}>
      {/* Header */}
      <section
        className="fade-up"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          alignItems: "end",
          marginBottom: 28,
          gap: 24,
        }}
      >
        <div>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            Account · Order history
          </div>
          <h1
            className="display-tight"
            style={{
              fontSize: "clamp(36px, 5vw, 56px)",
              lineHeight: 0.95,
              margin: 0,
              fontWeight: 700,
              letterSpacing: "-0.035em",
            }}
          >
            Your orders
          </h1>
          <p
            style={{
              fontSize: 14,
              marginTop: 10,
              color: "var(--ink-muted)",
              lineHeight: 1.5,
            }}
          >
            <span className="tabular" style={{ color: "var(--ink)", fontWeight: 700 }}>
              {orders.length}
            </span>{" "}
            {orders.length === 1 ? "order" : "orders"} on file. Tap a row to see
            tracking, delivery dates, and notes.
          </p>
        </div>
        <button
          onClick={() => onNavigate("support")}
          className="btn btn-ghost"
          style={{ padding: "10px 16px", fontSize: 13 }}
        >
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 8c0 3.3-3.1 6-7 6a8 8 0 0 1-2.7-.5L2 14l.7-2.5A6.4 6.4 0 0 1 1 8c0-3.3 3.1-6 7-6s6 2.7 6 6Z" />
          </svg>
          Need help?
        </button>
      </section>

      {/* Status filters */}
      <div
        className="scroll-y"
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          marginBottom: 22,
          paddingBottom: 4,
        }}
      >
        {STATUS_FILTERS.map((s) => {
          const active = filter === s;
          const count = counts[s] || 0;
          const c = s === "All" ? null : statusColor(s);
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`pill ${active ? "pill-active" : ""}`}
              style={{
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
                padding: "7px 12px",
              }}
            >
              {c && (
                <span
                  className="dot"
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: c.fg,
                    display: "inline-block",
                  }}
                />
              )}
              {s}
              <span
                className="tabular"
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  background: active ? "rgba(255,255,255,0.16)" : "var(--surface-2)",
                  color: active ? "#fff" : "var(--ink-muted)",
                  padding: "1px 6px",
                  borderRadius: 999,
                  marginLeft: 2,
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div
          className="card"
          style={{
            padding: "60px 24px",
            textAlign: "center",
          }}
        >
          <div className="eyebrow" style={{ marginBottom: 10, color: "var(--ink-fade)" }}>
            {orders.length === 0 ? "Empty ledger" : "Filter result"}
          </div>
          <div
            className="display"
            style={{ fontSize: 20, fontWeight: 700, marginBottom: 6, color: "var(--ink)" }}
          >
            {orders.length === 0 ? "No orders yet" : `No ${filter.toLowerCase()} orders`}
          </div>
          <div style={{ color: "var(--ink-muted)", fontSize: 13.5, marginBottom: 18 }}>
            {orders.length === 0
              ? "Place an order from the shop to get started."
              : "Try a different filter."}
          </div>
          {orders.length === 0 && (
            <button onClick={() => onNavigate("home")} className="btn btn-buy">
              Browse the shop
            </button>
          )}
        </div>
      ) : (
        <div
          className="card-flat"
          style={{ overflow: "hidden", padding: 0 }}
        >
          {filtered.map((o, i) => {
            const c = statusColor(o.status);
            const open = expanded === o.order_id;
            return (
              <article
                key={o.order_id}
                className="fade-up"
                style={{
                  borderBottom:
                    i === filtered.length - 1 ? "0" : "1px solid var(--rule-soft)",
                  background: open ? "var(--bg-tint)" : "var(--surface)",
                  transition: "background 200ms",
                  animationDelay: `${Math.min(i, 8) * 25}ms`,
                }}
              >
                <button
                  onClick={() => setExpanded(open ? null : o.order_id)}
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: 0,
                    padding: "16px 20px",
                    display: "grid",
                    gridTemplateColumns: "1fr auto auto auto",
                    alignItems: "center",
                    gap: 16,
                    color: "var(--ink)",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: "var(--radius-md)",
                        background: c.bg,
                        color: c.fg,
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 4l6-2.5L14 4" />
                        <path d="M2 4v8l6 2.5L14 12V4" />
                        <path d="M8 6.5v8" />
                      </svg>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontFamily: "var(--font-display)",
                          fontSize: 15.5,
                          fontWeight: 600,
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          letterSpacing: "-0.01em",
                          color: "var(--ink)",
                        }}
                      >
                        {o.product_name}
                      </div>
                      <div
                        style={{
                          color: "var(--ink-muted)",
                          fontSize: 12,
                          marginTop: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 7,
                        }}
                      >
                        <span style={{ fontWeight: 500 }}>{o.brand}</span>
                        <span style={{ color: "var(--ink-fade)" }}>·</span>
                        <span className="mono" style={{ fontSize: 11 }}>
                          #{o.order_id}
                        </span>
                      </div>
                    </div>
                  </div>
                  <StatusPill status={o.status} size="sm" />
                  <div
                    className="tabular"
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 16,
                      fontWeight: 700,
                      color: "var(--ink)",
                      letterSpacing: "-0.015em",
                      minWidth: 80,
                      textAlign: "right",
                    }}
                  >
                    ${Number(o.price).toFixed(2)}
                  </div>
                  <div
                    style={{
                      color: "var(--ink-muted)",
                      transition: "transform 200ms",
                      transform: open ? "rotate(180deg)" : "rotate(0deg)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m4 6 4 4 4-4" />
                    </svg>
                  </div>
                </button>

                {open && (
                  <div
                    className="fade-up"
                    style={{
                      padding: "0 20px 20px 72px",
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                      gap: "10px 28px",
                    }}
                  >
                    <Detail label="Ordered" value={o.order_date} />
                    <Detail
                      label={o.actual_delivery ? "Delivered" : "ETA"}
                      value={o.actual_delivery || o.est_delivery || "—"}
                    />
                    <Detail label="Carrier" value={o.carrier || "—"} />
                    <Detail
                      label="Tracking #"
                      value={
                        o.tracking_id ? (
                          <code
                            className="mono"
                            style={{
                              background: "var(--surface-2)",
                              padding: "2px 8px",
                              borderRadius: 4,
                              fontSize: 11.5,
                              color: "var(--ink)",
                            }}
                          >
                            {o.tracking_id}
                          </code>
                        ) : (
                          "—"
                        )
                      }
                    />
                    {o.notes && (() => {
                      const tone = noteTone(o.status);
                      return (
                        <div
                          style={{
                            gridColumn: "1 / -1",
                            marginTop: 6,
                            padding: "12px 14px",
                            background: tone.bg,
                            borderRadius: "var(--radius-md)",
                            color: tone.fg,
                            fontSize: 13,
                            lineHeight: 1.5,
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 10,
                          }}
                        >
                          <NoteIcon kind={tone.icon} />
                          <span>{o.notes}</span>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <div
        className="eyebrow"
        style={{ fontSize: 10, color: "var(--ink-muted)", marginBottom: 4 }}
      >
        {label}
      </div>
      <div style={{ fontSize: 13, color: "var(--ink)", fontWeight: 500 }}>
        {value}
      </div>
    </div>
  );
}

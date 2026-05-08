import React, { useEffect, useMemo, useState } from "react";
import { statusColor } from "../components/OrderCard";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

export default function Profile({ name, customerId, orders, onNavigate }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/stats`)
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setStats(null));
  }, [orders]);

  const breakdown = useMemo(() => {
    const map = {};
    for (const o of orders) map[o.status] = (map[o.status] || 0) + 1;
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [orders]);

  const totalSpend = useMemo(
    () =>
      orders.reduce((sum, o) => {
        if (o.status === "Cancelled" || o.status === "Returned") return sum;
        return sum + Number(o.price || 0);
      }, 0),
    [orders]
  );

  const inTransit = orders.filter((o) =>
    ["In Transit", "Out for Delivery", "Processing"].includes(o.status)
  ).length;
  const delivered = orders.filter((o) => o.status === "Delivered").length;

  const initials = (name || "?")
    .split(/\s+/)
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <main style={{ padding: "32px 32px 80px", maxWidth: 1200, margin: "0 auto" }}>
      {/* Identity card */}
      <section
        className="fade-up card"
        style={{
          padding: 28,
          marginBottom: 24,
          display: "grid",
          gridTemplateColumns: "auto 1fr auto",
          gap: 24,
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "var(--radius-lg)",
            background: "linear-gradient(135deg, #1c8f4f 0%, #0f5b32 100%)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            fontFamily: "var(--font-display)",
            boxShadow: "0 8px 24px rgba(28, 143, 79, 0.32)",
          }}
        >
          {initials}
        </div>
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Account
          </div>
          <h1
            className="display-tight"
            style={{
              fontSize: "clamp(28px, 4vw, 38px)",
              margin: 0,
              fontWeight: 700,
              letterSpacing: "-0.03em",
            }}
          >
            {name || "Anonymous"}
          </h1>
          <div
            style={{
              marginTop: 8,
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
              fontSize: 12.5,
              color: "var(--ink-muted)",
            }}
          >
            <span
              className="mono"
              style={{
                background: "var(--surface-2)",
                color: "var(--ink)",
                padding: "3px 10px",
                borderRadius: 999,
                fontWeight: 600,
                letterSpacing: "0.02em",
              }}
            >
              {customerId}
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                color: "var(--accent-deep)",
                background: "var(--accent-tint)",
                padding: "3px 10px",
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 11.5,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "var(--accent)",
                }}
              />
              Active member
            </span>
            <span style={{ color: "var(--ink-fade)" }}>· Joined 2026</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => onNavigate("orders")}
            className="btn btn-ghost"
            style={{ padding: "10px 14px", fontSize: 12.5 }}
          >
            View orders
          </button>
          <button
            onClick={() => onNavigate("support")}
            className="btn btn-primary"
            style={{ padding: "10px 14px", fontSize: 12.5 }}
          >
            Get support
          </button>
        </div>
      </section>

      {/* Stats grid */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 14,
          marginBottom: 28,
        }}
      >
        <StatCard
          label="Total orders"
          value={orders.length}
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 4l6-2.5L14 4" />
              <path d="M2 4v8l6 2.5L14 12V4" />
              <path d="M8 6.5v8" />
            </svg>
          }
          color="var(--info)"
          bg="rgba(44, 91, 232, 0.10)"
        />
        <StatCard
          label="Lifetime spend"
          value={`$${totalSpend.toFixed(2)}`}
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 8h12M2 4h12M2 12h12" />
              <circle cx="11" cy="4" r="1" fill="currentColor" />
              <circle cx="6" cy="8" r="1" fill="currentColor" />
              <circle cx="9" cy="12" r="1" fill="currentColor" />
            </svg>
          }
          color="var(--accent)"
          bg="var(--accent-tint)"
        />
        <StatCard
          label="In transit"
          value={inTransit}
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="5" width="9" height="6" rx="0.5" />
              <path d="M10 7h3l2 2v2h-5z" />
              <circle cx="4" cy="12" r="1.4" />
              <circle cx="12" cy="12" r="1.4" />
            </svg>
          }
          color="var(--status-transit)"
          bg="rgba(44, 91, 232, 0.10)"
        />
        <StatCard
          label="Delivered"
          value={delivered}
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8.5l3.2 3 6.5-7" />
            </svg>
          }
          color="var(--status-delivered)"
          bg="var(--accent-tint)"
        />
      </section>

      {/* Two col: breakdown + telemetry */}
      <section
        className="profile-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: 18,
        }}
      >
        <div className="card" style={{ padding: 22 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 18,
            }}
          >
            <div className="eyebrow">Order status breakdown</div>
            <div
              className="tabular"
              style={{
                fontSize: 11,
                color: "var(--ink-muted)",
                fontWeight: 600,
              }}
            >
              {orders.length} {orders.length === 1 ? "order" : "orders"}
            </div>
          </div>
          {breakdown.length === 0 ? (
            <div style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
              No orders yet.
            </div>
          ) : (
            <div>
              {breakdown.map(([status, count]) => {
                const c = statusColor(status);
                const pct = Math.round((count / orders.length) * 100);
                return (
                  <div key={status} style={{ padding: "10px 0" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 7,
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          fontSize: 12.5,
                          color: "var(--ink)",
                          fontWeight: 600,
                        }}
                      >
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: c.fg,
                          }}
                        />
                        {c.label}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          color: "var(--ink-muted)",
                        }}
                      >
                        <span
                          className="tabular"
                          style={{ color: "var(--ink)", fontWeight: 700 }}
                        >
                          {count}
                        </span>
                        <span style={{ color: "var(--ink-fade)", margin: "0 6px" }}>
                          ·
                        </span>
                        <span className="tabular">{pct}%</span>
                      </span>
                    </div>
                    <div
                      style={{
                        height: 6,
                        background: "var(--surface-2)",
                        borderRadius: 999,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: c.fg,
                          borderRadius: 999,
                          transition: "width 600ms cubic-bezier(0.2,0.7,0.2,1)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Support telemetry */}
        <div className="card" style={{ padding: 22 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 18,
            }}
          >
            <div className="eyebrow">AI support telemetry</div>
            {stats?.tokens && stats.total_requests > 0 && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  background: "var(--accent-tint)",
                  color: "var(--accent-deep)",
                  padding: "4px 10px",
                  borderRadius: 999,
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: "var(--accent)",
                  }}
                />
                Cache live
              </span>
            )}
          </div>

          {stats ? (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px 18px",
                  marginBottom: 18,
                }}
              >
                <Telemetry label="Chat requests" value={stats.total_requests} />
                <Telemetry label="Escalations" value={stats.escalations} />
                <Telemetry
                  label="Avg latency"
                  value={
                    <>
                      <span className="tabular">{stats.avg_latency_ms}</span>
                      <span
                        style={{
                          fontSize: "0.45em",
                          color: "var(--ink-muted)",
                          marginLeft: 4,
                          fontWeight: 600,
                          letterSpacing: "0.06em",
                        }}
                      >
                        MS
                      </span>
                    </>
                  }
                />
                {stats.tokens && (
                  <Telemetry
                    label="Cache hit rate"
                    value={
                      <>
                        <span className="tabular">
                          {Math.round((stats.tokens.cache_hit_rate || 0) * 100)}
                        </span>
                        <span
                          style={{
                            fontSize: "0.55em",
                            color: "var(--ink-muted)",
                            fontWeight: 600,
                          }}
                        >
                          %
                        </span>
                      </>
                    }
                  />
                )}
              </div>

              {stats.tokens && stats.total_requests > 0 && (
                <div
                  style={{
                    paddingTop: 14,
                    borderTop: "1px solid var(--rule-soft)",
                  }}
                >
                  <div
                    className="eyebrow"
                    style={{
                      fontSize: 10,
                      marginBottom: 8,
                      color: "var(--ink-muted)",
                    }}
                  >
                    Token usage
                  </div>
                  <TokenLine
                    label="Cached read"
                    value={stats.tokens.cache_read_input_tokens}
                    accent
                  />
                  <TokenLine
                    label="Cache write"
                    value={stats.tokens.cache_creation_input_tokens}
                  />
                  <TokenLine
                    label="Uncached input"
                    value={stats.tokens.input_tokens}
                  />
                  <TokenLine label="Output" value={stats.tokens.output_tokens} />
                </div>
              )}
            </>
          ) : (
            <div style={{ color: "var(--ink-muted)", fontSize: 13.5 }}>
              Telemetry unavailable.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function StatCard({ label, value, icon, color, bg }) {
  return (
    <div
      className="card fade-up"
      style={{
        padding: 18,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: "var(--radius-md)",
          background: bg,
          color,
          display: "grid",
          placeItems: "center",
        }}
      >
        {icon}
      </div>
      <div>
        <div
          className="eyebrow"
          style={{ fontSize: 10, marginBottom: 4, color: "var(--ink-muted)" }}
        >
          {label}
        </div>
        <div
          className="display-tight tabular"
          style={{
            fontSize: 28,
            fontWeight: 700,
            lineHeight: 1,
            color: "var(--ink)",
            letterSpacing: "-0.025em",
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );
}

function Telemetry({ label, value }) {
  return (
    <div>
      <div className="eyebrow" style={{ fontSize: 10, marginBottom: 6 }}>
        {label}
      </div>
      <div
        className="display-tight"
        style={{
          fontSize: 26,
          fontWeight: 700,
          lineHeight: 1,
          color: "var(--ink)",
          letterSpacing: "-0.025em",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function TokenLine({ label, value, accent }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "6px 0",
        fontSize: 12,
      }}
    >
      <span style={{ color: "var(--ink-muted)", fontWeight: 500 }}>{label}</span>
      <span
        className="tabular"
        style={{
          color: accent ? "var(--accent-deep)" : "var(--ink)",
          fontWeight: accent ? 700 : 600,
        }}
      >
        {Number(value || 0).toLocaleString()}
      </span>
    </div>
  );
}

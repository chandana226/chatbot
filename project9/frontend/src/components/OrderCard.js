import React from "react";

export function statusColor(status) {
  const s = String(status || "").toLowerCase();
  if (s === "delivered")
    return { fg: "var(--status-delivered)", bg: "var(--accent-tint)", label: "Delivered" };
  if (s === "in transit")
    return { fg: "var(--status-transit)", bg: "rgba(44, 91, 232, 0.10)", label: "In transit" };
  if (s === "out for delivery")
    return { fg: "var(--status-out)", bg: "rgba(14, 165, 181, 0.10)", label: "Out for delivery" };
  if (s === "processing")
    return { fg: "var(--status-processing)", bg: "var(--surface-2)", label: "Processing" };
  if (s === "delayed")
    return { fg: "var(--status-delayed)", bg: "rgba(217, 119, 6, 0.12)", label: "Delayed" };
  if (s === "cancelled")
    return { fg: "var(--status-cancelled)", bg: "var(--hot-tint)", label: "Cancelled" };
  if (s === "returned")
    return { fg: "var(--status-returned)", bg: "var(--surface-2)", label: "Returned" };
  return { fg: "var(--ink-muted)", bg: "var(--surface-2)", label: status || "—" };
}

export function StatusPill({ status, size = "md" }) {
  const c = statusColor(status);
  const padding = size === "sm" ? "4px 9px" : "5px 11px";
  const fontSize = size === "sm" ? 10.5 : 11.5;
  return (
    <span
      className="status-pill"
      style={{
        background: c.bg,
        color: c.fg,
        padding,
        fontSize,
      }}
    >
      <span className="dot" />
      {c.label}
    </span>
  );
}

export function noteTone(status) {
  const s = String(status || "").toLowerCase();
  if (s === "cancelled" || s === "returned")
    return { bg: "var(--hot-tint)", fg: "var(--hot-deep)", icon: "alert" };
  if (s === "delayed")
    return { bg: "var(--warn-soft)", fg: "var(--warn)", icon: "alert" };
  if (s === "delivered")
    return { bg: "var(--accent-tint)", fg: "var(--accent-deep)", icon: "check" };
  return { bg: "var(--surface-2)", fg: "var(--ink-soft)", icon: "info" };
}

export function NoteIcon({ kind }) {
  if (kind === "check") {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 1, flexShrink: 0 }}>
        <path d="M3 8.5l3.2 3 6.5-7" />
      </svg>
    );
  }
  if (kind === "alert") {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 1, flexShrink: 0 }}>
        <circle cx="8" cy="8" r="6.5" />
        <path d="M8 5v3.5" />
        <circle cx="8" cy="11" r="0.5" fill="currentColor" />
      </svg>
    );
  }
  // info
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 1, flexShrink: 0 }}>
      <circle cx="8" cy="8" r="6.5" />
      <path d="M8 7.5v3.5" />
      <circle cx="8" cy="5" r="0.5" fill="currentColor" />
    </svg>
  );
}

function Line({ label, value }) {
  if (!value) return null;
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        fontSize: 12.5,
        padding: "8px 0",
        borderTop: "1px dashed var(--rule)",
      }}
    >
      <span
        style={{
          color: "var(--ink-muted)",
          fontWeight: 500,
          fontSize: 11.5,
        }}
      >
        {label}
      </span>
      <span style={{ color: "var(--ink)", fontWeight: 500 }}>{value}</span>
    </div>
  );
}

export default function OrderCard({ order }) {
  if (!order) return null;
  return (
    <figure
      className="card"
      style={{
        margin: "12px 0 0",
        padding: "14px 16px",
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
          gap: 10,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "var(--surface-2)",
            padding: "4px 10px",
            borderRadius: "var(--radius-pill)",
            fontSize: 10.5,
            fontWeight: 600,
            color: "var(--ink-muted)",
            letterSpacing: "0.04em",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="12" height="10" rx="1.5" />
            <path d="M2 6h12" />
          </svg>
          ORDER <span className="mono" style={{ color: "var(--ink)", fontWeight: 700 }}>#{order.order_id}</span>
        </div>
        <StatusPill status={order.status} size="sm" />
      </div>

      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 17,
          fontWeight: 600,
          lineHeight: 1.25,
          color: "var(--ink)",
          letterSpacing: "-0.015em",
          marginBottom: 4,
        }}
      >
        {order.product_name}
      </div>
      <div
        style={{
          color: "var(--ink-muted)",
          fontSize: 12.5,
          marginBottom: 12,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ fontWeight: 500 }}>{order.brand}</span>
        <span style={{ color: "var(--ink-fade)" }}>·</span>
        <span
          className="tabular"
          style={{ color: "var(--ink)", fontWeight: 700 }}
        >
          ${Number(order.price).toFixed(2)}
        </span>
      </div>

      <Line label="Ordered" value={order.order_date} />
      {order.actual_delivery ? (
        <Line label="Delivered" value={order.actual_delivery} />
      ) : (
        <Line label="ETA" value={order.est_delivery || "—"} />
      )}
      {order.tracking_id && (
        <Line
          label="Tracking"
          value={
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: "var(--ink-muted)" }}>{order.carrier}</span>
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
                {order.tracking_id}
              </code>
            </span>
          }
        />
      )}

      {order.notes && (() => {
        const tone = noteTone(order.status);
        return (
          <div
            style={{
              marginTop: 12,
              padding: "10px 12px",
              background: tone.bg,
              borderRadius: "var(--radius-md)",
              color: tone.fg,
              fontSize: 12.5,
              lineHeight: 1.5,
              display: "flex",
              alignItems: "flex-start",
              gap: 8,
            }}
          >
            <NoteIcon kind={tone.icon} />
            <span>{order.notes}</span>
          </div>
        );
      })()}
    </figure>
  );
}

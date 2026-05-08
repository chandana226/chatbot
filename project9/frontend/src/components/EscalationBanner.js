import React from "react";

export default function EscalationBanner() {
  return (
    <div
      role="alert"
      style={{
        marginTop: 14,
        background: "var(--hot-tint)",
        border: "1px solid rgba(226, 60, 46, 0.25)",
        borderRadius: "var(--radius-md)",
        padding: "12px 14px",
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: "var(--hot)",
          color: "#fff",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
          boxShadow: "0 0 0 4px rgba(226, 60, 46, 0.16)",
        }}
        className="pulse-dot"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 2 1.5 13.5h13L8 2Z" />
          <path d="M8 6.5v3.2" />
          <circle cx="8" cy="11.6" r="0.6" fill="currentColor" />
        </svg>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 4,
          }}
        >
          <span
            style={{
              fontSize: 10,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              fontWeight: 700,
              color: "var(--hot)",
              background: "rgba(255,255,255,0.7)",
              padding: "2px 8px",
              borderRadius: 999,
            }}
          >
            Priority escalated
          </span>
        </div>
        <div
          style={{
            fontSize: 13.5,
            fontWeight: 600,
            color: "var(--hot-deep)",
            marginBottom: 2,
          }}
        >
          Forwarded to senior support
        </div>
        <div
          style={{
            fontSize: 12.5,
            lineHeight: 1.55,
            color: "var(--ink-soft)",
          }}
        >
          Your case has been logged with priority status. A senior representative
          will be in touch within the next two hours.
        </div>
      </div>
    </div>
  );
}

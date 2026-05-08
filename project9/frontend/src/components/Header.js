import React from "react";

const TABS = [
  { id: "home", label: "Shop" },
  { id: "orders", label: "Orders" },
  { id: "profile", label: "Account" },
  { id: "support", label: "Support" },
];

function Wordmark() {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        fontFamily: "var(--font-display)",
        fontWeight: 800,
        letterSpacing: "-0.045em",
        lineHeight: 1,
        fontSize: 24,
        color: "var(--ink)",
      }}
    >
      shop<span style={{ color: "var(--accent)" }}>9</span>
    </span>
  );
}

export default function Header({ name, customerId, page, onNavigate, onLogout }) {
  const initials = (name || "?")
    .split(/\s+/)
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="app-header">
      <button
        onClick={() => onNavigate("home")}
        aria-label="shop9 home"
        style={{
          background: "transparent",
          border: 0,
          padding: 0,
          display: "flex",
          alignItems: "center",
          color: "var(--ink)",
          cursor: "pointer",
        }}
      >
        <Wordmark />
      </button>

      <nav className="app-header-nav" aria-label="Primary">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onNavigate(t.id)}
            className={`nav-tab ${page === t.id ? "active" : ""}`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div
        className="app-header-end"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          justifyContent: "flex-end",
        }}
      >
        <button
          onClick={() => onNavigate("profile")}
          title="Account"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "var(--surface)",
            border: "1px solid var(--rule)",
            padding: "5px 14px 5px 5px",
            cursor: "pointer",
            color: "var(--ink)",
            borderRadius: "var(--radius-pill)",
            transition: "border-color 160ms, background 160ms",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--ink)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--rule)";
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              background:
                "linear-gradient(135deg, #1c8f4f 0%, #0f5b32 100%)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.02em",
            }}
          >
            {initials}
          </div>
          <div
            style={{
              fontSize: 12,
              lineHeight: 1.15,
              textAlign: "left",
            }}
          >
            <div style={{ color: "var(--ink)", fontWeight: 600 }}>{name}</div>
            <div
              className="mono"
              style={{
                color: "var(--ink-muted)",
                fontSize: 10,
                letterSpacing: "0.04em",
              }}
            >
              {customerId}
            </div>
          </div>
        </button>
        <button
          onClick={onLogout}
          className="btn-icon"
          title="Sign out"
          aria-label="Sign out"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 14H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h3" />
            <path d="M10 11l3-3-3-3" />
            <path d="M13 8H6" />
          </svg>
        </button>
      </div>
    </header>
  );
}

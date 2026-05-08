import React, { useState } from "react";
import { loginUser, signupUser } from "../api";

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("signin"); // "signin" | "signup"

  // Sign-in state
  const [customerId, setCustomerId] = useState("");
  // Sign-up state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!customerId.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const user = await loginUser(customerId.trim());
      onLogin(user.customer_id, user.name);
    } catch (err) {
      setError(err.message || "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const user = await signupUser(name.trim(), email.trim());
      onLogin(user.customer_id, user.name);
    } catch (err) {
      setError(err.message || "Sign-up failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "1.05fr 1fr",
      }}
    >
      {/* Brand showcase + live preview collage */}
      <aside
        className="login-aside"
        style={{
          padding: "40px 48px 32px",
          display: "grid",
          gridTemplateRows: "auto 1fr auto",
          gap: 26,
          position: "relative",
          overflow: "hidden",
          color: "var(--ink)",
          backgroundColor: "#ffffff",
          backgroundImage: [
            "radial-gradient(circle at 88% 8%, rgba(28, 143, 79, 0.18) 0%, transparent 40%)",
            "radial-gradient(circle at 6% 94%, rgba(44, 91, 232, 0.10) 0%, transparent 38%)",
            "radial-gradient(circle at 70% 70%, rgba(226, 60, 46, 0.05) 0%, transparent 40%)",
          ].join(", "),
          borderRight: "1px solid var(--rule)",
        }}
      >
        {/* Subtle dot grid backdrop */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.5,
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(13,13,12,0.06) 1px, transparent 0)",
            backgroundSize: "22px 22px",
            pointerEvents: "none",
          }}
        />

        {/* Brand mark */}
        <header
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              letterSpacing: "-0.045em",
              lineHeight: 1,
              fontSize: 30,
              color: "var(--ink)",
            }}
          >
            shop<span style={{ color: "var(--accent)" }}>9</span>
          </span>
        </header>

        {/* Headline + collage */}
        <div style={{ position: "relative", display: "grid", gap: 22, alignContent: "center" }}>
          <div style={{ maxWidth: 540, position: "relative", zIndex: 2 }}>
            <h1
              className="display-tight"
              style={{
                fontSize: "clamp(36px, 4.6vw, 56px)",
                lineHeight: 0.98,
                margin: "0 0 12px",
                fontWeight: 700,
                color: "var(--ink)",
              }}
            >
              Shop smarter.<br />
              <span style={{ color: "var(--accent)" }}>Get answers</span> faster.
            </h1>
            <p
              style={{
                fontSize: 14.5,
                color: "var(--ink-muted)",
                maxWidth: 440,
                lineHeight: 1.55,
                margin: 0,
              }}
            >
              Browse, buy, and ask anything — your AI concierge already knows
              your order history.
            </p>
          </div>

          {/* Live preview collage */}
          <div
            style={{
              position: "relative",
              minHeight: 340,
              marginTop: 6,
            }}
          >
            {/* Tracking card — center, biggest */}
            <PreviewTrackingCard />
            {/* Chat bubble — top right, slight tilt */}
            <PreviewChatBubble />
            {/* Product tile — bottom left, tilt */}
            <PreviewProductTile />
            {/* Sticker badge */}
            <PreviewStickerBadge />
          </div>
        </div>

        {/* Trusted brand strip */}
        <div
          style={{
            position: "relative",
            paddingTop: 18,
            borderTop: "1px solid var(--rule)",
          }}
        >
          <div
            className="eyebrow"
            style={{ fontSize: 9.5, marginBottom: 10, color: "var(--ink-fade)" }}
          >
            Stocked from
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px 22px",
              alignItems: "center",
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 14,
              color: "var(--ink-muted)",
              letterSpacing: "-0.01em",
            }}
          >
            <BrandWord>Nike</BrandWord>
            <BrandWord>Apple</BrandWord>
            <BrandWord>Sony</BrandWord>
            <BrandWord>Bose</BrandWord>
            <BrandWord>Hoka</BrandWord>
            <BrandWord>Patagonia</BrandWord>
            <BrandWord>Dyson</BrandWord>
            <BrandWord>Garmin</BrandWord>
          </div>
        </div>
      </aside>

      {/* Sign-in / Sign-up form */}
      <main
        style={{
          padding: "60px",
          display: "grid",
          placeItems: "center",
          background: "var(--bg)",
        }}
      >
        <div style={{ width: "100%", maxWidth: 380 }}>
          {/* Mode toggle */}
          <div
            role="tablist"
            style={{
              display: "flex",
              gap: 4,
              padding: 4,
              background: "var(--surface)",
              border: "1px solid var(--rule)",
              borderRadius: "var(--radius-pill)",
              width: "fit-content",
              marginBottom: 28,
            }}
          >
            <ModeTab
              active={mode === "signin"}
              onClick={() => {
                setMode("signin");
                setError("");
              }}
              label="Sign in"
            />
            <ModeTab
              active={mode === "signup"}
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              label="Sign up"
            />
          </div>

          {mode === "signin" ? (
            <form onSubmit={handleSignIn}>
              <h1
                className="display-tight"
                style={{
                  fontSize: 38,
                  fontWeight: 700,
                  color: "var(--ink)",
                  margin: "0 0 8px",
                  letterSpacing: "-0.035em",
                }}
              >
                Welcome back<span style={{ color: "var(--accent)" }}>.</span>
              </h1>
              <p
                style={{
                  color: "var(--ink-muted)",
                  fontSize: 14,
                  lineHeight: 1.55,
                  margin: "0 0 24px",
                }}
              >
                Enter the customer ID issued to you when you signed up.
              </p>

              <Field label="Customer ID">
                <input
                  type="text"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  placeholder="C001"
                  className="input mono"
                  style={{ letterSpacing: "0.04em" }}
                  autoFocus
                />
              </Field>

              {error && <ErrorBanner text={error} />}

              <button
                type="submit"
                disabled={!customerId.trim() || busy}
                className="btn btn-buy"
                style={{ width: "100%", padding: "14px 18px", fontSize: 14, marginTop: 6 }}
              >
                {busy ? (
                  <span className="spinner" />
                ) : (
                  <>
                    Sign in
                    <Arrow />
                  </>
                )}
              </button>

              <SwitchLink
                prompt="No account yet?"
                action="Create one"
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
              />
            </form>
          ) : (
            <form onSubmit={handleSignUp}>
              <h1
                className="display-tight"
                style={{
                  fontSize: 38,
                  fontWeight: 700,
                  color: "var(--ink)",
                  margin: "0 0 8px",
                  letterSpacing: "-0.035em",
                }}
              >
                Create account<span style={{ color: "var(--accent)" }}>.</span>
              </h1>
              <p
                style={{
                  color: "var(--ink-muted)",
                  fontSize: 14,
                  lineHeight: 1.55,
                  margin: "0 0 24px",
                }}
              >
                A customer ID will be issued automatically. No password needed —
                this is a demo storefront.
              </p>

              <Field label="Full name">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="input"
                  autoFocus
                />
              </Field>

              <Field label="Email">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className="input"
                />
              </Field>

              {error && <ErrorBanner text={error} />}

              <button
                type="submit"
                disabled={!name.trim() || !email.trim() || busy}
                className="btn btn-buy"
                style={{ width: "100%", padding: "14px 18px", fontSize: 14, marginTop: 6 }}
              >
                {busy ? (
                  <span className="spinner" />
                ) : (
                  <>
                    Create account
                    <Arrow />
                  </>
                )}
              </button>

              <SwitchLink
                prompt="Already have an account?"
                action="Sign in"
                onClick={() => {
                  setMode("signin");
                  setError("");
                }}
              />
            </form>
          )}
        </div>
      </main>

      <style>{`
        @media (max-width: 920px) {
          .login-aside {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 16 }}>
      <span
        className="eyebrow"
        style={{ display: "block", marginBottom: 8, fontSize: 10.5 }}
      >
        {label}
      </span>
      {children}
    </label>
  );
}

function ModeTab({ active, onClick, label }) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      style={{
        background: active ? "var(--ink)" : "transparent",
        color: active ? "#fff" : "var(--ink-muted)",
        border: 0,
        padding: "8px 16px",
        borderRadius: "var(--radius-pill)",
        cursor: "pointer",
        fontSize: 13,
        fontWeight: active ? 600 : 500,
        letterSpacing: "-0.005em",
        transition: "background 160ms, color 160ms",
      }}
    >
      {label}
    </button>
  );
}

function SwitchLink({ prompt, action, onClick }) {
  return (
    <div
      style={{
        marginTop: 18,
        textAlign: "center",
        fontSize: 13,
        color: "var(--ink-muted)",
      }}
    >
      {prompt}{" "}
      <button
        type="button"
        onClick={onClick}
        className="link-u"
        style={{ color: "var(--accent)", fontWeight: 700 }}
      >
        {action}
      </button>
    </div>
  );
}

function ErrorBanner({ text }) {
  return (
    <div
      role="alert"
      style={{
        background: "var(--hot-tint)",
        border: "1px solid rgba(226, 60, 46, 0.25)",
        color: "var(--hot-deep)",
        padding: "10px 12px",
        borderRadius: "var(--radius-md)",
        fontSize: 12.5,
        marginBottom: 14,
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
      }}
    >
      <span
        style={{
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: "var(--hot)",
          color: "#fff",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
          fontSize: 10,
          fontWeight: 700,
          marginTop: 1,
        }}
      >
        !
      </span>
      <span>{text}</span>
    </div>
  );
}

function Arrow() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8h10" />
      <path d="M9 4l4 4-4 4" />
    </svg>
  );
}

/* ----------------------------- Live preview ----------------------------- */

function BrandWord({ children }) {
  return (
    <span
      style={{
        position: "relative",
        cursor: "default",
        transition: "color 200ms",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.color = "var(--ink)")}
      onMouseLeave={(e) => (e.currentTarget.style.color = "var(--ink-muted)")}
    >
      {children}
    </span>
  );
}

function PreviewTrackingCard() {
  return (
    <div
      className="fade-up"
      style={{
        position: "absolute",
        top: 30,
        left: 12,
        right: 60,
        background: "#fff",
        border: "1px solid var(--rule)",
        borderRadius: "var(--radius-lg)",
        padding: "16px 18px",
        boxShadow:
          "0 28px 60px -20px rgba(13,13,12,0.18), 0 12px 28px -16px rgba(13,13,12,0.10)",
        zIndex: 2,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "var(--surface-2)",
            padding: "4px 11px",
            borderRadius: 999,
            fontSize: 10.5,
            fontWeight: 700,
            color: "var(--ink-muted)",
            letterSpacing: "0.04em",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="12" height="10" rx="1.5" />
            <path d="M2 6h12" />
          </svg>
          ORDER <span className="mono" style={{ color: "var(--ink)" }}>#205</span>
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            background: "rgba(14, 165, 181, 0.10)",
            color: "var(--status-out)",
            padding: "5px 11px",
            borderRadius: 999,
            fontSize: 11.5,
            fontWeight: 700,
          }}
        >
          <span
            className="pulse-dot"
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--status-out)",
              color: "var(--status-out)",
              display: "inline-block",
            }}
          />
          Out for delivery
        </span>
      </div>

      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 18,
          fontWeight: 700,
          color: "var(--ink)",
          letterSpacing: "-0.02em",
          marginBottom: 4,
        }}
      >
        Samsung Galaxy S24
      </div>
      <div
        style={{
          fontSize: 12.5,
          color: "var(--ink-muted)",
          marginBottom: 14,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        Samsung
        <span style={{ color: "var(--ink-fade)" }}>·</span>
        <span style={{ color: "var(--ink)", fontWeight: 700 }} className="tabular">
          $799.99
        </span>
      </div>

      {/* Progress timeline */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
        {[
          { label: "Placed", done: true },
          { label: "Packed", done: true },
          { label: "Shipped", done: true },
          { label: "Out", done: true, active: true },
          { label: "Delivered", done: false },
        ].map((step, i, arr) => (
          <React.Fragment key={step.label}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: step.done
                    ? step.active
                      ? "var(--status-out)"
                      : "var(--accent)"
                    : "var(--surface-2)",
                  border: step.done ? "0" : "1px solid var(--rule)",
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  boxShadow: step.active
                    ? "0 0 0 4px rgba(14,165,181,0.20)"
                    : "none",
                }}
              >
                {step.done && !step.active && (
                  <svg width="8" height="8" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8.5l3.2 3 6.5-7" />
                  </svg>
                )}
              </div>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: step.active
                    ? "var(--status-out)"
                    : step.done
                      ? "var(--ink-muted)"
                      : "var(--ink-fade)",
                  whiteSpace: "nowrap",
                }}
              >
                {step.label}
              </span>
            </div>
            {i < arr.length - 1 && (
              <span
                style={{
                  flex: 1,
                  height: 2,
                  background: arr[i + 1].done
                    ? "var(--accent)"
                    : "var(--surface-2)",
                  marginTop: -14,
                  borderRadius: 999,
                }}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: 10,
          borderTop: "1px dashed var(--rule)",
          fontSize: 11.5,
        }}
      >
        <span style={{ color: "var(--ink-muted)" }}>
          Arriving by{" "}
          <span style={{ color: "var(--ink)", fontWeight: 700 }}>5:30 PM today</span>
        </span>
        <code
          className="mono"
          style={{
            background: "var(--surface-2)",
            padding: "2px 8px",
            borderRadius: 4,
            fontSize: 10.5,
            color: "var(--ink)",
          }}
        >
          USPS · TRK00558934
        </code>
      </div>
    </div>
  );
}

function PreviewChatBubble() {
  return (
    <div
      className="fade-up"
      style={{
        position: "absolute",
        top: -8,
        right: -16,
        width: 254,
        background: "#fff",
        border: "1px solid var(--rule)",
        borderRadius: "var(--radius-lg)",
        padding: "12px 14px",
        boxShadow:
          "0 22px 50px -18px rgba(13,13,12,0.20), 0 8px 22px -12px rgba(13,13,12,0.10)",
        transform: "rotate(3deg)",
        zIndex: 3,
        animationDelay: "120ms",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 8,
        }}
      >
        <span
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #1c8f4f 0%, #0f5b32 100%)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
            boxShadow: "0 4px 10px rgba(28, 143, 79, 0.3)",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2.5" y="4" width="11" height="9" rx="2.5" />
            <path d="M8 1.5v2.5" />
            <circle cx="8" cy="2" r="0.6" fill="currentColor" />
            <circle cx="6" cy="8.2" r="0.8" fill="currentColor" />
            <circle cx="10" cy="8.2" r="0.8" fill="currentColor" />
            <path d="M6.5 11h3" />
          </svg>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, color: "var(--ink)" }}>
          SHOP9 Assistant
        </span>
        <span
          className="mono"
          style={{
            marginLeft: "auto",
            fontSize: 9,
            color: "var(--ink-muted)",
            background: "var(--surface-2)",
            padding: "1px 6px",
            borderRadius: 999,
          }}
        >
          1.2s
        </span>
      </div>
      <div
        style={{
          fontSize: 12.5,
          color: "var(--ink-soft)",
          lineHeight: 1.5,
          marginBottom: 8,
        }}
      >
        Your <strong style={{ color: "var(--ink)" }}>Galaxy S24</strong> is out
        for delivery — arriving by{" "}
        <strong style={{ color: "var(--ink)" }}>5:30 PM today</strong> via USPS.
      </div>
      <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            fontSize: 9.5,
            fontWeight: 700,
            padding: "3px 8px",
            background: "var(--surface-2)",
            borderRadius: 999,
            color: "var(--ink)",
          }}
        >
          <span
            style={{
              fontSize: 8,
              opacity: 0.6,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Intent
          </span>
          track order
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            fontSize: 9.5,
            fontWeight: 700,
            padding: "3px 8px",
            background: "var(--accent-tint)",
            color: "var(--accent-deep)",
            borderRadius: 999,
          }}
        >
          <span style={{ fontSize: 8, opacity: 0.7, letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Sent
          </span>
          positive
        </span>
      </div>
    </div>
  );
}

function PreviewProductTile() {
  return (
    <div
      className="fade-up"
      style={{
        position: "absolute",
        bottom: -10,
        left: -10,
        width: 218,
        background: "#fff",
        border: "1px solid var(--rule)",
        borderRadius: "var(--radius-lg)",
        padding: 12,
        boxShadow:
          "0 24px 56px -20px rgba(13,13,12,0.22), 0 10px 24px -14px rgba(13,13,12,0.10)",
        transform: "rotate(-4deg)",
        zIndex: 4,
        animationDelay: "240ms",
      }}
    >
      <div
        style={{
          aspectRatio: "1 / 0.75",
          borderRadius: "var(--radius-md)",
          marginBottom: 10,
          background: "var(--surface-2)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <img
          src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop&auto=format&q=80"
          alt="Nike Air Max 270"
          loading="lazy"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <span
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            background: "rgba(255,255,255,0.94)",
            color: "var(--accent)",
            fontSize: 9.5,
            padding: "3px 8px",
            borderRadius: 999,
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            backdropFilter: "blur(6px)",
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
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
          In stock
        </span>
      </div>
      <div
        style={{
          fontSize: 9.5,
          fontWeight: 700,
          color: "var(--ink-muted)",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          marginBottom: 3,
        }}
      >
        Nike
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 13.5,
          fontWeight: 700,
          color: "var(--ink)",
          letterSpacing: "-0.01em",
          marginBottom: 9,
          lineHeight: 1.2,
        }}
      >
        Air Max 270
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          className="tabular"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "var(--ink)",
          }}
        >
          $129.99
        </span>
        <span
          style={{
            background: "var(--accent)",
            color: "#fff",
            padding: "5px 11px",
            borderRadius: 999,
            fontSize: 10.5,
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            boxShadow: "0 4px 10px rgba(28, 143, 79, 0.32)",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="6" cy="13" r="1" />
            <circle cx="12" cy="13" r="1" />
            <path d="M2 2h2l2 8h8l1.5-5H5.5" />
          </svg>
          Buy
        </span>
      </div>
    </div>
  );
}

function PreviewStickerBadge() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        bottom: 64,
        right: -24,
        background: "var(--ink)",
        color: "#fff",
        padding: "10px 14px",
        borderRadius: "var(--radius-pill)",
        fontSize: 11,
        fontWeight: 700,
        transform: "rotate(6deg)",
        boxShadow: "0 18px 36px rgba(13,13,12,0.30)",
        zIndex: 5,
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
      }}
    >
      <span
        className="pulse-dot"
        style={{
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "var(--accent)",
          color: "var(--accent)",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        <svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 4.5a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 14 4.5V10a1.5 1.5 0 0 1-1.5 1.5H7l-3 2.5V11.5H3.5A1.5 1.5 0 0 1 2 10z" />
        </svg>
      </span>
      <span style={{ display: "inline-flex", flexDirection: "column", lineHeight: 1.05 }}>
        <span style={{ fontSize: 10, color: "rgba(255,255,255,0.65)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 700 }}>
          Live now
        </span>
        <span style={{ fontSize: 13, fontWeight: 700 }}>Chat support</span>
      </span>
    </div>
  );
}

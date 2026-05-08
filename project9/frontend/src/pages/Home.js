import React, { useMemo, useState } from "react";
import ProductCard from "../components/ProductCard";

const CATEGORIES = ["All", "Shoes", "Electronics", "Clothing", "Kitchen", "Home", "Health"];

export default function Home({ products, onBuy, onNavigate, name }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    let list = products;
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, category, query]);

  return (
    <main style={{ padding: "24px 32px 80px", maxWidth: 1320, margin: "0 auto" }}>
      {/* Hero banner */}
      <section
        className="fade-up"
        style={{
          borderRadius: "var(--radius-xl)",
          padding: "44px 48px",
          marginBottom: 32,
          position: "relative",
          overflow: "hidden",
          color: "var(--ink)",
          backgroundColor: "#ffffff",
          backgroundImage: [
            "radial-gradient(circle at 92% 14%, rgba(28, 143, 79, 0.18) 0%, transparent 42%)",
            "radial-gradient(circle at 8% 88%, rgba(44, 91, 232, 0.10) 0%, transparent 40%)",
          ].join(", "),
          border: "1px solid var(--rule)",
          boxShadow: "var(--shadow-2)",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -120,
            right: -120,
            width: 380,
            height: 380,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(28,143,79,0.22) 0%, transparent 70%)",
            filter: "blur(20px)",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: -160,
            left: 200,
            width: 320,
            height: 320,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(44,91,232,0.14) 0%, transparent 70%)",
            filter: "blur(30px)",
          }}
        />

        <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr auto", alignItems: "end", gap: 32 }}>
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "var(--accent-tint)",
                border: "1px solid rgba(28, 143, 79, 0.20)",
                padding: "5px 12px 5px 8px",
                borderRadius: "var(--radius-pill)",
                fontSize: 11.5,
                color: "var(--accent-deep)",
                fontWeight: 700,
                letterSpacing: "-0.005em",
                marginBottom: 18,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "var(--accent)",
                  boxShadow: "0 0 0 3px rgba(28, 143, 79, 0.18)",
                }}
              />
              {name ? `Hey ${name.split(" ")[0]}` : "Hey there"} · 50 products in stock
            </div>
            <h1
              className="display-tight"
              style={{
                fontSize: "clamp(40px, 6vw, 72px)",
                margin: 0,
                fontWeight: 700,
                color: "var(--ink)",
              }}
            >
              Premium goods,{" "}
              <span style={{ color: "var(--accent)" }}>smart support.</span>
            </h1>
            <p
              style={{
                marginTop: 16,
                color: "var(--ink-muted)",
                fontSize: 15.5,
                maxWidth: 560,
                lineHeight: 1.55,
              }}
            >
              Browse fifty curated products across six departments. Place an
              order — our AI agent knows about it the second you ask.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={() => onNavigate("support")}
              className="btn btn-buy"
              style={{ padding: "14px 22px", fontSize: 14 }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 8c0 3.3-3.1 6-7 6a8 8 0 0 1-2.7-.5L2 14l.7-2.5A6.4 6.4 0 0 1 1 8c0-3.3 3.1-6 7-6s6 2.7 6 6Z" />
              </svg>
              Open support
            </button>
            <button
              onClick={() => onNavigate("orders")}
              className="btn btn-ghost"
              style={{ padding: "14px 22px", fontSize: 14 }}
            >
              My orders
            </button>
          </div>
        </div>
      </section>

      {/* Search + categories */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: 16,
          marginBottom: 24,
          position: "sticky",
          top: 70,
          zIndex: 10,
          padding: "12px 0",
          background:
            "linear-gradient(to bottom, var(--bg) 70%, rgba(247,244,236,0.5))",
        }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div
            style={{
              flex: "1 1 280px",
              position: "relative",
              maxWidth: 480,
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--ink-muted)",
              }}
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="5" />
              <path d="m13 13-2.5-2.5" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands, descriptions…"
              className="input-search"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                style={{
                  position: "absolute",
                  right: 8,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: "var(--surface-2)",
                  border: 0,
                  color: "var(--ink-muted)",
                  cursor: "pointer",
                  fontSize: 14,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                ×
              </button>
            )}
          </div>
          <div
            style={{
              fontSize: 12,
              color: "var(--ink-muted)",
              fontWeight: 500,
            }}
          >
            <span style={{ color: "var(--ink)", fontWeight: 700 }} className="tabular">
              {filtered.length}
            </span>{" "}
            {filtered.length === 1 ? "result" : "results"}
            {category !== "All" && ` in ${category}`}
          </div>
        </div>

        <div
          className="scroll-y"
          style={{
            display: "flex",
            gap: 8,
            overflowX: "auto",
            paddingBottom: 4,
            scrollbarWidth: "none",
          }}
        >
          {CATEGORIES.map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`pill ${active ? "pill-active" : ""}`}
                style={{
                  cursor: "pointer",
                  padding: "8px 14px",
                  fontSize: 12.5,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                {c}
              </button>
            );
          })}
        </div>
      </section>

      {/* Grid */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: 20,
        }}
      >
        {filtered.map((p, i) => (
          <div
            key={p.product_id}
            className="fade-up"
            style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}
          >
            <ProductCard product={p} onBuy={onBuy} />
          </div>
        ))}
      </section>

      {filtered.length === 0 && products.length > 0 && (
        <div
          style={{
            marginTop: 64,
            textAlign: "center",
            padding: 40,
            background: "var(--surface)",
            border: "1px solid var(--rule)",
            borderRadius: "var(--radius-lg)",
          }}
        >
          <div
            className="eyebrow"
            style={{ marginBottom: 10, color: "var(--ink-fade)" }}
          >
            No matches
          </div>
          <div
            className="display"
            style={{ fontSize: 22, fontWeight: 700, marginBottom: 6, color: "var(--ink)" }}
          >
            Nothing in this department
          </div>
          <div style={{ color: "var(--ink-muted)", fontSize: 14 }}>
            Try a different category or clear the search.
          </div>
          <button
            onClick={() => {
              setCategory("All");
              setQuery("");
            }}
            className="btn btn-ghost"
            style={{ marginTop: 18 }}
          >
            Reset filters
          </button>
        </div>
      )}

      {products.length === 0 && (
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: 20,
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </section>
      )}
    </main>
  );
}

function SkeletonCard() {
  return (
    <div className="card" style={{ padding: 14, border: "1px solid var(--rule)" }}>
      <div
        className="skeleton"
        style={{ aspectRatio: "1 / 1", marginBottom: 14 }}
      />
      <div className="skeleton" style={{ width: "30%", height: 9, marginBottom: 8 }} />
      <div className="skeleton" style={{ width: "75%", height: 14, marginBottom: 8 }} />
      <div className="skeleton" style={{ width: "55%", height: 9, marginBottom: 16 }} />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div className="skeleton" style={{ width: 60, height: 18 }} />
        <div className="skeleton" style={{ width: 84, height: 32, borderRadius: 999 }} />
      </div>
    </div>
  );
}

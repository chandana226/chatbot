import React, { useState } from "react";

export default function ProductCard({ product, onBuy }) {
  const [loading, setLoading] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [done, setDone] = useState(false);

  const handleBuy = async () => {
    setLoading(true);
    try {
      await onBuy(product);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } finally {
      setLoading(false);
    }
  };

  const inStock = product.in_stock === true || product.in_stock === "true" || product.in_stock === undefined;

  return (
    <article
      className="product-card card"
      style={{
        padding: 14,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        transition: "transform 240ms cubic-bezier(0.2, 0.7, 0.2, 1), box-shadow 240ms",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-3px)";
        e.currentTarget.style.boxShadow = "var(--shadow-2)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "var(--shadow-1)";
      }}
    >
      <div className="product-img-wrap" style={{ marginBottom: 14 }}>
        {imgFailed ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              padding: 20,
              textAlign: "center",
              fontFamily: "var(--font-display)",
              fontSize: 16,
              fontWeight: 600,
              color: "var(--ink-muted)",
              background: "var(--surface-2)",
            }}
          >
            {product.name}
          </div>
        ) : (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        )}

        {/* Stock badge */}
        {inStock && (
          <span
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              background: "rgba(255, 255, 255, 0.94)",
              color: "var(--accent)",
              fontSize: 10.5,
              padding: "4px 9px 4px 8px",
              borderRadius: "var(--radius-pill)",
              fontWeight: 700,
              letterSpacing: "0.02em",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              backdropFilter: "blur(8px)",
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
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
            In stock
          </span>
        )}

        {/* Product code (subtle) */}
        <span
          className="mono"
          style={{
            position: "absolute",
            bottom: 10,
            right: 10,
            background: "rgba(13, 13, 12, 0.7)",
            color: "#fff",
            fontSize: 9.5,
            padding: "3px 8px",
            borderRadius: "var(--radius-pill)",
            letterSpacing: "0.04em",
            fontWeight: 500,
            backdropFilter: "blur(8px)",
          }}
        >
          {product.product_id}
        </span>
      </div>

      <div
        className="eyebrow"
        style={{
          fontSize: 10,
          marginBottom: 5,
          color: "var(--ink-muted)",
        }}
      >
        {product.brand}
      </div>

      <h3
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 16,
          fontWeight: 600,
          lineHeight: 1.25,
          color: "var(--ink)",
          margin: "0 0 6px",
          letterSpacing: "-0.015em",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {product.name}
      </h3>

      <p
        style={{
          color: "var(--ink-muted)",
          fontSize: 12.5,
          lineHeight: 1.45,
          margin: "0 0 14px",
          flex: 1,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {product.description}
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          paddingTop: 12,
          borderTop: "1px solid var(--rule-soft)",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 20,
            fontWeight: 700,
            color: "var(--ink)",
            letterSpacing: "-0.02em",
          }}
          className="tabular"
        >
          ${Number(product.price).toFixed(2)}
        </div>
        <button
          onClick={handleBuy}
          disabled={loading || done}
          className="btn btn-buy"
          style={{
            padding: "8px 14px",
            fontSize: 12.5,
            minWidth: 96,
          }}
        >
          {loading ? (
            <>
              <span className="spinner" />
              <span>Placing</span>
            </>
          ) : done ? (
            <>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8.5l3.2 3 6.5-7" />
              </svg>
              Ordered
            </>
          ) : (
            <>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="6" cy="13" r="1.2" />
                <circle cx="12" cy="13" r="1.2" />
                <path d="M2 2h2l2 8h8l1.5-5H5.5" />
              </svg>
              Buy now
            </>
          )}
        </button>
      </div>
    </article>
  );
}

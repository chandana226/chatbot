import React, { useCallback, useEffect, useState } from "react";
import Login from "./pages/Login";
import Header from "./components/Header";
import Home from "./pages/Home";
import Orders from "./pages/Orders";
import Profile from "./pages/Profile";
import Support from "./pages/Support";
import { buyProduct, getOrders, getProducts } from "./api";

const CHAT_GREETING = {
  role: "bot",
  text:
    "Hi! I'm SHOP9's AI support agent. I can track your orders, help with returns and refunds, look into delivery issues, or answer questions about our products. What can I help you with today?",
  analysis: { is_oos: true },
};

export default function App() {
  const [session, setSession] = useState(null); // {customerId, name}
  const [page, setPage] = useState("home");

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [toast, setToast] = useState(null);
  const [loadError, setLoadError] = useState(null);

  // Chat state lives here so navigating Orders → Support doesn't reset the conversation.
  const [chatMessages, setChatMessages] = useState([CHAT_GREETING]);
  const resetChat = () => setChatMessages([CHAT_GREETING]);

  const refreshOrders = useCallback(() => {
    if (!session) return Promise.resolve();
    return getOrders(session.customerId)
      .then(setOrders)
      .catch((e) => setLoadError(`Could not load orders: ${e.message}`));
  }, [session]);

  useEffect(() => {
    if (!session) return;
    setLoadError(null);
    getProducts()
      .then(setProducts)
      .catch((e) => setLoadError(`Could not load products: ${e.message}`));
    refreshOrders();
  }, [session, refreshOrders]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleBuy = async (product) => {
    try {
      const order = await buyProduct(session.customerId, product.product_id);
      await refreshOrders();
      showToast(`Order placed · ${product.name} · № ${order.order_id}`);
    } catch (e) {
      showToast(`Order failed · ${e.message}`);
    }
  };

  if (!session) {
    return (
      <Login
        onLogin={(customerId, name) => {
          setSession({ customerId, name });
          setPage("home");
        }}
      />
    );
  }

  const pageProps = {
    customerId: session.customerId,
    name: session.name,
    products,
    orders,
    onBuy: handleBuy,
    onRefreshOrders: refreshOrders,
    onNavigate: setPage,
    chatMessages,
    setChatMessages,
    resetChat,
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header
        name={session.name}
        customerId={session.customerId}
        page={page}
        onNavigate={setPage}
        onLogout={() => {
          setSession(null);
          setPage("home");
          setOrders([]);
          setProducts([]);
          resetChat();
        }}
      />

      {loadError && (
        <div
          role="alert"
          style={{
            margin: "16px 32px 0",
            padding: "12px 16px",
            background: "var(--hot-tint)",
            border: "1px solid rgba(226, 60, 46, 0.25)",
            color: "var(--hot-deep)",
            borderRadius: "var(--radius-md)",
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span
            style={{
              width: 22,
              height: 22,
              background: "var(--hot)",
              color: "#fff",
              borderRadius: "50%",
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            !
          </span>
          <span>
            <strong style={{ fontWeight: 700, marginRight: 8 }}>Heads up.</strong>
            {loadError} — confirm the backend is running on{" "}
            <code
              className="mono"
              style={{
                background: "rgba(255,255,255,0.6)",
                padding: "1px 6px",
                borderRadius: 4,
              }}
            >
              http://localhost:8000
            </code>
            .
          </span>
        </div>
      )}

      {page === "home" && <Home {...pageProps} />}
      {page === "orders" && <Orders {...pageProps} />}
      {page === "profile" && <Profile {...pageProps} />}
      {page === "support" && <Support {...pageProps} />}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

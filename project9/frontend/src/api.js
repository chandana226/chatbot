const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

async function jsonFetch(url, opts = {}) {
  const res = await fetch(url, opts);
  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body.detail) detail = body.detail;
    } catch (_) {
      // ignore body parse errors
    }
    throw new Error(detail);
  }
  return res.json();
}

export const getProducts = () => jsonFetch(`${API_URL}/products`);

export const getOrders = (customerId) =>
  jsonFetch(`${API_URL}/orders/${customerId}`);

export const buyProduct = (customerId, productId) =>
  jsonFetch(`${API_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customer_id: customerId, product_id: productId }),
  });

export const sendChatMessage = (text, history, customerId) =>
  jsonFetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, history, customer_id: customerId }),
  });

export const getHealth = () => jsonFetch(`${API_URL}/health`);

export const loginUser = (customerId) =>
  jsonFetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customer_id: customerId }),
  });

export const signupUser = (name, email) =>
  jsonFetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email }),
  });

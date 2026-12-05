const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || `Request failed: ${response.status}`,
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export const registerRequest = (details) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify(details),
  });

export const loginRequest = (details) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify(details),
  });

export const currentUserRequest = () => request("/auth/me");

export const logoutRequest = () => request("/auth/logout", { method: "POST" });

export const getProducts = () => request("/products");

export const getProductById = (id) => request(`/products/${id}`);

export const getCart = () => request("/cart");

export const saveCart = (items) =>
  request("/cart", {
    method: "PUT",
    body: JSON.stringify({
      items: items.map(({ id, quantity }) => ({ id, quantity })),
    }),
  });

export const getWishlist = () => request("/wishlist");

export const saveWishlist = (products) =>
  request("/wishlist", {
    method: "PUT",
    body: JSON.stringify({
      ids: products.map((product) => product.id),
    }),
  });

export const createProduct = (product) =>
  request("/admin/products", {
    method: "POST",
    body: JSON.stringify(product),
  });

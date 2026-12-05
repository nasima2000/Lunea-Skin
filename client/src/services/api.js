export async function getProducts({ signal } = {}) {
  let response;

  try {
    response = await fetch("/api/products", { signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }

    const detail = error instanceof Error ? `: ${error.message}` : "";
    throw new Error(
      `Una   le to reach the products API. Check that the backend is running on port 5000${detail}`,
      { cause: error }
    );
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch products (${response.status})`);
  }

  let products;
  try {
    products = await response.json();
  } catch (error) {
    const detail = error instanceof Error ? `: ${error.message}` : "";
    throw new Error(`Products API returned invalid JSON${detail}`, {
      cause: error,
    });
  }

  if (!Array.isArray(products)) {
    throw new Error("Products API returned an invalid response");
  }

  return products;
}

async function requestWithCredentials(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(endpoint, {
      ...options,
      credentials: "include",
    });
  } catch (error) {
    const detail = error instanceof Error ? `: ${error.message}` : "";
    throw new Error(
      `Unable to reach the API server. Check that the backend is running on port 5000${detail}`,
      { cause: error }
    );
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    const detail = error instanceof Error ? `: ${error.message}` : "";
    throw new Error(`API returned invalid JSON${detail}`, {
      cause: error,
    });
  }

  if (!response.ok) {
    const requestError = new Error(
      data?.message || `API request failed (${response.status})`
    );
    requestError.status = response.status;
    throw requestError;
  }

  if (!data || typeof data !== "object") {
    throw new Error("API returned an invalid response");
  }

  return data;
}

async function postAuth(endpoint, credentials) {
  return requestWithCredentials(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
}

export function registerUser({ name, email, password }) {
  return postAuth("/api/auth/register", { name, email, password });
}

export function loginUser({ email, password }) {
  return postAuth("/api/auth/login", { email, password });
}

export async function getCurrentUser() {
  const data = await requestWithCredentials("/api/auth/me");
  if (!data.user || typeof data.user !== "object") {
    throw new Error("API returned an invalid user");
  }
  return data.user;
}

export async function logoutUser() {
  await requestWithCredentials("/api/auth/logout", { method: "POST" });
}

export async function getCart() {
  const data = await requestWithCredentials("/api/cart");
  if (!Array.isArray(data.items)) {
    throw new Error("Cart API returned an invalid cart");
  }
  return data;
}

export async function saveCart(items) {
  const data = await requestWithCredentials("/api/cart", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  if (!Array.isArray(data.items)) {
    throw new Error("Cart API returned an invalid cart");
  }
  return data;
}
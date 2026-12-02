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
      `Unable to reach the products API. Check that the backend is running on port 5000${detail}`,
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

async function postAuth(endpoint, credentials) {
  let response;

  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
  } catch (error) {
    const detail = error instanceof Error ? `: ${error.message}` : "";
    throw new Error(
      `Unable to reach the authentication API. Check that the backend is running on port 5000${detail}`,
      { cause: error }
    );
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    const detail = error instanceof Error ? `: ${error.message}` : "";
    throw new Error(`Authentication API returned invalid JSON${detail}`, {
      cause: error,
    });
  }

  if (!response.ok) {
    throw new Error(data?.message || `Authentication request failed (${response.status})`);
  }

  if (!data || typeof data !== "object") {
    throw new Error("Authentication API returned an invalid response");
  }

  return data;
}

export function registerUser({ name, email, password }) {
  return postAuth("/api/auth/register", { name, email, password });
}

export function loginUser({ email, password }) {
  return postAuth("/api/auth/login", { email, password });
}
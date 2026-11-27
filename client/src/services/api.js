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
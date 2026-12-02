import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getCart, getProducts, saveCart } from "../services/api";
import { useAuth } from "./authContext";
import { CartContext } from "./cartContext";

const CART_STORAGE_KEY = "lunea-cart";

function normalizeCartItems(entries) {
  if (!Array.isArray(entries)) {
    return [];
  }

  const itemsByProduct = new Map();
  for (const entry of entries) {
    const productId =
      typeof entry?.productId === "string"
        ? entry.productId
        : typeof entry?.product?._id === "string"
          ? entry.product._id
          : null;

    if (!productId || !Number.isSafeInteger(entry.quantity) || entry.quantity < 1) {
      continue;
    }

    const existing = itemsByProduct.get(productId);
    const quantity = (existing?.quantity || 0) + entry.quantity;
    if (!Number.isSafeInteger(quantity)) {
      continue;
    }

    itemsByProduct.set(productId, {
      productId,
      quantity,
      product: entry.product || existing?.product,
    });
  }

  return [...itemsByProduct.values()];
}

function mergeCartItems(...carts) {
  return normalizeCartItems(carts.flat());
}

function serializeCartItems(items) {
  return items.map(({ productId, quantity }) => ({ productId, quantity }));
}

function readGuestCart() {
  const serializedCart = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!serializedCart) {
    return [];
  }

  try {
    return normalizeCartItems(JSON.parse(serializedCart));
  } catch {
    window.localStorage.removeItem(CART_STORAGE_KEY);
    throw new Error("Saved guest cart data was invalid and has been cleared.");
  }
}

function writeGuestCart(items) {
  window.localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify(serializeCartItems(items))
  );
}

function incrementItem(items, product) {
  const productId = String(product._id);
  const stockLimit = Math.floor(Number(product.stock));
  const existing = items.find((item) => item.productId === productId);
  if (
    !Number.isFinite(stockLimit) ||
    stockLimit < 1 ||
    (existing && existing.quantity >= stockLimit)
  ) {
    return items;
  }
  return mergeCartItems(items, [{ productId, quantity: 1, product }]);
}

function updateQuantity(items, productId, quantity) {
  if (!items.some((item) => item.productId === productId)) {
    return items;
  }
  return items.map((item) =>
    item.productId === productId ? { ...item, quantity } : item
  );
}

function cartUnavailableMessage(count) {
  return `${count} unavailable cart ${count === 1 ? "item was" : "items were"} removed.`;
}

export function CartProvider({ children }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const userId = user?.id ? String(user.id) : null;
  const requestKey = userId ? `user:${userId}` : "guest";

  const [items, setItems] = useState([]);
  const [loadState, setLoadState] = useState({
    key: null,
    isLoading: true,
    isReady: false,
    error: "",
  });
  const [mutationError, setMutationError] = useState({ key: null, message: "" });
  const isLoading =
    isAuthLoading || loadState.key !== requestKey || loadState.isLoading;
  const isCartReady =
    !isAuthLoading &&
    loadState.key === requestKey &&
    !loadState.isLoading &&
    loadState.isReady;
  const error =
    loadState.key === requestKey && loadState.error
      ? loadState.error
      : mutationError.key === requestKey
        ? mutationError.message
        : "";

  const itemsRef = useRef([]);
  const userIdRef = useRef(null);
  const pendingAddsRef = useRef([]);
  const writeQueueRef = useRef(Promise.resolve());
  const writeVersionRef = useRef(0);
  const loadRequestRef = useRef(null);
  const lastLoadKeyRef = useRef(null);

  const commitItems = useCallback((nextItems) => {
    itemsRef.current = nextItems;
    setItems(nextItems);
  }, []);

  const persistAuthenticatedCart = useCallback((nextItems, authenticatedUserId) => {
    const writeVersion = ++writeVersionRef.current;
    const request = writeQueueRef.current
      .catch(() => undefined)
      .then(() => {
        if (userIdRef.current !== authenticatedUserId) {
          return null;
        }
        return saveCart(serializeCartItems(nextItems));
      });

    writeQueueRef.current = request;
    request
      .then((result) => {
        if (
          !result ||
          writeVersion !== writeVersionRef.current ||
          userIdRef.current !== authenticatedUserId
        ) {
          return;
        }
        commitItems(result.items);
        setMutationError({
          key: `user:${authenticatedUserId}`,
          message: result.removedProductCount
            ? cartUnavailableMessage(result.removedProductCount)
            : "",
        });
      })
      .catch((requestError) => {
        if (
          writeVersion === writeVersionRef.current &&
          userIdRef.current === authenticatedUserId
        ) {
          setMutationError({
            key: `user:${authenticatedUserId}`,
            message: requestError.message,
          });
        }
      });
  }, [commitItems]);

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  useEffect(() => {
    if (isAuthLoading) {
      return undefined;
    }

    let isMounted = true;
    if (lastLoadKeyRef.current !== requestKey) {
      loadRequestRef.current = null;
      lastLoadKeyRef.current = requestKey;
    }
    itemsRef.current = [];
    pendingAddsRef.current = pendingAddsRef.current.filter(
      (pendingAdd) => pendingAdd.userId === userId
    );

    let request = loadRequestRef.current;
    if (!request || request.key !== requestKey) {
      const promise = (async () => {
        if (!userId) {
          const products = await getProducts();
          const guestItems = readGuestCart();
          const productsById = new Map(
            products.map((product) => [String(product._id), product])
          );
          const hydratedItems = guestItems.flatMap((item) => {
            const product = productsById.get(item.productId);
            return product ? [{ ...item, product }] : [];
          });
          const removedCount = guestItems.length - hydratedItems.length;
          writeGuestCart(hydratedItems);
          return {
            items: hydratedItems,
            error: removedCount ? cartUnavailableMessage(removedCount) : "",
          };
        }

        await writeQueueRef.current.catch(() => undefined);
        let cart = await getCart();
        const guestItems = readGuestCart();
        let itemsToSave = mergeCartItems(cart.items, guestItems);
        let removedCount = cart.removedProductCount || 0;
        let unavailableAddCount = 0;

        if (guestItems.length > 0) {
          cart = await saveCart(serializeCartItems(itemsToSave));
          removedCount += cart.removedProductCount || 0;
          itemsToSave = cart.items;
          window.localStorage.removeItem(CART_STORAGE_KEY);
        }

        while (true) {
          const pendingAdds = pendingAddsRef.current.filter(
            (pendingAdd) => pendingAdd.userId === userId
          );
          pendingAddsRef.current = pendingAddsRef.current.filter(
            (pendingAdd) => pendingAdd.userId !== userId
          );
          if (pendingAdds.length === 0) {
            break;
          }

          const nextItems = pendingAdds.reduce((currentItems, pendingAdd) => {
            const nextCart = incrementItem(currentItems, pendingAdd.product);
            if (nextCart === currentItems) {
              unavailableAddCount += 1;
            }
            return nextCart;
          }, itemsToSave);
          itemsToSave = nextItems;
          try {
            cart = await saveCart(serializeCartItems(itemsToSave));
          } catch (requestError) {
            pendingAddsRef.current = [
              ...pendingAdds,
              ...pendingAddsRef.current,
            ];
            throw requestError;
          }
          removedCount += cart.removedProductCount || 0;
          itemsToSave = cart.items;
        }

        window.localStorage.removeItem(CART_STORAGE_KEY);
        return {
          items: itemsToSave,
          error: removedCount
            ? cartUnavailableMessage(removedCount)
            : unavailableAddCount
              ? "Some products could not be added because they are unavailable or at their stock limit."
              : "",
        };
      })();
      request = { key: requestKey, promise };
      loadRequestRef.current = request;
    }

    request.promise
      .then((result) => {
        if (isMounted) {
          commitItems(result.items);
          setLoadState({
            key: requestKey,
            isLoading: false,
            isReady: true,
            error: result.error,
          });
          setMutationError({ key: requestKey, message: "" });
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          commitItems([]);
          setLoadState({
            key: requestKey,
            isLoading: false,
            isReady: false,
            error: requestError.message,
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [commitItems, isAuthLoading, requestKey, userId]);

  const addItem = useCallback((product) => {
    if (!product?._id) {
      setMutationError({ key: requestKey, message: "This product cannot be added to the cart." });
      return;
    }

    if (userId && isLoading) {
      pendingAddsRef.current.push({
        userId,
        product,
      });
      return;
    }
    if (userId && !isCartReady) {
      setMutationError({
        key: requestKey,
        message: "Your saved cart could not be loaded. Refresh and try again.",
      });
      return;
    }

    if (!userId && !isCartReady) {
      if (!isLoading) {
        setMutationError({
          key: requestKey,
          message: "Your cart could not be loaded. Refresh and try again.",
        });
        return;
      }

      try {
        const productsById = new Map(
          itemsRef.current.map((item) => [item.productId, item.product])
        );
        const currentItems = readGuestCart().map((item) => ({
          ...item,
          product: productsById.get(item.productId),
        }));
        const nextItems = incrementItem(currentItems, product);
        if (nextItems === currentItems) {
          setMutationError({
            key: requestKey,
            message: "This product is unavailable or has reached its stock limit.",
          });
          return;
        }
        writeGuestCart(nextItems);
        return;
      } catch (storageError) {
        setMutationError({
          key: requestKey,
          message: `Unable to read the guest cart: ${storageError.message}`,
        });
        return;
      }
    }

    const nextItems = incrementItem(itemsRef.current, product);
    if (nextItems === itemsRef.current) {
      setMutationError({
        key: requestKey,
        message: "This product is unavailable or has reached its stock limit.",
      });
      return;
    }
    commitItems(nextItems);

    if (userId) {
      persistAuthenticatedCart(nextItems, userId);
      return;
    }

    try {
      writeGuestCart(nextItems);
      setMutationError({ key: requestKey, message: "" });
    } catch (storageError) {
      setMutationError({
        key: requestKey,
        message: `Unable to save the guest cart: ${storageError.message}`,
      });
    }
  }, [commitItems, isCartReady, isLoading, persistAuthenticatedCart, requestKey, userId]);

  const setItemQuantity = useCallback((productId, quantity) => {
    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      isLoading ||
      !isCartReady
    ) {
      return;
    }

    if (!itemsRef.current.some((item) => item.productId === productId)) {
      return;
    }
    const nextItems = updateQuantity(itemsRef.current, productId, quantity);
    if (nextItems === itemsRef.current) {
      return;
    }
    commitItems(nextItems);

    if (userId) {
      persistAuthenticatedCart(nextItems, userId);
      return;
    }

    try {
      writeGuestCart(nextItems);
      setMutationError({ key: requestKey, message: "" });
    } catch (storageError) {
      setMutationError({
        key: requestKey,
        message: `Unable to save the guest cart: ${storageError.message}`,
      });
    }
  }, [commitItems, isCartReady, isLoading, persistAuthenticatedCart, requestKey, userId]);

  const removeItem = useCallback((productId) => {
    if (isLoading || !isCartReady) {
      return;
    }

    const nextItems = itemsRef.current.filter(
      (item) => item.productId !== productId
    );
    if (nextItems.length === itemsRef.current.length) {
      return;
    }
    commitItems(nextItems);

    if (userId) {
      persistAuthenticatedCart(nextItems, userId);
      return;
    }

    try {
      writeGuestCart(nextItems);
      setMutationError({ key: requestKey, message: "" });
    } catch (storageError) {
      setMutationError({
        key: requestKey,
        message: `Unable to save the guest cart: ${storageError.message}`,
      });
    }
  }, [commitItems, isCartReady, isLoading, persistAuthenticatedCart, requestKey, userId]);

  const value = useMemo(
    () => ({ items, isLoading, error, addItem, setItemQuantity, removeItem }),
    [items, isLoading, error, addItem, setItemQuantity, removeItem]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

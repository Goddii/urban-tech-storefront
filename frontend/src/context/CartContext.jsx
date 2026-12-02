import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { products } from "../data/products.js";
import {
  addCartProduct,
  CART_STORAGE_KEY,
  getCartLines,
  removeCartProduct,
  sanitizeCartEntries,
  setCartQuantity,
} from "../lib/cart.js";

const CartContext = createContext(null);

function readCart() {
  try {
    const saved = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return { entries: [], warning: "" };

    return {
      entries: sanitizeCartEntries(JSON.parse(saved), products),
      warning: "",
    };
  } catch {
    return {
      entries: [],
      warning: "Your saved cart could not be read. You can start a new cart now.",
    };
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(readCart);
  const lines = useMemo(() => getCartLines(cart.entries, products), [cart.entries]);
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart.entries));
    } catch {
      setCart((current) => ({
        ...current,
        warning: "Cart changes are not being saved on this device.",
      }));
    }
  }, [cart.entries]);

  const value = useMemo(() => ({
    lines,
    itemCount,
    warning: cart.warning,
    addProduct(product, quantity = 1) {
      setCart((current) => ({
        ...current,
        entries: addCartProduct(current.entries, product, quantity),
      }));
    },
    updateQuantity(slug, quantity) {
      setCart((current) => ({
        ...current,
        entries: setCartQuantity(current.entries, slug, quantity),
      }));
    },
    removeProduct(slug) {
      setCart((current) => ({
        ...current,
        entries: removeCartProduct(current.entries, slug),
      }));
    },
    clearCart() {
      setCart((current) => ({ ...current, entries: [] }));
    },
  }), [cart.warning, itemCount, lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}

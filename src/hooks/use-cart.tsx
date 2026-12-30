"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  computeLineTotalPaise,
  computeUnitPricePaise,
} from "@/features/billing/calculate";
import type { CartItem, CoffeeSize, ProductDTO } from "@/types";

const CART_STORAGE_KEY = "brewhaus_cart_v1";

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotalPaise: number;
  isHydrated: boolean;
  isDrawerOpen: boolean;
  lastAddedKey: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (product: ProductDTO, size: CoffeeSize, quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  increment: (key: string) => void;
  decrement: (key: string) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function sanitizeStoredItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const validSizes = new Set<CoffeeSize>(["SMALL", "MEDIUM", "LARGE"]);
  const result: CartItem[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    if (
      typeof obj.productId !== "string" ||
      typeof obj.slug !== "string" ||
      typeof obj.name !== "string" ||
      typeof obj.image !== "string" ||
      typeof obj.basePrice !== "number" ||
      typeof obj.quantity !== "number" ||
      !validSizes.has(obj.size as CoffeeSize)
    ) {
      continue;
    }

    const size = obj.size as CoffeeSize;
    const basePrice = Math.max(0, Math.round(obj.basePrice));
    const unitPrice = computeUnitPricePaise(basePrice, size);
    const quantity = Math.min(20, Math.max(1, Math.round(obj.quantity)));
    const key = `${obj.productId}:${size}`;

    result.push({
      key,
      productId: obj.productId,
      slug: obj.slug,
      name: obj.name,
      image: obj.image,
      basePrice,
      size,
      unitPrice,
      quantity,
    });
  }

  return result;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastAddedKey, setLastAddedKey] = useState<string | null>(null);

  // Hydrate cart from localStorage on client mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setItems(sanitizeStoredItems(parsed));
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist cart changes to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage may be full or unavailable in private mode
    }
  }, [items, isHydrated]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen]);

  // Lock body scroll while drawer is open
  useEffect(() => {
    if (!isDrawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isDrawerOpen]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  const addItem = useCallback(
    (product: ProductDTO, size: CoffeeSize, quantity = 1) => {
      const safeQty = Math.min(20, Math.max(1, Math.round(quantity)));
      const key = `${product.id}:${size}`;
      const unitPrice = computeUnitPricePaise(product.basePrice, size);

      setItems((prev) => {
        const idx = prev.findIndex((item) => item.key === key);
        if (idx >= 0) {
          const updated = [...prev];
          const existing = updated[idx];
          updated[idx] = {
            ...existing,
            unitPrice,
            quantity: Math.min(20, existing.quantity + safeQty),
          };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.image,
            basePrice: product.basePrice,
            size,
            unitPrice,
            quantity: safeQty,
          },
        ];
      });

      setLastAddedKey(key);
      window.setTimeout(() => {
        setLastAddedKey((curr) => (curr === key ? null : curr));
      }, 1500);
    },
    [],
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    const rounded = Math.round(quantity);
    if (rounded <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(20, rounded) } : item,
      ),
    );
  }, []);

  const increment = useCallback((key: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(20, item.quantity + 1) }
          : item,
      ),
    );
  }, []);

  const decrement = useCallback((key: string) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotalPaise = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + computeLineTotalPaise(item.unitPrice, item.quantity),
        0,
      ),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount,
      subtotalPaise,
      isHydrated,
      isDrawerOpen,
      lastAddedKey,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQuantity,
      increment,
      decrement,
      removeItem,
      clearCart,
    }),
    [
      items,
      itemCount,
      subtotalPaise,
      isHydrated,
      isDrawerOpen,
      lastAddedKey,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQuantity,
      increment,
      decrement,
      removeItem,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}

"use client";

import { useEffect, useMemo, useState } from "react";

type CartItem = {
  productId: string;
  title: string;
  imageUrl?: string | null;
  price: number;
  quantity: number;
};

const CART_STORAGE_PREFIX = "flowersaas-cart";

export function useCart(shopSlug: string) {
  const storageKey = `${CART_STORAGE_PREFIX}:${shopSlug}`;
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }

    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return [];
    }

    try {
      return JSON.parse(raw) as CartItem[];
    } catch {
      window.localStorage.removeItem(storageKey);
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items, storageKey]);

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { itemCount, total };
  }, [items]);

  return {
    items,
    itemCount: totals.itemCount,
    total: totals.total,
    addItem(item: Omit<CartItem, "quantity">) {
      setItems((current) => {
        const existing = current.find((entry) => entry.productId === item.productId);
        if (existing) {
          return current.map((entry) =>
            entry.productId === item.productId
              ? { ...entry, quantity: entry.quantity + 1 }
              : entry,
          );
        }

        return [...current, { ...item, quantity: 1 }];
      });
    },
    updateQuantity(productId: string, quantity: number) {
      setItems((current) =>
        quantity <= 0
          ? current.filter((item) => item.productId !== productId)
          : current.map((item) =>
              item.productId === productId ? { ...item, quantity } : item,
            ),
      );
    },
    removeItem(productId: string) {
      setItems((current) => current.filter((item) => item.productId !== productId));
    },
    clear() {
      setItems([]);
    },
  };
}

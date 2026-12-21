"use client";

import { useSyncExternalStore } from "react";

import { useCatalog } from "@/components/store/catalog-provider";

import type { Product, ProductColor } from "./types";

/** A tiny localStorage-backed store, synced across components and tabs. */
function persisted<T>(key: string, initial: T, isValid: (v: unknown) => v is T) {
  let value = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  const load = () => {
    loaded = true;
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      value = isValid(parsed) ? parsed : initial;
    } catch {
      value = initial;
    }
  };
  const get = () => {
    if (!loaded) load();
    return value;
  };
  const emit = () => listeners.forEach((l) => l());

  return {
    get,
    set(next: T) {
      value = next;
      loaded = true;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage can be full or blocked; keep the in-memory value.
      }
      emit();
    },
    // Named like a hook, so the React compiler never memoizes the call away.
    useValue: () =>
      useSyncExternalStore(
        (listener) => {
          listeners.add(listener);
          const onStorage = (e: StorageEvent) => {
            if (e.key !== key) return;
            load();
            listener();
          };
          window.addEventListener("storage", onStorage);
          return () => {
            listeners.delete(listener);
            window.removeEventListener("storage", onStorage);
          };
        },
        get,
        () => initial,
      ),
  };
}

export type CartLine = { slug: string; color: string; size: string; qty: number };
export type ResolvedLine = CartLine & { product: Product; colorInfo: ProductColor };

const isCart = (v: unknown): v is CartLine[] =>
  Array.isArray(v) &&
  v.every(
    (l) =>
      typeof l?.slug === "string" &&
      typeof l?.color === "string" &&
      typeof l?.size === "string" &&
      Number.isInteger(l?.qty) &&
      l.qty > 0,
  );
const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((s) => typeof s === "string");

const cartStore = persisted<CartLine[]>("ecom-cart", [], isCart);
const wishlistStore = persisted<string[]>("ecom-wishlist", [], isStringArray);

const same = (a: CartLine, b: Omit<CartLine, "qty">) =>
  a.slug === b.slug && a.color === b.color && a.size === b.size;
const clampQty = (qty: number, stock: number) => Math.max(1, Math.min(qty, stock));

export function useCart() {
  const { pick } = useCatalog();
  const lines = cartStore.useValue().flatMap((line): ResolvedLine[] => {
    const [product] = pick([line.slug]);
    const colorInfo = product?.colors.find((c) => c.name === line.color);
    return product && colorInfo ? [{ ...line, product, colorInfo }] : [];
  });
  return {
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((n, l) => n + l.qty * l.product.price, 0),
  };
}

export const cart = {
  /** `stock` caps the quantity. */
  add(line: CartLine, stock: number) {
    const lines = cartStore.get();
    cartStore.set(
      lines.some((l) => same(l, line))
        ? lines.map((l) =>
            same(l, line) ? { ...l, qty: clampQty(l.qty + line.qty, stock) } : l,
          )
        : [...lines, { ...line, qty: clampQty(line.qty, stock) }],
    );
  },
  setQty(line: Omit<CartLine, "qty">, qty: number, stock: number) {
    cartStore.set(
      cartStore.get().map((l) => (same(l, line) ? { ...l, qty: clampQty(qty, stock) } : l)),
    );
  },
  remove(line: Omit<CartLine, "qty">) {
    cartStore.set(cartStore.get().filter((l) => !same(l, line)));
  },
  clear: () => cartStore.set([]),
};

export const useWishlist = () => wishlistStore.useValue();
export const toggleWishlist = (slug: string) => {
  const list = wishlistStore.get();
  wishlistStore.set(list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);
};

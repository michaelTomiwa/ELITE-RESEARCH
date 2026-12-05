"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export interface CartItem { id: string; slug: string; title: string; priceNgn: number; category: string }
interface Cart { items: CartItem[]; add: (i: CartItem) => void; remove: (id: string) => void; clear: () => void; has: (id: string) => boolean; total: number }

const Ctx = createContext<Cart | null>(null);
const KEY = "elite_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch {} }, []);
  const save = useCallback((next: CartItem[]) => { setItems(next); localStorage.setItem(KEY, JSON.stringify(next)); }, []);
  const value = useMemo<Cart>(() => ({
    items,
    add: (i) => { if (!items.some((x) => x.id === i.id)) save([...items, i]); },
    remove: (id) => save(items.filter((x) => x.id !== id)),
    clear: () => save([]),
    has: (id) => items.some((x) => x.id === id),
    total: items.reduce((a, x) => a + x.priceNgn, 0),
  }), [items, save]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { Product } from './types';

export interface CartLine { id: string; slug: string; name: string; price: number; image?: string; qty: number }
interface Cart {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (p: Product, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
}
const Ctx = createContext<Cart | null>(null);
const KEY = 'tico_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setLines(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch {} }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} }, [lines]);

  const add = (p: Product, qty = 1) => {
    setLines(ls => {
      const ex = ls.find(l => l.id === p.id);
      if (ex) return ls.map(l => (l.id === p.id ? { ...l, qty: l.qty + qty } : l));
      return [...ls, { id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0], qty }];
    });
    setOpen(true);
  };
  const setQty = (id: string, qty: number) =>
    setLines(ls => (qty <= 0 ? ls.filter(l => l.id !== id) : ls.map(l => (l.id === id ? { ...l, qty } : l))));

  return (
    <Ctx.Provider value={{
      lines, add, setQty, clear: () => setLines([]), open, setOpen,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + l.qty * l.price, 0),
    }}>
      {children}
    </Ctx.Provider>
  );
}
export const useCart = () => useContext(Ctx)!;

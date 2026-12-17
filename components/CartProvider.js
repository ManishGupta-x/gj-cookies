'use client';
// Cart + orders state (replaces the design's window.GJ / store.js).
// localStorage is only read inside effects, so server HTML and first client render always match.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getProduct } from '@/lib/products';

const CART_KEY = 'gj_cart';
const ORDERS_KEY = 'gj_orders';
const POP_KEY = 'gj_add_pop_seen_ids'; // sessionStorage: first-add popup shows once per flavour per visit
const MAX_QTY = 99;

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);

const read = (store, key, fallback) => {
  try { return JSON.parse(store.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (store, key, value) => {
  try { store.setItem(key, JSON.stringify(value)); } catch { /* private mode / quota: cart just won't persist */ }
};
// Only known flavours with a sane quantity survive a reload (guards against stale or tampered storage).
const clean = (raw) =>
  Object.fromEntries(
    Object.entries(raw && typeof raw === 'object' ? raw : {})
      .filter(([id, q]) => getProduct(id) && Number.isInteger(q) && q > 0)
      .map(([id, q]) => [id, Math.min(q, MAX_QTY)])
  );

export default function CartProvider({ children }) {
  const [cart, setCart] = useState({});
  const [orders, setOrders] = useState([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [popId, setPopId] = useState(null);
  const cartRef = useRef({});
  const ordersRef = useRef([]);

  useEffect(() => {
    const sync = () => {
      cartRef.current = clean(read(localStorage, CART_KEY, {}));
      ordersRef.current = read(localStorage, ORDERS_KEY, []);
      setCart(cartRef.current);
      setOrders(ordersRef.current);
    };
    sync();
    setReady(true);
    const onStorage = (e) => { if (e.key === CART_KEY || e.key === ORDERS_KEY) sync(); }; // other tabs
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const commit = useCallback((next) => {
    cartRef.current = next;
    setCart(next);
    write(localStorage, CART_KEY, next);
  }, []);

  const maybePop = useCallback((id) => {
    const seen = read(sessionStorage, POP_KEY, []);
    if (seen.includes(id)) return;
    write(sessionStorage, POP_KEY, [...seen, id]);
    setPopId(id);
  }, []);

  const add = useCallback((id, qty = 1) => {
    if (!getProduct(id)) return;
    commit({ ...cartRef.current, [id]: Math.min((cartRef.current[id] || 0) + qty, MAX_QTY) });
    maybePop(id);
  }, [commit, maybePop]);

  const setQty = useCallback((id, qty) => {
    const next = { ...cartRef.current };
    if (qty <= 0) delete next[id]; else next[id] = Math.min(qty, MAX_QTY);
    commit(next);
  }, [commit]);

  const addMany = useCallback((items) => {
    const next = { ...cartRef.current };
    Object.entries(clean(items)).forEach(([id, q]) => { next[id] = Math.min((next[id] || 0) + q, MAX_QTY); });
    commit(next);
  }, [commit]);

  const clear = useCallback(() => commit({}), [commit]);

  const saveOrder = useCallback((order) => {
    ordersRef.current = [order, ...ordersRef.current].slice(0, 50);
    setOrders(ordersRef.current);
    write(localStorage, ORDERS_KEY, ordersRef.current);
  }, []);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const dismissPop = useCallback(() => setPopId(null), []);

  const { count, total } = useMemo(() => {
    let c = 0, t = 0;
    for (const [id, q] of Object.entries(cart)) { c += q; t += (getProduct(id)?.price || 0) * q; }
    return { count: c, total: t };
  }, [cart]);

  const value = useMemo(
    () => ({ ready, cart, count, total, add, setQty, addMany, clear, orders, saveOrder, drawerOpen, openDrawer, closeDrawer, popId, dismissPop }),
    [ready, cart, count, total, add, setQty, addMany, clear, orders, saveOrder, drawerOpen, openDrawer, closeDrawer, popId, dismissPop]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

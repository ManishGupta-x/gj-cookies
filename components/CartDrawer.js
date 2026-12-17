'use client';
// Side drawer on desktop, bottom sheet on phones (same element, CSS switches at 640px).
import Link from 'next/link';
import { useRef } from 'react';
import { useCart } from './CartProvider';
import useDialog from './useDialog';
import { CartLine, ShipMeter } from './cart-ui';
import { getProduct, inr } from '@/lib/products';

export default function CartDrawer() {
  const { cart, total, drawerOpen, closeDrawer } = useCart();
  const ref = useRef(null);
  useDialog(drawerOpen, ref, closeDrawer);

  const lines = Object.entries(cart).map(([id, qty]) => [getProduct(id), qty]).filter(([p]) => p);

  return (
    <>
      <div className={`drawer-scrim${drawerOpen ? ' open' : ''}`} onClick={closeDrawer} aria-hidden="true" />
      <aside
        ref={ref}
        className={`drawer${drawerOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        inert={!drawerOpen}
        tabIndex={-1}
      >
        <div className="drawer-grip" aria-hidden="true" />
        <div className="drawer-head">
          <h3 id="drawer-title">Your box</h3>
          <button className="drawer-close" onClick={closeDrawer} aria-label="Close your box">✕</button>
        </div>
        <div className="drawer-items">
          {lines.length === 0 ? (
            <p className="drawer-empty">Your box is empty.<br />The cookies are waiting.</p>
          ) : (
            lines.map(([p, qty]) => <CartLine key={p.id} p={p} qty={qty} />)
          )}
        </div>
        <div className="drawer-foot">
          {lines.length > 0 && <ShipMeter subtotal={total} />}
          <div className="drawer-total"><span>Subtotal</span><span>{inr(total)}</span></div>
          {lines.length > 0 ? (
            <Link className="btn btn-primary" href="/checkout" onClick={closeDrawer}>Proceed to checkout</Link>
          ) : (
            <Link className="btn btn-primary" href="/#collection" onClick={closeDrawer}>Shop cookies</Link>
          )}
        </div>
      </aside>
    </>
  );
}

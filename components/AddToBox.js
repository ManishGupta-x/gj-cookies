'use client';
import { useState } from 'react';
import { useCart } from './CartProvider';
import { Stepper } from './cart-ui';
import { inr } from '@/lib/products';

// Product-page buy box: pick a quantity, add it, see what's already in the box.
export default function AddToBox({ p }) {
  const { add, cart, ready, openDrawer } = useCart();
  const [n, setN] = useState(1);
  const inBox = ready ? cart[p.id] || 0 : 0;

  return (
    <div className="pd-buy">
      <Stepper name={p.name} qty={n} onDec={() => setN((v) => Math.max(1, v - 1))} onInc={() => setN((v) => Math.min(99, v + 1))} />
      <button className="btn btn-primary" onClick={() => { add(p.id, n); setN(1); }}>
        Add to box · {inr(p.price * n)}
      </button>
      {inBox > 0 && (
        <p className="pd-inbox" role="status">
          {inBox} in your box · <button className="link-btn" onClick={openDrawer}>View box</button>
        </p>
      )}
    </div>
  );
}

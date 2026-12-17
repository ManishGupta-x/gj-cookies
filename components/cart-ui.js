'use client';
// Small cart building blocks shared by the drawer, the checkout summary, cards and the product page.
import Image from 'next/image';
import { useCart } from './CartProvider';
import { BOX, FREE_DELIVERY_AT, inr } from '@/lib/products';

export function Stepper({ name, qty, onDec, onInc }) {
  return (
    <div className="qty" role="group" aria-label={`${name} quantity`}>
      <button type="button" onClick={onDec} aria-label={`Remove one ${name}`}>−</button>
      <span aria-live="polite">{qty}</span>
      <button type="button" onClick={onInc} aria-label={`Add one ${name}`} disabled={qty >= 99}>+</button>
    </div>
  );
}

export function CartLine({ p, qty }) {
  const { setQty } = useCart();
  return (
    <div className="cart-line">
      <div className="cart-line-thumb"><Image src={BOX} alt="" sizes="64px" /></div>
      <div className="cart-line-info">
        <div className="name">{p.name}</div>
        <div className="price">{inr(p.price)}</div>
      </div>
      <Stepper name={p.name} qty={qty} onDec={() => setQty(p.id, qty - 1)} onInc={() => setQty(p.id, qty + 1)} />
    </div>
  );
}

// "Add ₹X more for free delivery" — threshold comes from the design's checkout (₹499).
export function ShipMeter({ subtotal }) {
  const left = FREE_DELIVERY_AT - subtotal;
  const pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_AT) * 100));
  return (
    <div className={`ship-meter${left <= 0 ? ' done' : ''}`}>
      <p>{left <= 0 ? <b>Free delivery unlocked.</b> : <>Add <b>{inr(left)}</b> more for free delivery</>}</p>
      <div
        className="meter-bar"
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={FREE_DELIVERY_AT}
        aria-valuenow={Math.min(subtotal, FREE_DELIVERY_AT)}
      >
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

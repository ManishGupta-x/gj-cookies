'use client';
// First time a flavour is added this visit: bottom-right card with the thumbs-up cookie and a stepper (auto-hides after 9s).
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useCart } from './CartProvider';
import { getProduct } from '@/lib/products';
import thumbs from '@/assets/cookie-guy-thumbs.png';

export default function AddPopup() {
  const { popId, dismissPop, cart, setQty, openDrawer } = useCart();
  const [on, setOn] = useState(false);
  const timer = useRef(0);
  const p = popId ? getProduct(popId) : null;
  const qty = popId ? cart[popId] || 0 : 0;

  const arm = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(dismissPop, 9000);
  }, [dismissPop]);

  useEffect(() => {
    if (!popId) { setOn(false); return; }
    const raf = requestAnimationFrame(() => setOn(true));
    arm();
    return () => { cancelAnimationFrame(raf); clearTimeout(timer.current); };
  }, [popId, arm]);

  if (!p) return null;

  const dec = () => {
    if (qty <= 1) { setQty(p.id, 0); dismissPop(); return; }
    setQty(p.id, qty - 1); arm();
  };
  const inc = () => { setQty(p.id, qty + 1); arm(); };

  return (
    <div className={`addpop${on ? ' on' : ''}`} role="status" onKeyDown={(e) => e.key === 'Escape' && dismissPop()}>
      <Image className="addpop-guy" src={thumbs} alt="" sizes="88px" />
      <div className="addpop-body">
        <h4>Great pick!</h4>
        <p className="addpop-name">{p.name} is in your box.</p>
        <div className="addpop-row">
          <div className="qty" role="group" aria-label={`${p.name} quantity`}>
            <button onClick={dec} aria-label="Decrease">−</button>
            <span>{qty}</span>
            <button onClick={inc} aria-label="Increase">+</button>
          </div>
          <button className="addpop-view" onClick={() => { dismissPop(); openDrawer(); }}>View box</button>
        </div>
      </div>
      <button className="addpop-close" onClick={dismissPop} aria-label="Close">✕</button>
    </div>
  );
}

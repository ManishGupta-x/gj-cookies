'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useCart } from './CartProvider';
import { Stepper } from './cart-ui';
import { BOX, FILTERS, PRODUCTS, inr } from '@/lib/products';

function Card({ p }) {
  const { add, setQty, cart, ready } = useCart();
  const qty = ready ? cart[p.id] || 0 : 0;
  const [flash, setFlash] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onAdd = () => {
    add(p.id, 1);
    setFlash(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFlash(false), 1200);
  };

  return (
    <article className="card4" style={{ '--pa': p.accent }} data-reveal>
      <Link href={`/cookies/${p.id}`} className="card4-stage" aria-label={`${p.name} — details`}>
        {p.badge && <span className="badge4">{p.badge}</span>}
        <Image src={BOX} alt="" sizes="130px" />
      </Link>
      <div className="card4-body">
        <h3><Link href={`/cookies/${p.id}`}>{p.name}</Link></h3>
        <p className="tag4">{p.tagline}</p>
        <div className="card4-foot">
          <span className="price">{inr(p.price)}</span>
          {qty > 0 && !flash ? (
            <Stepper name={p.name} qty={qty} onDec={() => setQty(p.id, qty - 1)} onInc={() => setQty(p.id, qty + 1)} />
          ) : (
            <button className={`add4${flash ? ' added' : ''}`} onClick={onAdd} aria-label={`Add ${p.name} to your box`}>
              <span className="add-label">{flash ? 'Added ✓' : 'Add'}</span>
              <span className="add-plus" aria-hidden="true">{flash ? '✓' : '+'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Collection() {
  const [filter, setFilter] = useState('all');
  const list = PRODUCTS.filter((p) => filter === 'all' || p.badge === filter);

  return (
    <>
      <div className="chips" role="group" aria-label="Filter flavours">
        {FILTERS.map((f) => (
          <button key={f.key} className="chip" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">Showing {list.length} {list.length === 1 ? 'flavour' : 'flavours'}</p>
      <div className="grid4">
        {list.map((p) => <Card key={p.id} p={p} />)}
      </div>
    </>
  );
}

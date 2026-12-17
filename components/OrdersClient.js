'use client';
// "My orders". Orders live in this browser (localStorage) until a real backend exists; the tracking
// timeline is simulated from the order time, as in the design. Time-based values are computed after mount.
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';
import { BOX, getProduct, inr } from '@/lib/products';

const STAGES = [
  { label: 'Placed', afterMin: 0 },
  { label: 'Baking', afterMin: 1 },
  { label: 'Shipped', afterMin: 3 },
  { label: 'Out for delivery', afterMin: 6 },
  { label: 'Delivered', afterMin: 10 },
];

const stageOf = (order, now) => {
  const mins = (now - order.placedAt) / 60000;
  return STAGES.reduce((idx, s, i) => (mins >= s.afterMin ? i : idx), 0);
};
const fmtDate = (ts) =>
  new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) +
  ', ' + new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export default function OrdersClient() {
  const { ready, orders, addMany, openDrawer } = useCart();
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 20000); // keeps the demo timeline moving
    return () => clearInterval(t);
  }, []);

  if (!ready || now === null) return <div className="page-shell"><p className="page-sub">Loading your orders…</p></div>;

  const h = new Date(now).getHours();
  const first = orders[0]?.name?.split(' ')[0];
  const greeting = `${h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}${first ? `, ${first}` : ''}.`;

  if (orders.length === 0) {
    return (
      <div className="page-shell">
        <p className="breadcrumb"><Link href="/">Home</Link> &nbsp;/&nbsp; My orders</p>
        <div className="empty-state">
          <div className="glyph"><span className="gj-cookie gj-cookie--inline" aria-hidden="true" /></div>
          <h2>No orders yet.</h2>
          <p>Your first box of Shimla is one click away.</p>
          <Link className="btn btn-primary" href="/#collection">Explore the Collection</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="dash-head">
        <div>
          <p className="breadcrumb"><Link href="/">Home</Link> &nbsp;/&nbsp; My orders</p>
          <h1 className="page-title">{greeting}</h1>
          <p className="page-sub">Every box, from our oven to your door.</p>
        </div>
        <Link className="btn btn-ghost" href="/#collection">Order more</Link>
      </div>

      <div className="dash-side-grid">
        <div>
          {orders.map((o) => {
            const idx = stageOf(o, now);
            const delivered = idx === STAGES.length - 1;
            return (
              <article className="order-card" key={o.id}>
                <div className="order-card-head">
                  <div><span className="oid">{o.id}</span> &nbsp; <span className="odate">{fmtDate(o.placedAt)}</span></div>
                  <span className={`order-status-chip${delivered ? ' delivered' : ''}`}>{STAGES[idx].label}</span>
                </div>
                <div className="order-items-row">
                  {Object.entries(o.items).map(([id, qty]) => {
                    const p = getProduct(id);
                    return p && (
                      <span className="order-item-chip" key={id}>
                        <Image src={BOX} alt="" sizes="28px" />
                        {p.name} <span className="q">× {qty}</span>
                      </span>
                    );
                  })}
                </div>
                <ol className="track" aria-label="Order progress">
                  {STAGES.map((s, i) => {
                    const cls = delivered || i < idx ? 'done' : i === idx ? 'now' : '';
                    return (
                      <li key={s.label} className={`track-step ${cls}`} aria-current={i === idx ? 'step' : undefined}>
                        <div className="bar" /><div className="dot" /><div className="lbl">{s.label}</div>
                        {i === idx && !delivered && <div className="eta">In progress</div>}
                      </li>
                    );
                  })}
                </ol>
                <div className="order-card-foot">
                  <div className="order-total">
                    {inr(o.total)}<small>{o.payment}{o.delivery === 0 ? ' · Free delivery' : ''}</small>
                  </div>
                  <div className="order-actions">
                    <button className="btn btn-ghost btn-small" onClick={() => { addMany(o.items); openDrawer(); }}>Reorder</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <aside>
          {orders[0].address && (
            <div className="dash-info-card"><h4>Delivering to</h4><p>{orders[0].address}</p></div>
          )}
          <div className="dash-info-card">
            <h4>Fresh batch promise</h4>
            <p className="muted">Every order is baked after you place it. If your cookies are more than 7 days out of the oven on arrival, the box is on us.</p>
          </div>
          <div className="dash-info-card">
            <h4>Need help?</h4>
            <p className="muted">Write to <a href="mailto:care@guptajees.in"><strong>care@guptajees.in</strong></a> — a human from the bakehouse replies within a day.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

'use client';
// Checkout (demo — no payment is processed). Card / UPI details live in component state only:
// they are never written to storage, and the form is wiped as soon as the order is placed.
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useCart } from './CartProvider';
import { CartLine, ShipMeter } from './cart-ui';
import { deliveryFor, getProduct, inr } from '@/lib/products';

const RULES = {
  name:  [(v) => v.trim().length > 1, 'Please enter your name'],
  phone: [(v) => /^[+\d][\d\s-]{8,14}$/.test(v.trim()), 'Enter a valid phone number'],
  email: [(v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()), 'Enter a valid email'],
  addr:  [(v) => v.trim().length > 4, 'Required'],
  city:  [(v) => v.trim().length > 1, 'Required'],
  pin:   [(v) => /^\d{6}$/.test(v.trim()), 'Enter a 6-digit PIN'],
  upi:   [(v) => /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(v.trim()), 'Enter a valid UPI ID (name@bank)'],
  card:  [(v) => /^\d{16}$/.test(v.replace(/\s/g, '')), 'Enter a 16-digit card number'],
  exp:   [(v) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v), 'MM/YY'],
  cvv:   [(v) => /^\d{3}$/.test(v), '3 digits'],
};
// Light input masks so people can't type junk.
const FORMAT = {
  phone: (s) => s.replace(/[^\d+\s-]/g, '').slice(0, 15),
  pin:   (s) => s.replace(/\D/g, '').slice(0, 6),
  card:  (s) => s.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(),
  exp:   (s) => { const d = s.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; },
  cvv:   (s) => s.replace(/\D/g, '').slice(0, 3),
};
const BASE_FIELDS = ['name', 'phone', 'email', 'addr', 'city', 'pin'];
const PAY_FIELDS = { upi: ['upi'], card: ['card', 'exp', 'cvv'], cod: [] };
const PAY = [
  ['upi', 'UPI', 'GPay, PhonePe, Paytm'],
  ['card', 'Card', 'Visa, Mastercard, RuPay'],
  ['cod', 'Cash', 'Pay on delivery'],
];
const EMPTY = { name: '', phone: '', email: '', addr: '', city: '', pin: '', upi: '', card: '', exp: '', cvv: '' };

function Field({ id, label, error, ...input }) {
  return (
    <div className={`field${error ? ' error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${id}-err` : undefined} {...input} />
      <span className="err" id={`${id}-err`}>{error}</span>
    </div>
  );
}

const CookieGlyph = () => <span className="gj-cookie gj-cookie--inline" aria-hidden="true" />;

export default function CheckoutClient() {
  const { ready, cart, count, total, clear, saveOrder } = useCart();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [pay, setPay] = useState('upi');
  const [placed, setPlaced] = useState(null);
  const doneRef = useRef(null);

  useEffect(() => { if (placed) doneRef.current?.focus(); }, [placed]);

  const lines = Object.entries(cart).map(([id, qty]) => [getProduct(id), qty]).filter(([p]) => p);
  const delivery = deliveryFor(total);

  const check = (k, val = v[k]) => (RULES[k][0](val) ? '' : RULES[k][1]);
  const set = (k) => (e) => {
    const val = FORMAT[k] ? FORMAT[k](e.target.value) : e.target.value;
    setV((s) => ({ ...s, [k]: val }));
    if (errors[k]) setErrors((s) => ({ ...s, [k]: check(k, val) })); // clear the error as soon as it's fixed
  };
  const blur = (k) => () => { if (v[k] !== '') setErrors((s) => ({ ...s, [k]: check(k) })); };
  const bind = (k) => ({ id: `co-${k}`, name: k, value: v[k], onChange: set(k), onBlur: blur(k), error: errors[k] });

  const choosePay = (k) => {
    setPay(k);
    setErrors((s) => ({ ...s, upi: '', card: '', exp: '', cvv: '' }));
  };
  const onPayKey = (e) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = PAY[(PAY.findIndex(([k]) => k === pay) + d + PAY.length) % PAY.length][0];
    choosePay(next);
    document.getElementById(`pay-${next}`)?.focus();
  };

  const submit = (e) => {
    e.preventDefault();
    const keys = [...BASE_FIELDS, ...PAY_FIELDS[pay]];
    const errs = {};
    keys.forEach((k) => { const m = check(k); if (m) errs[k] = m; });
    setErrors(errs);
    const first = keys.find((k) => errs[k]);
    if (first) { document.getElementById(`co-${first}`)?.focus(); return; }

    const order = {
      id: 'GJ-' + Date.now().toString(36).toUpperCase().slice(-6),
      placedAt: Date.now(),
      items: cart,
      subtotal: total,
      delivery,
      total: total + delivery,
      name: v.name.trim(),
      address: `${v.addr.trim()}, ${v.city.trim()} — ${v.pin.trim()}`,
      payment: pay.toUpperCase(), // method only — never the card / UPI details
    };
    saveOrder(order);
    clear();
    setV(EMPTY);
    setPlaced(order);
    window.scrollTo({ top: 0 });
  };

  if (!ready) return <div className="page-shell"><p className="page-sub">Loading your box…</p></div>;

  if (placed) {
    return (
      <div className="page-shell">
        <div className="order-success show" ref={doneRef} tabIndex={-1}>
          <div className="mark" aria-hidden="true">✓</div>
          <h2>Your batch is reserved.</h2>
          <p className="oid">Order {placed.id}</p>
          <p>We&apos;ve started packing your box. Track every step — from our oven in Shimla to your door.</p>
          <div className="ctas">
            <Link className="btn btn-primary" href="/orders">Track my order</Link>
            <Link className="btn btn-ghost" href="/#collection">Keep browsing</Link>
          </div>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="page-shell">
        <div className="empty-state">
          <div className="glyph"><CookieGlyph /></div>
          <h2>Your box is empty.</h2>
          <p>Eight flavours are waiting to be discovered.</p>
          <Link className="btn btn-primary" href="/#collection">Explore the Collection</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <p className="breadcrumb"><Link href="/#collection">Collection</Link> &nbsp;/&nbsp; Checkout</p>
      <h1 className="page-title">Almost on its way.</h1>
      <p className="page-sub">Fresh batches leave the Shimla bakehouse every morning.</p>

      <div className="checkout-grid">
        <form id="checkout-form" noValidate onSubmit={submit}>
          <div className="panel">
            <h3><span className="panel-step">1</span>Contact</h3>
            <p className="panel-sub">We only use this for delivery updates.</p>
            <div className="form-row">
              <Field label="Full name" type="text" autoComplete="name" {...bind('name')} />
              <Field label="Phone" type="tel" autoComplete="tel" inputMode="tel" {...bind('phone')} />
            </div>
            <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
          </div>

          <div className="panel">
            <h3><span className="panel-step">2</span>Delivery address</h3>
            <p className="panel-sub">We deliver pan-India in 2–5 days.</p>
            <Field label="Street address" type="text" autoComplete="street-address" {...bind('addr')} />
            <div className="form-row">
              <Field label="City" type="text" autoComplete="address-level2" {...bind('city')} />
              <Field label="PIN code" type="text" inputMode="numeric" autoComplete="postal-code" {...bind('pin')} />
            </div>
          </div>

          <div className="panel">
            <h3><span className="panel-step">3</span>Payment</h3>
            <p className="panel-sub" id="pay-help">Choose how you&apos;d like to pay.</p>
            <div className="pay-seg" role="radiogroup" aria-labelledby="pay-help" onKeyDown={onPayKey}>
              {PAY.map(([k, label, sub]) => (
                <button
                  key={k}
                  id={`pay-${k}`}
                  type="button"
                  role="radio"
                  aria-checked={pay === k}
                  tabIndex={pay === k ? 0 : -1}
                  className={`pay-opt${pay === k ? ' on' : ''}`}
                  onClick={() => choosePay(k)}
                >
                  {label}<small>{sub}</small>
                </button>
              ))}
            </div>
            {pay === 'upi' && <Field label="UPI ID" type="text" placeholder="name@bank" autoComplete="off" {...bind('upi')} />}
            {pay === 'card' && (
              <>
                <Field label="Card number" type="text" inputMode="numeric" placeholder="1234 5678 9012 3456" autoComplete="cc-number" {...bind('card')} />
                <div className="form-row">
                  <Field label="Expiry" type="text" inputMode="numeric" placeholder="MM/YY" autoComplete="cc-exp" {...bind('exp')} />
                  <Field label="CVV" type="password" inputMode="numeric" placeholder="•••" autoComplete="cc-csc" {...bind('cvv')} />
                </div>
              </>
            )}
            {pay === 'cod' && (
              <p className="pay-note">
                Pay in cash when your box arrives. Please keep exact change handy — our delivery partners appreciate it.
              </p>
            )}
          </div>
        </form>

        <div className="summary">
          <div className="panel">
            <h3>Your box</h3>
            <p className="panel-sub">{count} {count === 1 ? 'box' : 'boxes'}</p>
            <div className="summary-lines">
              {lines.map(([p, qty]) => <CartLine key={p.id} p={p} qty={qty} />)}
            </div>
            <ShipMeter subtotal={total} />
            <div className="summary-totals">
              <div className="row"><span>Subtotal</span><span>{inr(total)}</span></div>
              <div className="row"><span>Delivery</span><span>{delivery === 0 ? <span className="free">Free</span> : inr(delivery)}</span></div>
              <div className="row grand"><span>Total</span><span>{inr(total + delivery)}</span></div>
            </div>
            <button className="btn btn-primary place-order" type="submit" form="checkout-form">Place order</button>
            <p className="secure-note">Demo checkout — no payment is processed.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

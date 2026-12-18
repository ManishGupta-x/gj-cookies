import { SHOP } from '@/lib/texts';

// The catalog accepts direct entry. The homepage and basket start at one.
export default function Quantity({ name, qty, onChange, editable = false }) {
  const label = editable ? name : name + ' ' + SHOP.quantity;
  return (
    <div className="quantity">
      <button type="button" disabled={qty <= (editable ? 0 : 1)} aria-label={SHOP.decrease + ' ' + label}
        onClick={() => onChange(qty - 1)}>−</button>
      {editable ? (
        <input type="text" inputMode="numeric" pattern="[0-9]*" aria-label={name + ' ' + SHOP.quantity}
          value={qty || ''} placeholder="0" onFocus={e => e.target.select()}
          onChange={e => { if (/^\d*$/.test(e.target.value)) onChange(Number(e.target.value)); }} />
      ) : <b aria-live="polite">{qty}</b>}
      <button type="button" aria-label={SHOP.increase + ' ' + label}
        onClick={() => onChange(qty + 1)}>+</button>
    </div>
  );
}

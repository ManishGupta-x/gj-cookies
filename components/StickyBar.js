'use client';
// Phones only (CSS): a pinned "View your box" bar once something is in the box.
import { usePathname } from 'next/navigation';
import { useCart } from './CartProvider';
import { inr } from '@/lib/products';

export default function StickyBar() {
  const pathname = usePathname();
  const { ready, count, total, openDrawer } = useCart();
  const show = ready && count > 0 && pathname !== '/checkout';
  return (
    <div className={`box-bar${show ? ' show' : ''}`} inert={!show}>
      <button className="box-bar-btn" onClick={openDrawer} aria-haspopup="dialog">
        <span className="bar-left"><span className="bar-qty">{count}</span>View your box</span>
        <span>{inr(total)}</span>
      </button>
    </div>
  );
}

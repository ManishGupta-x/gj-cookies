'use client';

import Image from 'next/image';
import Link from 'next/link';
import RangeArt from '@/components/RangeArt';
import { useOrder } from '@/components/OrderProvider';
import OrderForm from '@/components/OrderForm';
import { COOKIES } from '@/lib/content';
import { cookieStill } from '@/lib/images';

function Product({ cookie, bulk }) {
  const { items, adjust, setQuantity } = useOrder();
  const { id, name, bg, ink, ingredients } = cookie;
  const qty = items.find(item => item.id === id)?.qty || 0;

  return (
    <article className="product" aria-labelledby={id}>
      <div className="product-photo" style={{ backgroundColor: bg, '--rink': ink }}>
        <RangeArt coconut={id === 'coconut'} />
        <Image src={cookieStill(id)} width={300} height={300} alt="" priority />
      </div>
      <div className="product-details">
        <h2 id={id}>{name}<span>.</span></h2>
        <p>{ingredients.join(' · ')}</p>
        <div className="product-actions">
          <div className="quantity">
            <button type="button" disabled={!qty} aria-label={'Decrease ' + name}
              onClick={() => adjust(id, -1)}>−</button>
            <input type="text" inputMode="numeric" pattern="[0-9]*" aria-label={name + ' quantity'}
              value={qty || ''} placeholder="0" onFocus={e => e.target.select()}
              onChange={e => {
                if (/^\d*$/.test(e.target.value)) setQuantity(id, Number(e.target.value));
              }} />
            <button type="button" aria-label={'Increase ' + name} onClick={() => adjust(id, 1)}>+</button>
          </div>
          {bulk && <button type="button" className="btn ghost" aria-label={'Add 10 ' + name}
            onClick={() => adjust(id, 10)}>+10</button>}
        </div>
      </div>
    </article>
  );
}

export default function Catalog({ bulk }) {
  const { items, count } = useOrder();
  return (
    <div className="catalog wrap">
      <div className="catalog-head">
        <div>
          <p className="kicker">Baked in Shimla</p>
          <h1 className="title">Our <em>cookies.</em></h1>
        </div>
        <nav className="order-modes" aria-label="Order type">
          <Link href="/products" scroll={false} aria-current={!bulk ? 'page' : undefined}>Single order</Link>
          <Link href="/products?mode=bulk" scroll={false} aria-current={bulk ? 'page' : undefined}>Bulk order</Link>
        </nav>
      </div>
      <div className="product-grid">
        {COOKIES.map(cookie => <Product key={cookie.id} cookie={cookie} bulk={bulk} />)}
      </div>
      <section className="catalog-summary enquiry" aria-labelledby="summary-title" id="summary">
        <OrderForm bulk={bulk}>
          <div className="catalog-tally" aria-live="polite" aria-atomic="true">
            <h2 id="summary-title">{bulk ? 'Bulk enquiry' : 'Your order'}{count > 0 && <span> · {count} {count === 1 ? 'cookie' : 'cookies'}</span>}</h2>
            <p>{count ? items.map(item => item.name + ' × ' + item.qty).join('   ·   ') :
              bulk ? 'Type a quantity or use +10 to add cookies in batches.' : 'Use + to add a cookie or type a quantity above.'}</p>
          </div>
        </OrderForm>
      </section>
    </div>
  );
}

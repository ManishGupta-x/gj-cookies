'use client';

import { NAV, ORDER, SHOP } from '@/lib/texts';
import Image from 'next/image';
import Link from 'next/link';
import Quantity from '@/components/Quantity';
import { BULK_STEP } from '@/lib/site';
import RangeArt from '@/components/RangeArt';
import { useOrder } from '@/components/OrderProvider';
import OrderForm from '@/components/OrderForm';
import { COOKIES } from '@/lib/cookies';
import { cookieImage } from '@/lib/images';

function Product({ cookie, bulk }) {
  const { quantities, adjust, setQuantity } = useOrder();
  const { id, name, bg, ink, ingredients } = cookie;
  const qty = quantities?.[id] || 0;

  return (
    <article className="product" aria-labelledby={id}>
      <div className="product-photo" style={{ backgroundColor: bg, '--rink': ink }}>
        <RangeArt coconut={cookie.coconutArt} />
        <Image src={cookieImage(id, 'card')} width={300} height={300} alt="" />
      </div>
      <div className="product-details">
        <h2 id={id}>{name}<span>.</span></h2>
        <p>{ingredients.join(' · ')}</p>
        <div className="product-actions">
          <Quantity name={name} qty={qty} onChange={value => setQuantity(id, value)} editable />
          {bulk && <button type="button" className="btn ghost" aria-label={SHOP.add + ' ' + BULK_STEP + ' ' + name}
            onClick={() => adjust(id, BULK_STEP)}>+{BULK_STEP}</button>}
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
          <p className="kicker">{SHOP.origin}</p>
          <h1 className="title">{SHOP.title[0]} <em>{SHOP.title[1]}</em></h1>
        </div>
        <nav className="order-modes" aria-label={ORDER.type}>
          <Link href="/products" scroll={false} aria-current={!bulk ? 'page' : undefined}>{SHOP.single}</Link>
          <Link href="/products?mode=bulk" scroll={false} aria-current={bulk ? 'page' : undefined}>{SHOP.bulk}</Link>
        </nav>
      </div>
      <div className="product-grid">
        {COOKIES.map(cookie => <Product key={cookie.id} cookie={cookie} bulk={bulk} />)}
      </div>
      <section className="catalog-summary enquiry" aria-labelledby="summary-title" id="summary">
        <OrderForm bulk={bulk}>
          <div className="catalog-tally" aria-live="polite" aria-atomic="true">
            <h2 id="summary-title">{bulk ? SHOP.quote : NAV.order}{count > 0 && <span> · {count} {count === 1 ? SHOP.cookie : SHOP.cookies}</span>}</h2>
            <p>{count ? items.map(item => item.name + ' × ' + item.qty).join('   ·   ') :
              bulk ? SHOP.bulkHint : SHOP.singleHint}</p>
          </div>
        </OrderForm>
      </section>
    </div>
  );
}

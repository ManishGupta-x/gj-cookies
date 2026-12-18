'use client';

import LinkTabs from '@/components/LinkTabs';
import IngredientIcon from '@/components/IngredientIcon';
import { HOME, NAV, ORDER, SHOP } from '@/lib/texts';
import Image from 'next/image';
import Link from 'next/link';
import Quantity from '@/components/Quantity';
import { BULK_STEP, productsPath } from '@/lib/site';
import RangeArt from '@/components/RangeArt';
import { useOrder } from '@/components/OrderProvider';
import OrderForm from '@/components/OrderForm';
import { COOKIES } from '@/lib/cookies';
import { cookieImage } from '@/lib/images';

const packShapes = {
  sachet: 'M6 4h20l-1 6v12l1 6H6l1-6V10ZM7 8h18M7 24h18',
  carton: 'M4 9l16-5 8 5v15l-16 5-8-5ZM4 9l8 5 16-5M12 14v15M12 6.5l8 5v5',
  tin: 'M4 10a12 5 0 1 0 24 0 12 5 0 1 0-24 0Zm0 0v12a12 5 0 0 0 24 0V10M4 14a12 5 0 0 0 24 0',
  bulk: 'M12 10 8 4l6 1 3-2 3 2 4-1-4 6M11 10h10M11 12C2 19 2 29 10 29h12c8 0 8-10-1-17Z',
};

function PackGuide() {
  return (
    <details className="pack-guide">
      <summary>{SHOP.guide}</summary>
      <ul>
        {SHOP.packs.map(([shape, pack, contents, price]) => (
          <li key={pack}>
            <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" fill="none"
              stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
              <path d={packShapes[shape]} />
              {(shape === 'sachet' || shape === 'bulk') && <circle cx="16" cy={shape === 'bulk' ? 21 : 16} r="3.8" />}
            </svg>
            <strong>{pack}</strong>
            <span>{contents}</span>
            <b><small>{SHOP.mrp}</small> {price}</b>
          </li>
        ))}
      </ul>
      <p>{SHOP.countHint}</p>
    </details>
  );
}

function Product({ cookie, bulk, detail }) {
  const { quantities, adjust, setQuantity } = useOrder();
  const { id, name, bg, ink, ingredients } = cookie;
  const qty = quantities?.[id] || 0;

  return (
    <article className="product" aria-labelledby={id}>
      <div className="product-photo" style={{ backgroundColor: bg, '--rink': ink }}>
        <RangeArt coconut={cookie.coconutArt} />
        <Image src={cookieImage(id, detail ? 'hero' : 'card')} width={detail ? 640 : 300} height={detail ? 640 : 300} alt="" />
      </div>
      <div className="product-details">
        <h2 id={id}>
          {detail ? name : <Link href={productsPath(id, bulk)}>{name}</Link>}<span>.</span>
        </h2>
        {detail ? (
          <>
            <p className="product-story">{cookie.description}</p>
            <ul className="ingredients" aria-label={HOME.ingredients}>
              {ingredients.map(item => <li key={item}><IngredientIcon name={item} />{item}</li>)}
            </ul>
            <p className="product-pairing">{HOME.pairing} <strong>{cookie.pairing}</strong>.</p>
          </>
        ) : <p>{ingredients.join(' · ')}</p>}
        <div className="product-actions">
          <Quantity name={name} qty={qty} onChange={value => setQuantity(id, value)} editable />
          {bulk && <button type="button" className="btn ghost" aria-label={SHOP.add + ' ' + BULK_STEP + ' ' + name}
            onClick={() => adjust(id, BULK_STEP)}>+{BULK_STEP}</button>}
        </div>
      </div>
    </article>
  );
}

export default function Catalog({ bulk, selected }) {
  const current = productsPath(selected?.id, bulk);
  const flavours = [{ href: productsPath(null, bulk), name: SHOP.all },
    ...COOKIES.map(({ id, name }) => ({ href: productsPath(id, bulk), name }))];
  const { items, count } = useOrder();
  return (
    <div className="catalog wrap">
      <div className="catalog-head">
        <div>
          <p className="kicker">{SHOP.origin}</p>
          <h1 className="title">{SHOP.title[0]} <em>{SHOP.title[1]}</em></h1>
        </div>
        <LinkTabs label={ORDER.type} className="order-modes" current={current} options={[
          { name: SHOP.single, href: productsPath(selected?.id) },
          { name: SHOP.bulk, href: productsPath(selected?.id, true) },
        ]} />
      </div>
      <LinkTabs label={HOME.select} className="flavour-tabs" current={current} options={flavours} />
      <div className={selected ? 'product-detail' : 'product-grid'}>
        {selected ? <Product cookie={selected} bulk={bulk} detail /> :
          COOKIES.map(cookie => <Product key={cookie.id} cookie={cookie} bulk={bulk} />)}
      </div>
      <PackGuide />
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

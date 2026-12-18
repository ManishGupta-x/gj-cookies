'use client';

import { NAV, ORDER, SHOP, SITE_NAME } from '@/lib/texts';
import Image from 'next/image';
import Link from 'next/link';
import OrderForm from './OrderForm';
import { useOrder } from './OrderProvider';
import { chaiSketch, grainSketch, roadSketch } from '@/lib/images';
import Quantity from './Quantity';
import { COOKIES } from '@/lib/cookies';

export default function Enquiry({ business }) {
  const { items, setQuantity } = useOrder();
  const [title, accent] = business ? ORDER.businessTitle : ORDER.title;

  return (
    <section className="sec checkout" aria-labelledby="checkout-title">
      <span className="section-anchor" id="order" />
      <span className="section-anchor" id="business" />
      <div className="checkout-landscape" aria-hidden="true">
        <Image className="harvest" src={grainSketch} alt="" />
        <Image className="road" src={roadSketch} alt="" />
      </div>
      <div className="wrap split">
        <div className="checkout-copy">
          <div className="front">
            <p className="kicker">{SITE_NAME}</p>
            <h2 className="title" id="checkout-title">
              {title} <em>{accent}</em>
            </h2>
          </div>
          <div className="tea-set" aria-hidden="true">
            <Image className="section-art" src={chaiSketch} alt="" />
            <div className="slot plate" data-slot="plate" data-flavour={COOKIES.at(-1).id} data-rx="28" />
          </div>
        </div>
        <div className="front enquiry" id="start">
          <div className="order-modes" role="group" aria-label={ORDER.type}>
            <a href="#order" aria-current={!business ? 'true' : undefined}>{ORDER.home}</a>
            <a href="#business" aria-current={business ? 'true' : undefined}>{NAV.business}</a>
          </div>
          <OrderForm business={business} empty={<Link className="btn primary" href="/products">{ORDER.choose}</Link>}>
            <div className="basket">
              <div className="basket-top">
                <h3>{business ? ORDER.business : NAV.order}</h3>
                {(business || items.length > 0) && <Link href={business ? '/products?mode=bulk' : '/products'}>{ORDER.more}</Link>}
              </div>
              {business && <p>{ORDER.businessHint}</p>}
              {!business && !items.length && <p>{ORDER.empty}</p>}
              {items.map(item => (
                <div className="basket-item" key={item.id}>
                  <span>{item.name}</span>
                  <Quantity name={item.name} qty={item.qty} onChange={qty => setQuantity(item.id, qty)} />
                  <button type="button" className="remove-item" aria-label={SHOP.remove + ' ' + item.name}
                    onClick={() => setQuantity(item.id, 0)}>×</button>
                </div>
              ))}
            </div>
          </OrderForm>
        </div>
      </div>
    </section>
  );
}

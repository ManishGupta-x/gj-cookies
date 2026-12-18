'use client';

import Image from 'next/image';
import Link from 'next/link';
import OrderForm from './OrderForm';
import { useOrder } from './OrderProvider';
import { chaiSketch } from '@/lib/images';
import Slot from './Slot';

export default function Enquiry({ business }) {
  const { items, adjust } = useOrder();

  return (
    <section className="sec checkout" aria-labelledby="checkout-title">
      <span className="section-anchor" id="order" />
      <span className="section-anchor" id="business" />
      <div className="wrap split">
        <Image className="section-art" src={chaiSketch} alt="" />
        <div className="front checkout-copy">
          <p className="kicker">GuptaJees Cookies</p>
          <h2 className="title" id="checkout-title">
            {business ? <>Business <em>enquiries.</em></> : <>Your <em>order.</em></>}
          </h2>
        </div>
        <div className="front enquiry" id="start">
          <div className="order-modes" role="group" aria-label="Order type">
            <a href="#order" aria-current={!business ? 'true' : undefined}>For home</a>
            <a href="#business" aria-current={business ? 'true' : undefined}>For business</a>
          </div>
          <OrderForm business={business} empty={<Link className="btn primary" href="/products">Choose cookies</Link>}>
            <div className="basket">
              <div className="basket-top">
                <h3>{business ? 'Business enquiry' : 'Your order'}</h3>
                {(business || items.length > 0) && <Link href={business ? '/products?mode=bulk' : '/products'}>+ Add cookies</Link>}
              </div>
              {!business && !items.length && <p>Choose a flavour to start your order.</p>}
              {items.map(item => (
                <div className="basket-item" key={item.id}>
                  <span>{item.name}</span>
                  <div className="quantity">
                    <button type="button" aria-label={`Decrease ${item.name}`} disabled={item.qty === 1}
                      onClick={() => adjust(item.id, -1)}>−</button>
                    <b aria-live="polite">{item.qty}</b>
                    <button type="button" aria-label={`Increase ${item.name}`}
                      onClick={() => adjust(item.id, 1)}>+</button>
                  </div>
                  <button type="button" className="remove-item" aria-label={`Remove ${item.name}`}
                    onClick={() => adjust(item.id, -item.qty)}>×</button>
                </div>
              ))}
            </div>
          </OrderForm>
        </div>
      </div>
      <Slot name="order" flavour="ragi" hide />
    </section>
  );
}

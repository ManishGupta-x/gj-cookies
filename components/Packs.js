'use client';

import { useEffect, useState } from 'react';
import { useOrder } from './OrderProvider';
import Range from './Range';
import Enquiry from './Enquiry';

export default function Packs() {
  const { adjust } = useOrder();
  const [business, setBusiness] = useState(false);

  useEffect(() => {
    function selectMode() {
      const hash = window.location.hash;
      if (hash === '#business' || hash === '#start') setBusiness(true);
      if (hash === '#order') setBusiness(false);
    }
    selectMode();
    window.addEventListener('hashchange', selectMode);
    return () => window.removeEventListener('hashchange', selectMode);
  }, []);

  function add({ id }, qty) {
    adjust(id, qty);
    requestAnimationFrame(() => {
      const target = business ? 'business' : 'order';
      if (window.location.hash === '#' + target) document.getElementById(target).scrollIntoView();
      else window.location.hash = target;
    });
  }

  return (
    <>
      <Range add={add} />
      <Enquiry business={business} />
    </>
  );
}

'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { COOKIES } from '@/lib/cookies';

const OrderContext = createContext(null);
const basketKey = 'guptajees:quantities';

export function OrderProvider({ children }) {
  const [quantities, setQuantities] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(basketKey));
      const restored = {};
      for (const { id } of COOKIES) {
        if (Number.isSafeInteger(saved?.[id]) && saved[id] > 0) restored[id] = saved[id];
      }
      setQuantities(restored);
    } catch {
      setQuantities({});
    }
  }, []);

  useEffect(() => {
    if (quantities === null) return;
    try {
      sessionStorage.setItem(basketKey, JSON.stringify(quantities));
    } catch {
      // Browsers with storage disabled still share the in-memory basket.
    }
  }, [quantities]);

  function setQuantity(id, value) {
    setQuantities(current => {
      const qty = typeof value === 'function' ? value(current?.[id] || 0) : value;
      if (!Number.isSafeInteger(qty) || qty < 0) return current;
      return { ...current, [id]: qty };
    });
  }

  function adjust(id, delta) {
    setQuantity(id, qty => qty + delta);
  }

  const items = COOKIES.filter(c => quantities?.[c.id]).map(({ id, name }) => ({
    id, name, qty: quantities[id],
  }));
  const count = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <OrderContext.Provider value={{ quantities, items, count, adjust, setQuantity, message, setMessage }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  return useContext(OrderContext);
}

'use client';

import { useEffect, useState } from 'react';
import { WHATSAPP_NUMBER } from '@/lib/content';
import { useOrder } from './OrderProvider';

export default function OrderForm({ business, bulk = false, children, empty }) {
  const { items, message, setMessage } = useOrder();
  const [status, setStatus] = useState(null);
  const intro = bulk ? "I'd like a quote for a bulk order."
    : business ? 'I have a business enquiry.' : "I'd like to order the following cookies.";
  const draft = [
    'Hello GuptaJees, ' + intro,
    ...items.map(item => `${item.name} × ${item.qty}`),
    (business || bulk) && message.trim(),
  ].filter(Boolean).join('\n');
  useEffect(() => { setStatus(null); }, [draft]);
  const canSubmit = business || items.length > 0;

  async function prepare(event) {
    event.preventDefault();
    if (!canSubmit || (!items.length && !message.trim())) return;
    if (WHATSAPP_NUMBER) {
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(draft)}`, '_blank', 'noopener');
      return;
    }
    try {
      await navigator.clipboard.writeText(draft);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }

  return (
    <form onSubmit={prepare}>
      {children}
      {(business || bulk) && <label className="field">
        {bulk ? 'Bulk order notes (optional)' : 'Your message'}
        <textarea rows={bulk ? 2 : 3} required={business && !items.length} value={message}
          placeholder={bulk ? 'Business name, occasion or special requests' : undefined}
          onChange={e => setMessage(e.target.value)} />
      </label>}
      {canSubmit ? (
        <button className="btn primary" type="submit" disabled={!items.length && !message.trim()}>
          {WHATSAPP_NUMBER ? 'Continue on WhatsApp' : bulk ? 'Copy bulk enquiry' : business ? 'Copy enquiry' : 'Copy order'}
        </button>
      ) : empty}
      {!WHATSAPP_NUMBER && canSubmit && (
        <p className="fine" role="status">
          {status === 'copied' ? 'Copied to clipboard. Nothing has been sent.'
            : status === 'manual' ? 'Select and copy the draft below.'
            : 'Draft only. Online ordering is not connected yet.'}
        </p>
      )}
      {status === 'manual' && <textarea aria-label="Your draft" readOnly rows={5} value={draft} onFocus={e => e.target.select()} />}
    </form>
  );
}

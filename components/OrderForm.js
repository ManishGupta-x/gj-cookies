'use client';

import { ORDER } from '@/lib/texts';
import { useEffect, useState } from 'react';
import { WHATSAPP_NUMBER } from '@/lib/site';
import { useOrder } from './OrderProvider';

export default function OrderForm({ business, bulk = false, children, empty }) {
  const { items, message, setMessage } = useOrder();
  const [status, setStatus] = useState(null);
  const intro = bulk ? ORDER.bulkIntro : business ? ORDER.businessIntro : ORDER.singleIntro;
  const draft = [
    ORDER.greeting + intro,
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
        {bulk ? ORDER.notes : ORDER.message}
        <textarea rows={bulk ? 2 : 3} required={business && !items.length} value={message}
          placeholder={bulk ? ORDER.placeholder : undefined}
          onChange={e => setMessage(e.target.value)} />
      </label>}
      {canSubmit ? (
        <button className="btn primary" type="submit" disabled={!items.length && !message.trim()}>
          {WHATSAPP_NUMBER ? ORDER.whatsapp : bulk ? ORDER.bulkCopy : business ? ORDER.businessCopy : ORDER.singleCopy}
        </button>
      ) : empty}
      {!WHATSAPP_NUMBER && canSubmit && (
        <p className="fine" role="status">
          {ORDER[status] || ORDER.pending}
        </p>
      )}
      {status === 'manual' && <textarea aria-label={ORDER.draft} readOnly rows={5} value={draft} onFocus={e => e.target.select()} />}
    </form>
  );
}

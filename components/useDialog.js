'use client';
import { useEffect } from 'react';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

// Modal behaviour for the cart drawer + mobile menu: focus moves in, Tab stays inside,
// Esc closes, the page behind doesn't scroll, and focus returns to what opened it.
export default function useDialog(open, ref, onClose) {
  useEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    const opener = document.activeElement;
    const focusables = () => [...el.querySelectorAll(FOCUSABLE)];
    (focusables()[0] || el).focus({ preventScroll: true });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      if (opener instanceof HTMLElement && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, [open, ref, onClose]);
}

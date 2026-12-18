'use client';

import { useEffect, useRef } from 'react';

const rise = (t) => t < .5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3;

export default function BakeLoader({ onReveal, onFinish }) {
  const panel = useRef(null);
  const count = useRef(null);
  const level = useRef(null);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) {
      onReveal();
      onFinish();
      return;
    }

    const el = panel.current;
    const canvas = document.querySelector('canvas.gl');
    const start = performance.now();
    let frame, finishing, from, revealed = false;
    el.dataset.active = '';

    function tick(now) {
      const elapsed = Math.max(0, now - start);
      let progress = .82 * rise(Math.min(1, elapsed / 1600));
      // A warm cache still gets the opening beat. Slow or failed 3D never blocks entry.
      if (finishing == null && elapsed >= 1200 && (canvas?.dataset.ready || elapsed >= 4000)) {
        finishing = now;
        from = progress;
      }
      if (finishing != null) {
        const t = now - finishing;
        progress = 1 - (1 - from) * Math.max(0, 1 - t / 500) ** 3;
        if (t >= 600) el.classList.add('fading');
        if (t >= 1000) el.classList.add('lifting');
        if (t >= 1450 && !revealed) {
          revealed = true;
          el.dataset.reveal = '';
          onReveal();
        }
        if (t >= 2150) return onFinish();
      }
      const value = String(Math.round(progress * 100)).padStart(3, '0');
      if (count.current.textContent !== value) count.current.textContent = value;
      level.current.setAttribute('transform', `translate(0 ${226 - 232 * progress})`);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    const skip = () => { cancelAnimationFrame(frame); onReveal(); onFinish(); };
    motion.addEventListener('change', skip);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', skip);
    };
  }, [onReveal, onFinish]);

  return (
    <div ref={panel} className="bake-loader" role="status" aria-label="Loading GuptaJees cookies">
      <svg viewBox="0 0 832 220" aria-hidden="true">
        <defs>
          <g id="bake-name" textAnchor="middle">
            <text x="416" y="132" className="bake-brand">GuptaJees</text>
            <text x="416" y="210" className="bake-product">Cookies</text>
          </g>
          <linearGradient id="bake-gold">
            <stop stopColor="var(--honey)" />
            <stop offset=".5" stopColor="var(--saffron)" />
            <stop offset="1" stopColor="var(--ember)" />
          </linearGradient>
          <mask id="bake-fill" maskUnits="userSpaceOnUse" x="0" y="0" width="832" height="220">
            <g ref={level} transform="translate(0 226)">
              <path fill="white" d="M0 0 q52 -18 104 0 t104 0 t104 0 t104 0 t104 0 t104 0 t104 0 t104 0 t104 0 t104 0 v250 H0Z" />
            </g>
          </mask>
        </defs>
        <use href="#bake-name" fill="currentColor" fillOpacity=".07" stroke="currentColor" strokeOpacity=".45" strokeWidth="1.5" />
        <use href="#bake-name" fill="url(#bake-gold)" mask="url(#bake-fill)" />
      </svg>
      <span className="bake-label">Loading…</span>
      <span className="bake-count" aria-hidden="true"><span ref={count}>000</span><small>%</small></span>
    </div>
  );
}

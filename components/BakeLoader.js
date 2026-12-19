'use client';

import { STEP_MS } from '@/lib/motion';
import { BRAND, HOME, PRODUCT, STAGES } from '@/lib/texts';
import { useLayoutEffect, useRef, useState } from 'react';

const bakingTime = STEP_MS * Math.max(1, STAGES.length - 1);
const rise = (t) => t < .5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3;

function bakingSteps() {
  // Keep the stages in order, but avoid repeating any line on the next reload.
  const key = 'guptajees:bake-steps';
  let previous;
  try { previous = JSON.parse(sessionStorage.getItem(key)); } catch { /* Storage is optional. */ }
  const lines = STAGES.map((options, i) => {
    if (options.length === 1) return options[0];
    const choices = options.filter(line => line !== previous?.[i]);
    return choices[Math.floor(Math.random() * choices.length)];
  });
  try { sessionStorage.setItem(key, JSON.stringify(lines)); } catch { /* Private browsing. */ }
  return lines;
}

export default function BakeLoader({ onReveal, onFinish }) {
  const [caption, setCaption] = useState('');
  const panel = useRef(null);
  const level = useRef(null);

  useLayoutEffect(() => {
    // The navigation curtain already covers the return trip to the homepage.
    if (document.querySelector('.page-wipe[data-from]')) {
      onReveal();
      onFinish();
      return;
    }
    const el = panel.current;
    const canvas = document.querySelector('canvas.gl');
    let start;
    let frame, finishing, from, revealed = false;
    let steps, currentStep = -1;
    el.dataset.active = '';

    function tick(now) {
      if (start == null) {
        start = now;
        steps = bakingSteps();
      }
      const elapsed = now - start;
      const step = Math.min(Math.floor(elapsed / STEP_MS), steps.length - 1);
      if (currentStep !== step) {
        currentStep = step;
        setCaption(steps[step]);
      }
      let progress = .82 * rise(Math.min(1, elapsed / bakingTime));
      // A warm cache still gets the opening beat. Slow or failed 3D never blocks entry.
      if (finishing == null && elapsed >= bakingTime && (canvas?.dataset.ready || elapsed >= 4000)) {
        finishing = now;
        from = progress;
      }
      if (finishing != null) {
        const t = now - finishing;
        progress = 1 - (1 - from) * Math.max(0, 1 - t / 500) ** 3;
        if (t >= STEP_MS) el.classList.add('fading');
        if (t >= STEP_MS + 60) el.classList.add('lifting');
        if (t >= STEP_MS + 400 && !revealed) {
          revealed = true;
          el.dataset.reveal = '';
          onReveal();
        }
        if (t >= STEP_MS + 960) return onFinish();
      }
      level.current.setAttribute('transform', `translate(0 ${226 - 232 * progress})`);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onReveal, onFinish]);

  return (
    <div ref={panel} className="bake-loader" role="status" aria-label={HOME.loading}>
      <div className="bake-title" aria-hidden="true">
        <svg viewBox="0 0 832 220">
          <defs>
            <g id="bake-name" textAnchor="middle">
              <text x="416" y="132" className="bake-brand">{BRAND}</text>
              <text x="416" y="210" className="bake-product">{PRODUCT}</text>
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
        <p className="bake-caption"><span key={caption}>{caption}</span></p>
      </div>
    </div>
  );
}

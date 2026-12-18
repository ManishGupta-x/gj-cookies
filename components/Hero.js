'use client';
// One name at a time. The outgoing roll ends when the cookie reaches its edge.
import BakeLoader from './BakeLoader';
import { useCallback, useEffect, useRef, useState } from 'react';
import { COOKIES } from '@/lib/content';
import Slot from './Slot';

const EVERY = 5000;

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showArrow, setShowArrow] = useState(true);
  const reveal = useCallback(() => setRevealed(true), []);
  const finish = useCallback(() => setLoading(false), []);

  useEffect(() => {
    const hideArrow = () => {
      if (window.scrollY <= 0) return;
      setShowArrow(false);
      window.removeEventListener('scroll', hideArrow);
    };
    window.addEventListener('scroll', hideArrow, { passive: true });
    hideArrow();
    return () => window.removeEventListener('scroll', hideArrow);
  }, []);

  useEffect(() => {
    if (!revealed) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const cancelTurn = () => setLeaving(false);
    motion.addEventListener('change', cancelTurn);
    const timer = setInterval(() => {
      if (motion.matches || document.hidden || ref.current.getBoundingClientRect().top < -innerHeight * .2) return;
      if (document.documentElement.classList.contains('gl-on') && !document.querySelector('.gl[data-flavours-ready]')) return;
      setLeaving(true);
    }, EVERY);
    return () => {
      clearInterval(timer);
      motion.removeEventListener('change', cancelTurn);
    };
  }, [revealed]);

  function finishTurn(event) {
    if (event.animationName !== 'flavourOut') return;
    setIndex((i) => (i + 1) % COOKIES.length);
    setLeaving(false);
  }

  const c = COOKIES[index];
  return (
    <>
      {loading && <BakeLoader onReveal={reveal} onFinish={finish} />}
      <section ref={ref} className="sec hero dark" aria-labelledby="hero-title">
        <p key={c.id} className={`hero-word back${leaving ? ' leaving' : ''}`} data-w={c.id}
          aria-hidden="true" onAnimationEnd={finishTurn}>
          {[...c.name.toUpperCase()].map((ch, k) => (
            <span key={k} style={{ '--order': k / (c.name.length - 1) }}>{ch}</span>
          ))}
        </p>
        <Slot name="hero" flavour={c.id} rx={66} spin={18} float className={leaving ? 'slot-hero turning' : 'slot-hero'} />
        <h1 className="hero-tag front" id="hero-title">
          Baked in <em>Shimla.</em><br />
          Delivered <em>fresh.</em>
        </h1>
        {showArrow && (
          <a className="hero-scroll front btn primary" href="#story" aria-label="Our Shimla story">
            <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 3v14m-6-6 6 6 6-6" />
            </svg>
          </a>
        )}
        <p className="hero-side front">Jowar · Ragi · Coconut</p>
      </section>
    </>
  );
}

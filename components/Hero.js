'use client';

import { HERO_INTERVAL, HERO_TURN_MS } from '@/lib/motion';
import { HOME } from '@/lib/texts';
// One name at a time. The outgoing roll ends when the cookie reaches its edge.
import BakeLoader from './BakeLoader';
import { useCallback, useEffect, useRef, useState } from 'react';
import { COOKIES, COOKIE_NAMES } from '@/lib/cookies';
import Slot from './Slot';
import HeroArt from './HeroArt';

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
    if (!revealed || COOKIES.length < 2) return;
    const timer = setInterval(() => {
      if (document.hidden || ref.current.getBoundingClientRect().top < -innerHeight * .2) return;
      if (document.documentElement.classList.contains('gl-on') && !document.querySelector('.gl[data-flavours-ready]')) return;
      setLeaving(true);
    }, HERO_INTERVAL);
    return () => clearInterval(timer);
  }, [revealed]);

  function finishTurn(event) {
    if (event.animationName !== 'flavourOut') return;
    setIndex((i) => (i + 1) % COOKIES.length);
    setLeaving(false);
  }

  const c = COOKIES[index];
  // Start the background swing with the outgoing face. The name changes at the flip's midpoint.
  const scene = leaving ? COOKIES[(index + 1) % COOKIES.length].scene : c.scene;
  return (
    <>
      {loading && <BakeLoader onReveal={reveal} onFinish={finish} />}
      <section ref={ref} className="sec hero dark" data-scene={scene} aria-labelledby="hero-title">
        <HeroArt />
        <p key={c.id} data-art={c.scene} className={`hero-word back${leaving ? ' leaving' : ''}`} data-w={c.id} data-length={c.name.length} style={{ '--turn': HERO_TURN_MS + 'ms' }}
          aria-hidden="true" onAnimationEnd={finishTurn}>
          {[...c.name.toUpperCase()].map((ch, k) => (
            <span key={k} style={{ '--order': k / (Math.max(1, c.name.length - 1)) }}>{ch}</span>
          ))}
        </p>
        <Slot name="hero" flavour={c.id} rx={66} spin={18} float className={leaving ? 'slot-hero turning' : 'slot-hero'} />
        <h1 className="hero-tag front" id="hero-title">
          {HOME.baked[0]} <em>{HOME.baked[1]}</em><br />
          {HOME.delivered[0]} <em>{HOME.delivered[1]}</em>
        </h1>
        {showArrow && (
          <a className="hero-scroll front btn primary" href="#story" aria-label={HOME.story}>
            <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 3v14m-6-6 6 6 6-6" />
            </svg>
          </a>
        )}
        <p className="hero-side front">{COOKIE_NAMES.join(' · ')}</p>
      </section>
    </>
  );
}

'use client';
// Scroll + pointer flourishes from the design's fx.js, as effects with full cleanup
// (App Router navigation never reloads the page, so nothing may leak between routes).
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const CRUMB_COLORS = ['#CD8430', '#E2A044', '#45220E', '#C75B39'];
const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function FX() {
  const pathname = usePathname();
  const bar = useRef(null);
  const rider = useRef(null);

  // Baking-progress bar + crumb bursts: once for the whole app.
  useEffect(() => {
    const reduced = prefersReduced();
    const paint = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 60 ? Math.min(window.scrollY / max, 1) : 0;
      bar.current.style.width = `${p * 100}%`;
      rider.current.style.left = `calc(${p * 100}% - 10px)`;
      rider.current.style.rotate = reduced ? '0deg' : `${p * 720}deg`;
    };
    paint();
    window.addEventListener('scroll', paint, { passive: true });
    const ro = new ResizeObserver(paint); // page height changes with every route / filter
    ro.observe(document.body);

    let onDown;
    if (!reduced && 'animate' in Element.prototype) {
      onDown = (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const n = 7;
        for (let i = 0; i < n; i++) {
          const c = document.createElement('span');
          const size = 4 + Math.random() * 5;
          c.className = 'crumb-fx';
          c.setAttribute('aria-hidden', 'true');
          Object.assign(c.style, {
            width: `${size}px`, height: `${size}px`,
            left: `${e.clientX - size / 2}px`, top: `${e.clientY - size / 2}px`,
            background: CRUMB_COLORS[i % CRUMB_COLORS.length],
          });
          document.body.appendChild(c);
          const ang = (i / n) * Math.PI * 2 + Math.random() * 0.8;
          const dist = 26 + Math.random() * 34;
          c.animate(
            [
              { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
              { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist + 18}px) scale(0.35) rotate(${Math.random() * 180 - 90}deg)`, opacity: 0 },
            ],
            { duration: 480 + Math.random() * 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          ).onfinish = () => c.remove();
        }
      };
      document.addEventListener('pointerdown', onDown);
    }
    return () => {
      window.removeEventListener('scroll', paint);
      ro.disconnect();
      if (onDown) document.removeEventListener('pointerdown', onDown);
    };
  }, []);

  // Scroll reveals + hero parallax + marquee skew: re-run for every route's DOM.
  useEffect(() => {
    const reduced = prefersReduced();
    const undo = [];

    const targets = [...document.querySelectorAll('[data-reveal]')];
    if (targets.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { threshold: 0.12 });
      targets.forEach((el, i) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return; // already on screen: never hide it
        el.classList.add('reveal');
        el.style.transitionDelay = `${(i % 4) * 70}ms`;
        io.observe(el);
      });
      undo.push(() => {
        io.disconnect();
        targets.forEach((el) => { el.classList.remove('reveal', 'in'); el.style.transitionDelay = ''; });
      });
    }

    const stage = document.querySelector('.hero4-stage');
    const copy = document.querySelector('.hero4-copy');
    const marquee = document.querySelector('.marquee4');
    if (!reduced && (stage || marquee)) {
      let lastY = window.scrollY, vel = 0, skew = 0, running = false, raf = 0;
      const tick = () => {
        const y = window.scrollY;
        vel = y - lastY; lastY = y;
        if (stage && y < window.innerHeight * 1.2) { // hero drifts down slower than the page scrolls away
          stage.style.translate = `0 ${y * 0.18}px`;
          if (copy) copy.style.translate = `0 ${y * 0.09}px`;
        }
        if (marquee) { // marquee leans into scroll velocity, then relaxes
          skew += (Math.max(-10, Math.min(10, vel * -0.55)) - skew) * 0.14;
          marquee.style.transform = `skewX(${skew.toFixed(2)}deg)`;
        }
        if (Math.abs(skew) > 0.05 || Math.abs(vel) > 0.1) raf = requestAnimationFrame(tick);
        else { running = false; if (marquee) marquee.style.transform = ''; }
      };
      const onScroll = () => { if (!running) { running = true; raf = requestAnimationFrame(tick); } };
      window.addEventListener('scroll', onScroll, { passive: true });
      undo.push(() => {
        window.removeEventListener('scroll', onScroll);
        cancelAnimationFrame(raf);
        if (stage) stage.style.translate = '';
        if (copy) copy.style.translate = '';
        if (marquee) marquee.style.transform = '';
      });
    }
    return () => undo.forEach((fn) => fn());
  }, [pathname]);

  return (
    <div className="bake-progress" aria-hidden="true">
      <div className="bar" ref={bar} />
      <div className="rider" ref={rider} />
    </div>
  );
}

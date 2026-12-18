'use client';
// Text rises in as it scrolls into view ([data-reveal]); [data-parallax] layers drift at their own speed.
// Reduce Motion: everything is simply there.
import { useEffect } from 'react';

import { usePathname } from 'next/navigation';
import { watchScrollFocus } from '@/lib/scrollFocus';

export default function Reveal() {
  const path = usePathname();

  useEffect(() => {
    const sections = [...document.querySelectorAll('main > .sec, body > .footer')];
    if (sections.length < 3) return;

    const { body } = document;
    const apply = (section) => {
      const style = getComputedStyle(section);
      body.style.setProperty('--page-bg', style.getPropertyValue('--sec-bg'));
      body.dataset.tone = style.getPropertyValue('--sec-tone').trim() || 'light';
    };
    // The sticky range changes its own palette without changing section.
    const palette = new MutationObserver(([entry]) => apply(entry.target));
    const stop = watchScrollFocus(sections, (section) => {
      palette.disconnect();
      apply(section);
      if (section.id === 'range') palette.observe(section, { attributes: true, attributeFilter: ['style'] });
    });
    return () => {
      stop();
      palette.disconnect();
      body.style.removeProperty('--page-bg');
      delete body.dataset.tone;
    };
  }, [path]);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.92) return; // already on screen: never hide it
      el.classList.add('reveal');
      io.observe(el);
    });

    const layers = [...document.querySelectorAll('[data-parallax]')];
    let raf = 0;
    const paint = () => {
      raf = 0;
      for (const el of layers) {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1 around the middle
        el.style.transform = `translate3d(0, ${(p * +el.dataset.parallax).toFixed(1)}px, 0)`;
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    addEventListener('scroll', on, { passive: true });

    return () => {
      io.disconnect(); removeEventListener('scroll', on); cancelAnimationFrame(raf);
    };
  }, [path]);
  return null;
}

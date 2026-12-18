'use client';
// Text rises in as it scrolls into view ([data-reveal]); [data-parallax] layers drift at their own speed.
import { useEffect } from 'react';

import { watchScrollFocus } from '@/lib/scrollFocus';

export default function Reveal() {
  useEffect(() => {
    const sections = [...document.querySelectorAll('main > .sec, body > .footer')];

    const { body } = document;
    // The footer can wrap. Reserve its actual height and the fixed header above the order area.
    const checkout = document.querySelector('.checkout');
    const frame = new ResizeObserver(entries => {
      for (const { target } of entries) {
        const key = target.matches('.nav') ? '--nav-height' : '--footer-height';
        checkout.style.setProperty(key, target.offsetHeight + 'px');
      }
    });
    frame.observe(document.querySelector('.nav'), { box: 'border-box' });
    frame.observe(document.querySelector('.footer'), { box: 'border-box' });

    const apply = (section) => {
      const style = getComputedStyle(section);
      body.style.setProperty('--page-bg', style.getPropertyValue('--sec-bg'));
      body.dataset.tone = style.getPropertyValue('--sec-tone').trim() || 'light';
    };
    // Both the hero and the sticky range can change palette while in view.
    const palette = new MutationObserver(([entry]) => apply(entry.target));
    const stop = watchScrollFocus(sections, (section) => {
      palette.disconnect();
      apply(section);
      if (section.id === 'range' || section.hasAttribute('data-scene')) {
        palette.observe(section, { attributeFilter: ['style', 'data-scene'] });
      }
    });
    return () => {
      stop();
      frame.disconnect();
      palette.disconnect();
      body.style.removeProperty('--page-bg');
      delete body.dataset.tone;
    };
  }, []);

  useEffect(() => {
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
  }, []);
  return null;
}

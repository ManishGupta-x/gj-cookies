'use client';

import { useEffect, useRef, useState } from 'react';
import { COOKIES } from '@/lib/content';
import { watchScrollFocus } from '@/lib/scrollFocus';
import IngredientIcon from './IngredientIcon';
import RangeArt from './RangeArt';
import Slot from './Slot';

function Purchase({ cookie, add }) {
  const [qty, setQty] = useState(1);
  return (
    <div className="purchase">
      <div className="quantity">
        <button type="button" aria-label={`Decrease ${cookie.name} quantity`} disabled={qty === 1} onClick={() => setQty(q => q - 1)}>−</button>
        <b aria-live="polite">{qty}</b>
        <button type="button" aria-label={`Increase ${cookie.name} quantity`} onClick={() => setQty(q => q + 1)}>+</button>
      </div>
      <button type="button" className="btn primary" onClick={() => { add(cookie, qty); setQty(1); }}>
        Add to order
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}

export default function Range({ add }) {
  const [pinned, setPinned] = useState(false);
  const [active, setActive] = useState(0);
  const section = useRef(null);

  useEffect(() => {
    const range = section.current;
    const stage = range.querySelector('.range-stage');
    const track = range.querySelector('.range-track');
    const slides = [...track.querySelectorAll('.range-slide')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let stop, lastIndex = -1;

    function select(index) {
      if (index === lastIndex) return;
      lastIndex = index;
      setActive(index);
    }

    function layout() {
      stop?.();
      // Keep normal page scrolling when the content needs more than one screen.
      range.toggleAttribute('data-horizontal', !motion.matches);
      const horizontal = !motion.matches && stage.offsetHeight <= innerHeight + 1;
      range.toggleAttribute('data-horizontal', horizontal);
      setPinned(horizontal);
      if (!horizontal) {
        stage.style.removeProperty('--travel');
        stop = watchScrollFocus(slides, item => select(+item.dataset.i));
        return;
      }

      // One continuous track for the artwork, type and 3D scene. Ease wheel
      // steps into motion, with a speed limit through the turn.
      let frame = 0, previousTime, position, target, speed = 0;
      function paint(x) {
        position = x;
        stage.style.setProperty('--travel', x);
        select(Math.round(x));
      }
      function animate(now) {
        const dt = Math.max(0, Math.min(.06, (now - previousTime) / 1000));
        previousTime = now;
        const distance = target - position;
        if (Math.abs(distance) < .0005) {
          frame = 0;
          speed = 0;
          paint(target);
          return;
        }
        const desired = Math.max(-1, Math.min(1, distance * 6));
        speed += (desired - speed) * (1 - Math.exp(-dt * 14));
        const next = position + speed * dt;
        paint(Math.max(0, Math.min(slides.length - 1, next)));
        frame = requestAnimationFrame(animate);
      }
      function move() {
        const { top, height } = range.getBoundingClientRect();
        const progress = -top / (height - stage.offsetHeight);
        const last = slides.length - 1;
        if (top > 1 || top + height < stage.offsetHeight - 1) {
          cancelAnimationFrame(frame);
          frame = 0;
          speed = 0;
          target = progress <= 0 ? 0 : last;
          if (position !== target) paint(target);
          return;
        }
        const raw = Math.max(0, Math.min(1, progress)) * last;
        const index = Math.floor(raw);
        const t = Math.max(0, Math.min(1, (raw - index - .13) / .74));
        const eased = t * t * (3 - 2 * t);
        // Complete each flip even if scrolling stops halfway.
        const nearest = Math.round(eased);
        target = index + nearest + (eased - nearest) * .06;
        if (position == null) paint(Math.round(target));
        if (!frame && position !== target) {
          previousTime = performance.now();
          frame = requestAnimationFrame(animate);
        }
      }
      move();
      window.addEventListener('scroll', move, { passive: true });
      stop = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('scroll', move);
      };
    }
    layout();
    window.addEventListener('resize', layout);
    motion.addEventListener('change', layout);
    return () => {
      stop();
      window.removeEventListener('resize', layout);
      motion.removeEventListener('change', layout);
    };
  }, []);

  function showFlavour(index) {
    const range = section.current;
    if (!range.hasAttribute('data-horizontal')) {
      range.querySelectorAll('.range-slide')[index].scrollIntoView();
      return;
    }
    const bounds = range.getBoundingClientRect();
    const distance = bounds.height - range.querySelector('.range-stage').offsetHeight;
    window.scrollTo({ top: window.scrollY + bounds.top + distance * index / (COOKIES.length - 1), behavior: 'instant' });
  }

  const c = COOKIES[active];
  return (
    <section ref={section} id="range" className={`sec range${c.dark ? ' dark' : ''}${c.id === 'jowar' ? ' on-dough' : ''}`} style={{ '--segments': COOKIES.length - 1, '--rbg': c.bg, '--rink': c.ink }} aria-labelledby="range-title">
      <span className="section-anchor" id="products" />
      <span className="section-anchor" id="packs" />
      <h2 className="sr-only" id="range-title">Our cookies</h2>
      <div className="range-stage">
        <div className="range-track">
          <div className="range-panorama" aria-hidden="true">
            {COOKIES.map(x => (
              <div className={`range-field field-${x.id}`} key={x.id}>
                <RangeArt coconut={x.id === 'coconut'} />
                <RangeArt />
              </div>
            ))}
          </div>
          {COOKIES.map((x, i) => (
            <article className={`range-slide${i === active ? ' on' : ''}`} key={x.id} inert={pinned && active !== i} data-i={i} style={{ '--panel': i }}>
              <div className="range-copy">
                <p className="kicker">Our cookies <span /> 0{i + 1} / 0{COOKIES.length}</p>
                <h3>{x.name}<em>.</em></h3>
                <p className="flavour-note">{x.note}</p>
                <h4 className="ingredient-label">Key ingredients</h4>
                <ul className="ingredients">
                  {x.ingredients.map(name => (
                    <li key={name}><IngredientIcon name={name} />{name}</li>
                  ))}
                </ul>
                <Purchase cookie={x} add={add} />
              </div>
              <div className="range-visual">
                <div className="range-cookie">
                  <p className="range-word back" aria-hidden="true">{x.name}</p>
                  <Slot name="range" flavour={x.id} rx={68} ry={-10} spin={16} className="slot-range" />
                </div>
                <p className="flavour-pairing front">
                  <svg width="26" height="26" viewBox="0 1 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 13h20v4a10 10 0 0 1-20 0zM24 14h2a4 4 0 0 1 0 8h-3M2 28h26M11 9c3-3-3-4 0-7M17 9c3-3-3-4 0-7" />
                  </svg>
                  <span>Try it with <strong>{x.pairing}</strong>.</span>
                </p>
                <div className="range-dots front" role="group" aria-label="Choose a flavour">
                  {COOKIES.map((flavour, j) => (
                    <button type="button" key={flavour.id} aria-pressed={j === i}
                      aria-label={j === i ? x.name : `Show flavour ${j + 1}`} onClick={() => showFlavour(j)} />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

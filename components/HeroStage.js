'use client';
// Hero art: cookie pile + floating box on the jaggery halo. The box tilts toward the pointer (not with reduced motion).
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import box from '@/assets/box.png';
import pile from '@/assets/cookie-pile.png';

export default function HeroStage() {
  const wrap = useRef(null);

  useEffect(() => {
    const el = wrap.current;
    const hero = el?.closest('.hero4');
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const frame = () => { // eases toward the target, then stops until the pointer moves again
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      el.style.transform = `rotateY(${cx * 12}deg) rotateX(${-cy * 8}deg)`;
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const move = (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      kick();
    };
    const leave = () => { tx = 0; ty = 0; kick(); };
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    return () => {
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="hero4-stage">
      <span className="burst b1">100% Whole Grain</span>
      <span className="burst b2">Zero Refined Sugar</span>
      <Image className="hero4-cookie" src={pile} alt="" aria-hidden="true" sizes="(max-width: 980px) 40vw, 430px" />
      <div className="hero4-box-wrap" ref={wrap}>
        <Image className="hero4-box" src={box} alt="GuptaJees Shimlawale premium health cookies box" priority sizes="340px" />
      </div>
    </div>
  );
}

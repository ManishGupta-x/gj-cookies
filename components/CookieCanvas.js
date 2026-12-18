'use client';

import { useEffect, useRef } from 'react';
import { MOBILE_WIDTH } from '@/lib/motion';
import { COOKIES } from '@/lib/cookies';
import { cookieImage } from '@/lib/images';

// Decode the first cookie alongside the renderer, using the same images for upload.
function loadCookie(id, compact) {
  return Promise.all([compact ? 'top-m' : 'top', 'bottom', 'height'].map(async part => {
    const image = new Image();
    image.src = cookieImage(id, part);
    await image.decode();
    return image;
  }));
}

export default function CookieCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const root = document.documentElement;
    canvas.style.removeProperty('--cookie-opacity');
    delete canvas.dataset.ready;
    delete canvas.dataset.flavoursReady;
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!context) {
      canvas.dataset.ready = 'fallback';
      return;
    }
    let disposed = false, scene;
    const stop = () => {
      disposed = true;
      scene?.destroy();
      root.classList.remove('gl-on');
    };
    const fallback = () => {
      stop();
      canvas.dataset.ready = 'fallback';
    };
    async function start() {
      const mobile = innerWidth <= MOBILE_WIDTH;
      const compact = mobile || Math.min(560, innerWidth * .36, innerHeight * .56) * devicePixelRatio <= 900;
      const [first, ...rest] = COOKIES;
      const [{ startScene }, images] = await Promise.all([import('./three/scene'), loadCookie(first.id, compact)]);
      if (disposed) return;
      scene = startScene(canvas, context, mobile, fallback, () => {
        root.classList.add('gl-on');
        canvas.dataset.ready = 'true';
      });
      scene.add(first, images);
      await Promise.all(rest.map(async cookie => {
        const textures = await loadCookie(cookie.id, compact);
        if (!disposed) scene.add(cookie, textures);
      }));
      if (!disposed) canvas.dataset.flavoursReady = 'true';
    }

    start().catch(() => { if (!disposed) fallback(); });
    canvas.addEventListener('webglcontextlost', fallback);
    return () => {
      canvas.removeEventListener('webglcontextlost', fallback);
      stop();
    };
  }, []);

  return <canvas ref={ref} className="gl" aria-hidden="true" />;
}

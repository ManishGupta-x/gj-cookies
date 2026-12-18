'use client';
// Starts the 3D cookie (components/three/scene.js) behind the page. three.js loads only here, after the page.
// Without WebGL, each slot animates its cookie photo instead (see .slot-img).
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { BASE_PATH } from '@/lib/site';

export default function CookieCanvas() {
  const canvas = useRef(null);
  const [status, setStatus] = useState('starting'); // shown in a badge during development only
  const engine = useRef(null);
  const path = usePathname();
  useEffect(() => { engine.current?.refresh(); }, [path]); // another page: its slots

  useEffect(() => {
    const root = document.documentElement;
    if (!document.createElement('canvas').getContext('webgl2')) {
      setStatus('off: this browser gives the page no WebGL2');
      return;
    }
    let alive = true;
    const f = document.querySelector('[data-slot]')?.dataset.flavour || 'jowar';
    const top = matchMedia('(max-width: 760px)').matches ? 'top-m' : 'top';
    [top, 'bottom', 'height'].forEach((p) => fetch(`${BASE_PATH}/img/3d/cookie-${f}-${p}.webp`).catch(() => {}));
    const onError = (err) => {
      if (!alive) return;
      console.error('3D cookie stopped:', err);
      root.classList.remove('gl-on');
      setStatus(`stopped: ${err?.message || err}`);
    };
    import('./three/scene')
      .then(({ startScene }) => alive && startScene(canvas.current, {
        base: BASE_PATH,
        onReady: () => {
          if (!alive) return;
          root.classList.add('gl-on');
          setStatus('running');
        },
        onError,
      }))
      .then((scene) => {
        if (!scene) return;
        if (alive) engine.current = scene;
        else scene.destroy();
      })
      .catch(onError);

    return () => {
      alive = false;
      engine.current?.destroy();
      engine.current = null;
      root.classList.remove('gl-on');
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} className="gl" data-ready={status === 'starting' ? undefined : 'true'} aria-hidden="true" />
      {process.env.NODE_ENV !== 'production' && <p className="gl-debug">3D: {status}</p>}
    </>
  );
}

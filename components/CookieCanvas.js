'use client';
// Starts the 3D cookie (components/three/scene.js) behind the page. three.js loads only here, after the page.
// No WebGL, or Reduce Motion on: nothing starts and each slot shows its still photo instead (see .slot-img).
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
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let alive = true, starting = false;

    const start = () => {
      if (engine.current || starting) return;
      if (reduce.matches) return setStatus('off: Reduce Motion is on in this device\'s settings (Windows: Animation effects)');
      if (!document.createElement('canvas').getContext('webgl2')) return setStatus('off: this browser gives the page no WebGL2');
      starting = true;
      const f = document.querySelector('[data-slot]')?.dataset.flavour || 'jowar';
      const top = matchMedia('(max-width: 760px)').matches ? 'top-m' : 'top';
      [top, 'bottom', 'height'].forEach((p) => fetch(`${BASE_PATH}/img/3d/cookie-${f}-${p}.webp`).catch(() => {})); // in parallel with the code
      import('./three/scene')
        .then(({ startScene }) => alive && !reduce.matches && startScene(canvas.current, {
          base: BASE_PATH,
          onReady: () => { if (!alive || reduce.matches) return; root.classList.add('gl-on'); setStatus('running'); },
          onError: (err) => { if (!alive) return; console.error('3D cookie stopped:', err); root.classList.remove('gl-on'); setStatus(`stopped: ${err?.message || err}`); },
        }))
        .then((e) => { starting = false; if (!e) return; if (alive && !reduce.matches) engine.current = e; else e.destroy(); })
        .catch((err) => { starting = false; console.error('3D cookie failed to start:', err); setStatus(`failed to start: ${err?.message || err}`); });
    };
    const stop = () => { engine.current?.destroy(); engine.current = null; root.classList.remove('gl-on'); setStatus('off: Reduce Motion is on'); };
    const onChange = () => (reduce.matches ? stop() : start());

    start();
    reduce.addEventListener('change', onChange);
    return () => { alive = false; reduce.removeEventListener('change', onChange); stop(); };
  }, []);

  return (
    <>
      <canvas ref={canvas} className="gl" data-ready={status === 'starting' ? undefined : 'true'} aria-hidden="true" />
      {process.env.NODE_ENV !== 'production' && <p className="gl-debug">3D: {status}</p>}
    </>
  );
}

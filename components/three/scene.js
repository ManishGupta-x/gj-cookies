// Slots in the page set the travelling cookie's pose. Only the visible flavour is drawn.
import * as THREE from 'three';
import { HERO_TURN_MS, PIXEL_RATIO } from '@/lib/motion';
import { makeCookie } from './cookie';

const pose = () => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), s: 1 });
const D2R = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * (3 - 2 * x);
const ease = (t) => smooth(clamp01((t - 0.12) / 0.76)); // rests a moment at each slot, then travels

export function startScene(canvas, context, mobile, onError, onReady) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? PIXEL_RATIO.mobile : PIXEL_RATIO.desktop));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 20);
  scene.add(new THREE.AmbientLight(0xffffff, 1.35));
  scene.add(new THREE.HemisphereLight('#ffe9c7', '#3a2416', 0.75));
  const key = new THREE.DirectionalLight('#ffe1b0', 2.6);
  key.position.set(-6, 9, 8);
  const back = new THREE.DirectionalLight('#f29111', 1.8); // saffron rim light, the brand's warm edge
  back.position.set(7, 4, -6);
  scene.add(key, back);

  const kits = Object.create(null);
  let cookie, shown;
  function setFlavour(id) {
    if (!kits[id] || id === shown) return;
    if (cookie) scene.remove(cookie);
    cookie = kits[id];
    scene.add(cookie);
    shown = id;
  }

  const slots = [...document.querySelectorAll('[data-slot]')];
  const range = document.querySelector('.range-stage');
  const start = slots.findIndex(el => el.dataset.slot === 'range');
  const story = slots[start - 1].closest('.story');
  const end = start + range.querySelectorAll('[data-slot]').length - 1;
  const plate = slots.at(-1);
  const checkout = plate.closest('.checkout');
  const curtain = document.querySelector('.bake-loader');
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = e => { pointer.x = e.clientX / W - .5; pointer.y = e.clientY / H - .5; };
  const A = pose(), B = pose(), T = pose(), cur = pose();
  const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
  const tmpV = new THREE.Vector3(), axisY = new THREE.Vector3(0, 1, 0), edgeNormal = new THREE.Vector3();

  let W, H, K, size, lastX, lastY, rects, pinned, ia, ib, t;
  let last = performance.now(), raf = 0, dirty = true, first = true, intro = 1;
  let flip = null, heroTurn = null, atTop = false, drop = 0;

  // Reuse the same measurements while the cookie rotates in place.
  function invalidate() {
    dirty = true;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function measure() {
    dirty = false;
    W = document.documentElement.clientWidth;
    H = innerHeight;
    K = 2 * camera.position.z * Math.tan(camera.fov * D2R / 2) / H;
    rects = slots.map(el => el.getBoundingClientRect());
    const next = Math.ceil(Math.max(...rects.map(r => r.width)) * 1.45);
    if (size !== next) { size = next; renderer.setSize(size, size); }
    lastX = null;

    const top = range.parentElement.hasAttribute('data-horizontal') ? range.getBoundingClientRect().top : null;
    pinned = top !== null && Math.abs(top) <= 1;
    if (pinned) return;
    const mids = rects.map((r, i) => top !== null && i >= start && i <= end ? top : r.top + (r.height - H) / 2);
    // In one column the story cookie sits above its copy. Hold it there until
    // the section reaches the top, then carry it around the text.
    if (Math.abs(rects[start - 1].left + rects[start - 1].width / 2 - W / 2) < W * .1) {
      mids[start - 1] = story.getBoundingClientRect().top;
    }
    // Finish before checkout reaches the top, even when the plate sits low in the viewport.
    mids[slots.length - 1] = checkout.getBoundingClientRect().top;
    ia = 0;
    for (let i = 0; i < mids.length; i++) if (mids[i] <= 0) ia = i;
    ib = mids[ia] <= 0 ? Math.min(ia + 1, slots.length - 1) : ia;
    t = ia === ib ? 0 : clamp01(mids[ia] / (mids[ia] - mids[ib]));
  }

  function slotPose(i, out, time) {
    const el = slots[i], r = rects[i];
    out.p.set((r.left + r.width / 2 - W / 2) * K, -(r.top + r.height / 2 - H / 2) * K, 0);
    out.s = (Math.min(r.width, r.height || r.width) / 2) * K;
    const d = el.dataset;
    out.q.setFromEuler(tmpE.set((+d.rx || 65) * D2R, (+d.ry || 0) * D2R, (+d.rz || 0) * D2R, 'XYZ'));
    if (d.spin) out.q.multiply(tmpQ.setFromAxisAngle(axisY, time * +d.spin * D2R));
    if (d.float) {
      out.p.y += Math.sin(time * 1.1) * 0.05 * out.s;
      out.q.premultiply(tmpQ.setFromEuler(tmpE.set(Math.sin(time * 0.7) * 0.09, Math.sin(time * 0.45) * 0.28, Math.sin(time * 0.55) * 0.05)));
    }
    out.f = el.dataset.flavour || null;
    out.el = el;
  }

  function frame(now) {
    raf = 0;
    try {
      if (!first && curtain?.isConnected && !curtain.hasAttribute('data-reveal')) {
        raf = requestAnimationFrame(frame);
        return;
      }
      if (dirty) measure();
      const opening = first;
      step(now);

      // Render a small crop of the full camera projection, including its off-axis perspective.
      const scale = camera.position.z / ((camera.position.z - cookie.position.z) * K);
      const x = Math.round((W - size) / 2 + cookie.position.x * scale);
      const y = Math.round((H - size) / 2 - cookie.position.y * scale);
      if (x !== lastX || y !== lastY) {
        camera.setViewOffset(W, H, x, y, size, size);
        canvas.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
        lastX = x;
        lastY = y;
      }
      renderer.render(scene, camera);
      if (opening) {
        // The cookie is centred in this cropped canvas. Check once before hiding the photos.
        const pixel = new Uint8Array(4);
        context.readPixels(canvas.width >> 1, canvas.height >> 1, 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel);
        if (!pixel[3]) return onError();
        onReady();
        dirty = true; // Enabling 3D also changes the horizontal slide layout.
      }
      if (drop < 1) raf = requestAnimationFrame(frame);
    } catch (error) { onError(error); }
  }

  function step(now) {
    const rdt = Math.min(.05, (now - last) / 1000);
    last = now;
    const time = now / 1000;
    pointer.sx += (pointer.x - pointer.sx) * rdt * 3;
    pointer.sy += (pointer.y - pointer.sy) * rdt * 3;
    if (pinned) {
      const travel = Math.min(end - start, Number(range.style.getPropertyValue('--travel')));
      ia = start + Math.floor(travel);
      ib = Math.min(ia + 1, end);
      t = travel % 1;
    }
    slotPose(ia, A, time);
    slotPose(ib, B, time);
    // Shrink early, clear the heading, then curve onto the front of the plate.
    // Tie the arc to scroll progress so it also works in reverse.
    const landing = B.el === plate;
    const progress = pinned ? t : ease(t);
    const target = A.el === plate ? 1 : landing ? progress : 0;
    const previous = drop;
    drop = !landing || first || A.el === plate || Math.abs(target - drop) < .0005
      ? target : target + (drop - target) * Math.exp(-rdt * 18);
    if (drop !== previous && Math.max(drop, previous) > .8) {
      // Dissolve into the illustrated cookies during the last part of the jump.
      const opacity = smooth(clamp01((1 - drop) / .04));
      canvas.style.setProperty('--cookie-opacity', opacity);
      plate.style.setProperty('--contact', .32 * smooth(clamp01((drop - .8) * 5)) * opacity);
    }

    const e = landing ? drop : progress;
    T.p.lerpVectors(A.p, B.p, e);
    T.s = A.s + (B.s - A.s) * e;
    const singleColumn = Math.abs(A.p.x) < W * K * .1;
    const crossingCopy = !pinned && ia !== ib && B.el.dataset.slot === 'range';
    if (singleColumn && (landing || crossingCopy)) {
      // Roll along the right margin, clear of the single-column copy and buttons.
      const radius = W * K * .021;
      const side = W * K * .5 - radius - 2 * K;
      const out = smooth(clamp01(e / .22));
      const approach = landing ? .45 : .22;
      const back = smooth(clamp01((e - 1 + approach) / approach));
      T.p.x = A.p.x + (side - A.p.x) * out + (B.p.x - side) * back;
      T.s = A.s + (radius - A.s) * out + (B.s - radius) * back;
      if (!landing) T.p.y = A.p.y * (1 - out) + B.p.y * back + H * K * (.5 - e) * .68 * out * (1 - back);
    }
    if (landing) {
      if (!singleColumn) {
        T.p.x = A.p.x + (B.p.x - A.p.x) * e ** 1.6;
        T.s = B.s + (A.s - B.s) * (1 - e) ** 2;
      }
      // Level the cookie against the sketched plate despite the off-centre camera.
      B.q.premultiply(tmpQ.setFromAxisAngle(tmpV.set(0, 0, 1), B.p.x / camera.position.z * .58));
    }
    T.q.slerpQuaternions(A.q, B.q, e);
    const swing = pinned ? 0 : Math.sin(Math.PI * e);
    if (!landing && !(singleColumn && crossingCopy)) T.p.z += swing * 2.2;
    const tilt = 1 - drop;
    T.q.premultiply(tmpQ.setFromEuler(tmpE.set(pointer.sy * .16 * tilt, pointer.sx * .3 * tilt, swing * .35)));

    // change flavour with a quick coin-flip; the swap happens while it's edge-on
    const want = (e < 0.5 ? A.f : B.f) || shown;
    // In the hero, follow the word's exit. Apply this turn after pose smoothing
    // so the visible cookie actually reaches its edge when the texture changes.
    const hero = A.el.dataset.slot === 'hero' && e < .5;
    // A fast return can skip the intervening slots. Land on the live hero
    // immediately, without finishing another section's flip or replaying the intro.
    const home = hero && window.scrollY <= 1;
    const returning = home && !atTop && !first;
    atTop = home;
    if (returning || pinned || landing) {
      flip = null;
      intro = 1;
      if (want !== shown) setFlavour(want);
    }
    if (!hero) heroTurn = null;
    if (hero && !flip && A.el.classList.contains('turning')) {
      if (!heroTurn || heroTurn.entering) heroTurn = { start: now, entering: false };
    } else if (heroTurn && !heroTurn.entering) {
      setFlavour(want);
      heroTurn = { start: now, entering: true };
    }
    if (!heroTurn && !flip && want !== shown && kits[want]) flip = { t: 0, to: want, swapped: false };
    if (flip) {
      flip.t = Math.min(1, flip.t + rdt / 1.2);
      const ang = Math.PI * 2 * (flip.t < 0.5 ? 4 * flip.t ** 3 : 1 - (-2 * flip.t + 2) ** 3 / 2);
      if (!flip.swapped && ang > Math.PI / 2) { setFlavour(flip.to); flip.swapped = true; }
      T.q.premultiply(tmpQ.setFromAxisAngle(axisY, ang));
      const arc = Math.sin(Math.PI * flip.t);
      T.s *= 1 - 0.08 * arc; // dips a little as it turns...
      T.p.z += arc * 1.4;     // ...and comes towards you
      if (flip.t >= 1) flip = null;
    }

    const k = returning || pinned || landing ? 1 : clamp01(1 - Math.exp(-rdt * 7));
    if (first) { cur.p.copy(T.p); cur.q.copy(T.q); cur.s = T.s; first = false; intro = pinned || landing ? 1 : 0; } // starts where the photo was
    cur.p.lerp(T.p, k);
    cur.q.slerp(T.q, k);
    cur.s += (T.s - cur.s) * k;
    cookie.position.copy(cur.p);
    cookie.quaternion.copy(cur.q);
    if (intro < 1) { // ...and spins in like a coin settling: one and a half turns, slowing to rest
      intro = Math.min(1, intro + rdt / 1.6);
      cookie.quaternion.premultiply(tmpQ.setFromAxisAngle(axisY, (1 - intro) ** 3 * Math.PI * 3));
    }
    if (heroTurn) {
      const { start, entering } = heroTurn;
      const t = clamp01((now - start) / (entering ? 860 : HERO_TURN_MS));
      const edge = entering ? (1 - t) ** 3 : t ** 2;
      // Bring the face normal to horizontal even while the cookie tilts with the pointer.
      tmpV.set(0, 1, 0).applyQuaternion(cookie.quaternion);
      edgeNormal.set(entering ? 1 : -1, 0, 0);
      tmpQ.setFromUnitVectors(tmpV, edgeNormal).multiply(cookie.quaternion);
      cookie.quaternion.slerp(tmpQ, edge);
      cookie.position.z += smooth(edge) * 2;
      cookie.position.y += smooth(edge) * cur.s * .22;
      if (entering && t === 1) heroTurn = null;
    }
    cookie.scale.setScalar(cur.s);

    if (pinned && e > .16 && e < .84) {
      // Swap the two faces edge-on. Account for the off-centre camera view
      // and follow the same arc backwards when the user scrolls up.
      const turn = smooth((e - .16) / .68);
      const edge = 1 - Math.abs(2 * turn - 1);
      tmpV.set(0, 1, 0).applyQuaternion(cur.q);
      edgeNormal.set(1, 0, cur.p.x / camera.position.z).normalize();
      if (e < .5) edgeNormal.negate();
      tmpQ.setFromUnitVectors(tmpV, edgeNormal).multiply(cur.q);
      cookie.quaternion.slerp(tmpQ, edge);
    }
  }

  const observer = new ResizeObserver(invalidate);
  return {
    add({ id, seed }, images) {
      kits[id] = makeCookie(images, seed, mobile);
      if (cookie) {
        if (drop === 1 && id === plate.dataset.flavour) invalidate();
        return;
      }
      setFlavour(id);
      slots.forEach(el => observer.observe(el));
      observer.observe(checkout);
      observer.observe(checkout.querySelector('.wrap'));
      observer.observe(document.querySelector('main'));
      addEventListener('scroll', invalidate, { passive: true });
      addEventListener('resize', invalidate);
      addEventListener('pointermove', onMove, { passive: true });
      invalidate();
    },
    destroy() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      removeEventListener('scroll', invalidate);
      removeEventListener('resize', invalidate);
      removeEventListener('pointermove', onMove);
      for (const mesh of Object.values(kits)) {
        mesh.geometry.dispose();
        for (const m of mesh.material) {
          m.map.dispose();
          m.normalMap?.dispose();
          m.dispose();
        }
      }
      plate.style.removeProperty('--contact');
      renderer.resetState(); // Fast Refresh can reuse this WebGL context.
      renderer.dispose();
    },
  };
}

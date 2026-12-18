// The one WebGL scene behind the whole page (started by components/CookieCanvas.js).
//
// Where things go is decided by the page, not here: any element with `data-slot` is a place the cookie visits.
// Its box on screen gives the position and size (CSS moves it per breakpoint); data attributes give the rest:
//   data-flavour  jowar | ragi | coconut          data-rx / data-ry / data-rz  pose in degrees
//   data-spin     degrees a second about its axis  data-hide  "1": the cookie shrinks away here
//   data-float    "1": bobs and sways gently, like something held up to show you
// Two slots are special: "packs" (stacks of data-count cookies) and "rain" (cookies falling into a heap).
// Scrolling between two slots carries the cookie from one to the other.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeCookie, COOKIE_HALF } from './cookie';

const FLAVOURS = ['jowar', 'ragi', 'coconut'];
const SEED = { jowar: 1.3, ragi: 2.6, coconut: 4.1 };
const D2R = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * (3 - 2 * x);
const ease = (t) => smooth(clamp01((t - 0.12) / 0.76)); // rests a moment at each slot, then travels
const rand = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

export async function startScene(canvas, { base = '', onReady, onError } = {}) {
  const mobile = matchMedia('(max-width: 760px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 20);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;
  scene.add(new THREE.HemisphereLight('#ffe9c7', '#3a2416', 0.75));
  const key = new THREE.DirectionalLight('#ffe1b0', 2.6);
  key.position.set(-6, 9, 8);
  const back = new THREE.DirectionalLight('#f29111', 1.8); // saffron rim light, the brand's warm edge
  back.position.set(7, 4, -6);
  scene.add(key, back);

  // ---------- textures and the three cookie kits ----------
  // Only the cookie the hero shows first is waited for; the other two and the ingredients load behind it, so the
  // 3D cookie is on screen as soon as possible.
  const loader = new THREE.TextureLoader();
  const load = (f) => loader.loadAsync(`${base}/img/3d/${f}`).catch(() => null);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const kits = {}, packMeshes = {}, rainMeshes = {};
  const crowd = (f, n) => {
    const m = new THREE.InstancedMesh(kits[f].lowGeometry, kits[f].materials, n); // ~1.8k triangles each, not 22k
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.count = 0;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  const loadKit = async (f) => {
    const [top, bottom, height] = await Promise.all([mobile ? 'top-m' : 'top', 'bottom', 'height'].map((p) => load(`cookie-${f}-${p}.webp`)));
    kits[f] = makeCookie({ top, bottom, height, seed: SEED[f], anisotropy: aniso });
    packMeshes[f] = crowd(f, 70); // packs and rain: extra cookies, instanced per flavour
    rainMeshes[f] = crowd(f, 16);
  };
  const firstFlavour = document.querySelector('[data-slot]')?.dataset.flavour || 'jowar';
  await loadKit(FLAVOURS.includes(firstFlavour) ? firstFlavour : 'jowar');

  // ---------- the cookie that travels ----------
  let shown = Object.keys(kits)[0];
  const cookie = new THREE.Mesh(kits[shown].geometry, kits[shown].materials);
  scene.add(cookie);
  const setFlavour = (f) => { if (kits[f]) { shown = f; cookie.geometry = kits[f].geometry; cookie.material = kits[f].materials; } };
  const packItems = Array.from({ length: 70 }, () => ({ on: 0, f: 'jowar', x: 0, y: 0, z: 0, yaw: 0 }));
  let packKey = '';
  const rainItems = Array.from({ length: 30 }, (_, i) => ({ f: FLAVOURS[i % 3], ...heapSpot(i) }));
  let rainStart = -1;

  // ---------- ingredients that orbit the cookie in "what's inside" ----------
  let orbit = null, alive = true;
  delete canvas.dataset.flavoursReady;
  Promise.all(FLAVOURS.filter((f) => !kits[f]).map(loadKit))
    .then(() => { if (alive) canvas.dataset.flavoursReady = 'true'; })
    .then(() => document.querySelector('[data-slot="inside"]') && Promise.all(ORBIT_KINDS.map((k) => load(`ingredient-${k}.webp`))))
    .then((tex) => { if (!alive || !tex) return; orbit = makeOrbit(Object.fromEntries(ORBIT_KINDS.map((k, i) => [k, tex[i]]))); scene.add(orbit.group); });

  // ---------- reading the page ----------
  let slots = [], rangeSlots = [], rangeStage;
  const readSlots = () => {
    slots = [...document.querySelectorAll('[data-slot]')];
    rangeSlots = slots.filter(el => el.dataset.slot === 'range');
    rangeStage = rangeSlots[0]?.closest('.range-stage');
  };
  readSlots();
  let W = 1, H = 1, K = 1; // canvas size in px; K: world units per px on the z = 0 plane
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    K = (2 * camera.position.z * Math.tan((camera.fov * D2R) / 2)) / H;
    readSlots();
  }
  resize();
  addEventListener('resize', resize);
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; };
  addEventListener('pointermove', onMove, { passive: true });

  const A = pose(), B = pose(), T = pose(), cur = pose();
  const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), axisY = new THREE.Vector3(0, 1, 0), tmpM = new THREE.Matrix4();
  const tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3(), packTilt = new THREE.Quaternion(), packQ = new THREE.Quaternion();

  // Where the cookie wants to be for one slot.
  function slotPose(el, out, time) {
    const r = el.getBoundingClientRect();
    out.p.set((r.left + r.width / 2 - W / 2) * K, -(r.top + r.height / 2 - H / 2) * K, 0);
    out.s = (Math.min(r.width, r.height || r.width) / 2) * K;
    const d = el.dataset;
    out.q.setFromEuler(tmpE.set((+d.rx || 65) * D2R, (+d.ry || 0) * D2R, (+d.rz || 0) * D2R, 'XYZ'));
    if (d.spin) out.q.multiply(tmpQ.setFromAxisAngle(axisY, time * +d.spin * D2R));
    if (d.float) {
      out.p.y += Math.sin(time * 1.1) * 0.05 * out.s;
      out.q.premultiply(tmpQ.setFromEuler(tmpE.set(Math.sin(time * 0.7) * 0.09, Math.sin(time * 0.45) * 0.28, Math.sin(time * 0.55) * 0.05)));
    }
    if (d.hide === '1') out.s = 0.0001;
    out.f = el.dataset.flavour || null;
    out.el = el;
    return out;
  }

  // ---------- the loop ----------
  let last = performance.now(), raf = 0, flip = null, running = true, first = true, intro = 1;
  // An error in a frame stops the loop and is reported (the page then shows the still photos again) rather than
  // repeating 60 times a second behind an empty canvas.
  let broken = false;
  const curtain = document.querySelector('.bake-loader');
  let ready = false;
  let heroTurn = null, atTop = false;
  const edgeNormal = new THREE.Vector3();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (ready && curtain?.isConnected && !curtain.hasAttribute('data-reveal')) return;
    try { step(now); } catch (err) { cancelAnimationFrame(raf); broken = true; onError?.(err); }
  }
  function step(now) {
    const rdt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = now / 1000;
    // React can replace a slot without a resize or route change. Detached
    // nodes measure 0 × 0 at the top left and corrupt the travel path.
    if (!slots.length || slots.some(el => !el.isConnected)) {
      readSlots();
      atTop = false;
    }
    if (!slots.length) { renderer.clear(); first = true; return; } // a page without slots (the 404): nothing to show
    pointer.sx += (pointer.x - pointer.sx) * clamp01(rdt * 3);
    pointer.sy += (pointer.y - pointer.sy) * clamp01(rdt * 3);

    // the two slots either side of the screen's middle, and how far between them we are
    let ia = 0, ib = 0, t = 0;
    const rangeTop = rangeStage?.parentElement.hasAttribute('data-horizontal')
      ? rangeStage.getBoundingClientRect().top : null;
    const pinned = rangeTop !== null && Math.abs(rangeTop) <= 1;
    const mids = slots.map((el) => {
      // Approach the first panel from above and leave through the last one.
      if (el.dataset.slot === 'range' && rangeTop !== null) return rangeTop;
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2 - H / 2;
    });
    for (let i = 0; i < slots.length; i++) if (mids[i] <= 0) ia = i;
    ib = Math.min(slots.length - 1, mids[ia] <= 0 ? ia + 1 : ia);
    if (ib !== ia) t = clamp01(mids[ia] / (mids[ia] - mids[ib]));
    // CSS keeps the range slots aligned. Use track progress to time the flavour flip.
    if (pinned) {
      const travel = Math.min(rangeSlots.length - 1, Number(rangeStage.style.getPropertyValue('--travel')));
      const panel = Math.floor(travel);
      ia = slots.indexOf(rangeSlots[panel]);
      ib = slots.indexOf(rangeSlots[panel + 1] || rangeSlots[panel]);
      t = travel - panel;
    }
    const e = pinned ? t : ease(t);
    slotPose(slots[ia], A, time);
    slotPose(slots[ib], B, time);
    T.p.lerpVectors(A.p, B.p, e);
    T.q.slerpQuaternions(A.q, B.q, e);
    T.s = A.s + (B.s - A.s) * e;
    const swing = pinned ? 0 : Math.sin(Math.PI * e);
    T.p.z += swing * 2.2;
    T.q.premultiply(tmpQ.setFromEuler(tmpE.set(pointer.sy * 0.16, pointer.sx * 0.3, swing * 0.35)));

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
    if (returning || pinned) {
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

    const k = returning || pinned ? 1 : clamp01(1 - Math.exp(-rdt * 7));
    if (first) { cur.p.copy(T.p); cur.q.copy(T.q); cur.s = T.s; first = false; intro = pinned ? 1 : 0; } // starts where the photo was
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
      const t = clamp01((now - start) / (entering ? 860 : 520));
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
    cookie.scale.setScalar(Math.max(cur.s, 0.0001));
    cookie.visible = cur.s > 0.002;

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

    // packs: stacks of the chosen pack's cookie count
    const packW = weightOf('packs', ia, ib, e);
    updatePacks(packW, rdt);
    // rain at the end
    const rainW = weightOf('rain', ia, ib, e);
    updateRain(rainW, time);
    // ingredients orbit
    orbit?.update(weightOf('inside', ia, ib, e), cur, time, returning ? 1 : rdt);

    renderer.render(scene, camera);
    if (!ready) { ready = true; onReady?.(); }
  }
  const weightOf = (name, ia, ib, e) => (slots[ia]?.dataset.slot === name ? 1 - e : 0) + (slots[ib]?.dataset.slot === name && ib !== ia ? e : 0);

  function updatePacks(w, dt) {
    const el = slots.find((s) => s.dataset.slot === 'packs');
    for (const m of Object.values(packMeshes)) m.count = 0;
    if (!el) return;
    const count = +el.dataset.count || 0, flav = el.dataset.flavour || 'jowar';
    const keyNow = `${count}|${flav}`;
    if (keyNow !== packKey) { packKey = keyNow; layoutPacks(count, flav); }
    const r = el.getBoundingClientRect();
    const layoutW = packItems.width || 2.4;
    const s = (r.width / layoutW) * K;
    const cx = (r.left + r.width / 2 - W / 2) * K, cy = -(r.top + r.height * 0.62 - H / 2) * K;
    const tilt = packTilt.setFromEuler(tmpE.set(0.32, -0.25 + pointer.sx * 0.2, 0));
    packItems.forEach((it, i) => {
      const want = i < count && w > 0.4 ? 1 : 0;
      it.on += (want - it.on) * clamp01(dt * (want ? 6 - Math.min(5, i * 0.08) : 9));
      if (it.on < 0.01) return;
      const m = packMeshes[it.f];
      if (!m) return; // that flavour is still loading
      const fall = (1 - it.on) ** 2 * 5;
      tmpV.set(it.x, it.y + fall, it.z).multiplyScalar(s).applyQuaternion(tilt).add(tmpS.set(cx, cy, 0));
      packQ.setFromEuler(tmpE.set(0, it.yaw, 0)).premultiply(tilt);
      tmpM.compose(tmpV, packQ, tmpS.setScalar(s * Math.min(1, it.on * 1.4)));
      m.setMatrixAt(m.count++, tmpM);
    });
    for (const m of Object.values(packMeshes)) m.instanceMatrix.needsUpdate = true;
  }
  function layoutPacks(count, flav) {
    const per = count <= 7 ? Math.max(1, count) : count <= 20 ? 7 : 14;
    const stacks = Math.ceil(count / per);
    const gap = 2.3;
    packItems.width = Math.max(2.6, stacks * gap + 0.4);
    for (let i = 0; i < packItems.length; i++) {
      const st = Math.floor(i / per), h = i % per, it = packItems[i];
      it.f = count === 20 ? FLAVOURS[st % 3] : flav;
      it.x = (st - (stacks - 1) / 2) * gap + (rand(i) - 0.5) * 0.12;
      it.y = h * 0.36 + COOKIE_HALF; // the next one sits on this one's dome
      it.z = (rand(i, 2) - 0.5) * 0.12;
      it.yaw = rand(i, 3) * Math.PI * 2;
    }
  }

  function updateRain(w, time) {
    const el = slots.find((s) => s.dataset.slot === 'rain');
    for (const m of Object.values(rainMeshes)) m.count = 0;
    if (!el) return;
    if (w > 0.55 && rainStart < 0) rainStart = time;
    if (w < 0.15) rainStart = -1;
    if (rainStart < 0) return;
    const r = el.getBoundingClientRect();
    const s = (r.width / 9) * K;
    const cx = (r.left + r.width / 2 - W / 2) * K, base = -(r.bottom - H / 2) * K;
    const q = new THREE.Quaternion();
    rainItems.forEach((it, i) => {
      if (!rainMeshes[it.f] || rainMeshes[it.f].count >= 16) return;
      const t = clamp01((time - rainStart - i * 0.09) / 0.9);
      if (t <= 0) return;
      const fall = bounceOut(t);
      tmpV.set(it.x * s + cx, base + (it.y + (1 - fall) * 14) * s, it.z * s);
      q.setFromEuler(tmpE.set(it.rx + (1 - t) * 4, it.yaw + (1 - t) * 3, it.rz));
      tmpM.compose(tmpV, q, tmpS.setScalar(s));
      const m = rainMeshes[it.f];
      m.setMatrixAt(m.count++, tmpM);
    });
    for (const m of Object.values(rainMeshes)) m.instanceMatrix.needsUpdate = true;
  }

  const onVis = () => {
    if (document.hidden) { cancelAnimationFrame(raf); running = false; }
    else if (!running && !broken) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  };
  document.addEventListener('visibilitychange', onVis);
  raf = requestAnimationFrame(frame);

  return {
    refresh: readSlots,
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      renderer.dispose();
    },
  };
}

const pose = () => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), s: 1, f: null, el: null });
const bounceOut = (t) => {
  const n = 7.5625, d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};
// A loose heap: a wide bottom layer, fewer on top, each tipped a little.
function heapSpot(i) {
  const layer = i < 12 ? 0 : i < 21 ? 1 : i < 27 ? 2 : 3;
  const inLayer = [12, 9, 6, 3][layer], j = i - [0, 12, 21, 27][layer];
  const spread = [4.2, 3.2, 2.2, 1.2][layer];
  return {
    x: (j / Math.max(1, inLayer - 1) - 0.5) * 2 * spread + (rand(i) - 0.5) * 0.6,
    y: 0.3 + layer * 0.55 + rand(i, 2) * 0.2,
    z: (rand(i, 3) - 0.5) * 2.4 - layer * 0.3,
    rx: 0.9 + (rand(i, 4) - 0.5) * 0.9, rz: (rand(i, 5) - 0.5) * 0.8, yaw: rand(i, 6) * 6.28,
  };
}

// What's inside, in 3D: jowar, ragi, oats, jaggery, butter and wheat orbiting the cookie. Each kind is photo cut-outs
// (an atlas of 16 pieces from scripts/textures.py, drawn as flat cards facing the camera, which never turns) or, while
// its atlas is missing, simple shapes.
const ORBIT = [
  { k: 'jowar', n: 14, size: 0.17, shape: [new THREE.SphereGeometry(1, 12, 8), [0.075, 0.06, 0.07], '#efe3c8'] },
  { k: 'ragi', n: 16, size: 0.13, shape: [new THREE.SphereGeometry(1, 8, 6), [0.04, 0.04, 0.04], '#8b3a22'] },
  { k: 'oats', n: 12, size: 0.3, shape: [new THREE.SphereGeometry(1, 12, 6), [0.15, 0.025, 0.1], '#e2c58f'] },
  { k: 'jaggery', n: 7, size: 0.32, shape: [new THREE.BoxGeometry(1, 1, 1), [0.2, 0.16, 0.18], '#b56a1c'] },
  { k: 'butter', n: 4, size: 0.34, shape: [new THREE.BoxGeometry(1, 1, 1), [0.26, 0.14, 0.18], '#f4d77e'] },
  { k: 'wheat', n: 10, size: 0.2, shape: null },
];
export const ORBIT_KINDS = ORBIT.map((o) => o.k);

function makeOrbit(atlases) {
  const group = new THREE.Group();
  const items = [];
  ORBIT.forEach((kind, ki) => {
    const atlas = atlases[kind.k];
    if (!atlas && !kind.shape) return;
    let m, scale;
    if (atlas) {
      atlas.colorSpace = THREE.SRGBColorSpace;
      const geo = new THREE.PlaneGeometry(1, 1);
      const cells = new Float32Array(kind.n * 2);
      for (let i = 0; i < kind.n; i++) { const c = Math.floor(rand(ki * 50 + i, 40) * 16); cells.set([(c % 4) * 0.25, 0.75 - Math.floor(c / 4) * 0.25], i * 2); }
      geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(cells, 2));
      const mat = new THREE.MeshBasicMaterial({ map: atlas, alphaTest: 0.35, side: THREE.DoubleSide });
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader
          .replace('#include <uv_pars_vertex>', '#include <uv_pars_vertex>\nattribute vec2 aCell;')
          .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = uv * 0.25 + aCell;');
      };
      m = new THREE.InstancedMesh(geo, mat, kind.n);
      scale = [kind.size, kind.size, kind.size];
    } else {
      const [geo, s, col] = kind.shape;
      m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }), kind.n);
      scale = s;
    }
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    group.add(m);
    for (let i = 0; i < kind.n; i++) {
      const seed = ki * 100 + i;
      items.push({ m, i, flat: !!atlas, scale, r: 1.35 + rand(seed, 30) * 0.95, a: rand(seed, 31) * Math.PI * 2, h: (rand(seed, 32) - 0.5) * 2.1,
        sp: (0.15 + rand(seed, 33) * 0.25) * (rand(seed, 34) > 0.5 ? 1 : -1), rot: rand(seed, 35) * 6, delay: rand(seed, 36) * 0.5 });
    }
  });
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let shown = 0;
  return {
    group,
    update(w, cur, time, dt) {
      shown += ((w > 0.35 ? 1 : 0) - shown) * clamp01(dt * 2.5);
      group.visible = shown > 0.01;
      if (!group.visible) return;
      for (const it of items) {
        const on = smooth(clamp01((shown - it.delay) / (1 - it.delay)));
        const a = it.a + time * it.sp, rr = it.r * (0.6 + 0.4 * on);
        // a tall, narrow orbit: it stays in the cookie's column instead of drifting over the text beside it
        p.set(Math.cos(a) * rr * 0.62, it.h * 1.25 + Math.sin(time * 0.7 + it.a) * 0.08, Math.sin(a) * rr * 0.55).multiplyScalar(cur.s).add(cur.p);
        if (it.flat) q.setFromEuler(e.set(0, 0, it.rot + time * 0.35 * Math.sign(it.sp))); // a card facing you, turning
        else q.setFromEuler(e.set(it.rot + time * 0.4, it.rot * 2 + time * 0.3, 0));
        s.set(...it.scale).multiplyScalar(cur.s * on);
        M.compose(p, q, s);
        it.m.setMatrixAt(it.i, M);
      }
      for (const m of group.children) m.instanceMatrix.needsUpdate = true;
    },
  };
}

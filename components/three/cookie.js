// The cookie model: built in code, skinned with the photo textures in public/img/3d (see lib/images.js).
// Units: radius 1, centred on the origin, flat side down (-y), domed top up (+y). The shape follows Codex's side shots
// of the real cookies (Phase 3): 0.40 thick in the middle, easing down to a rounded, puffy edge about 0.12 high.
// Top: a dense disc on that dome, plus fine relief from the height map (the photo's brightness when there is none),
// with a light normal map from the same heights: the photo already carries its own shading, so this stays subtle. Rim: the puffy edge, wrapped in the top photo by projecting
// straight down, exactly as the photo was taken, so top and side are one bake. Bottom: a flat disc. All three share
// one slightly irregular outline, so it isn't a perfect coin.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const BOTTOM_Y = -0.2;
const TOP_R = 0.92;          // the top face; the puffy rim takes it out to radius 1.0
const MID_Y = BOTTOM_Y + 0.06; // the rim is widest here
const UV_R = 0.476;          // texture radius of the cookie's outer edge, just inside its circle: the last few
                             // pixels fade to transparent and would draw a dark outline
const thickness = (r) => Math.max(0.11, 0.4 * Math.sqrt(Math.max(0, 1 - Math.pow(r / 0.985, 2.4)))); // measured
const TOP_EDGE_Y = BOTTOM_Y + thickness(TOP_R);

// Heights (bright = raised) as a small Float32 grid around zero, for relief and normals. A real height map also
// holds the whole dome, which the geometry already has, so only its fine detail is kept (minus a blurred copy).
export function heightField(image, size = 256, fineOnly = false) {
  const read = (blur) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.filter = `blur(${blur}px)`;
    g.drawImage(image, 0, 0, size, size);
    return g.getImageData(0, 0, size, size).data;
  };
  const d = read(size / 340), low = fineOnly ? read(size / 24) : null;
  const h = new Float32Array(size * size);
  let sum = 0, n = 0;
  for (let i = 0; i < h.length; i++) {
    const lum = (k) => (0.299 * k[i * 4] + 0.587 * k[i * 4 + 1] + 0.114 * k[i * 4 + 2]) / 255;
    h[i] = lum(d) - (low ? lum(low) : 0);
    if (d[i * 4 + 3] > 128) { sum += h[i]; n++; }
  }
  const mean = n ? sum / n : 0;
  for (let i = 0; i < h.length; i++) h[i] -= mean;
  return { h, size };
}

const sample = ({ h, size }, u, v) => {
  // Bilinear heights keep adjacent vertices near the centre on the same slope.
  const x = u * (size - 1), y = (1 - v) * (size - 1);
  const i = Math.floor(x), j = Math.floor(y), k = j * size + i;
  const a = x - i, b = y - j;
  return (1 - b) * ((1 - a) * h[k] + a * h[k + 1])
    + b * ((1 - a) * h[k + size] + a * h[k + size + 1]);
};

// A tangent-space normal map from the brightness (bright = raised). Returned as a CanvasTexture.
export function normalMapFrom(image, size = 512, strength = 2.2, fineOnly = false) {
  const f = heightField(image, size, fineOnly);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const out = g.createImageData(size, size);
  const H = (x, y) => f.h[Math.min(size - 1, Math.max(0, y)) * size + Math.min(size - 1, Math.max(0, x))];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength * 4;
    const dy = (H(x, y + 1) - H(x, y - 1)) * strength * 4;
    const l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    out.data[i] = (-dx / l * 0.5 + 0.5) * 255;
    out.data[i + 1] = (dy / l * 0.5 + 0.5) * 255;
    out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255;
    out.data[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

// The outline: 1 ± a few percent, from a seed, so each flavour has its own hand-pressed shape.
const outline = (seed) => (a) => 1 + 0.018 * Math.sin(3 * a + seed) + 0.011 * Math.sin(5 * a + seed * 2.1) + 0.006 * Math.sin(11 * a + seed * 3.7);

function topGeometry(relief, wobble, rings = 56, segs = 160) {
  const pos = [], uv = [], idx = [];
  // One shared centre vertex, so its normal is averaged across the entire fan.
  pos.push(0, BOTTOM_Y + thickness(0), 0);
  uv.push(.5, .5);
  for (let i = 1; i <= rings; i++) {
    const r = (i / rings) * TOP_R;
    for (let j = 0; j <= segs; j++) {
      const a = (j / segs) * Math.PI * 2, k = wobble(a);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const u = 0.5 + x * UV_R, v = 0.5 - z * UV_R; // straight down onto the photo: radius 1 is its edge
      // The normal map carries the fine crumb where the radial triangles
      // converge. Ease in displacement away from that hub and out at the rim.
      const detail = (1 - Math.exp(-110 * r * r)) * (1 - Math.pow(r / TOP_R, 6));
      const y = BOTTOM_Y + thickness(r) + (relief ? sample(relief, u, v) * relief.scale * detail : 0);
      pos.push(x * k, y, z * k);
      uv.push(u, v);
    }
  }
  for (let j = 0; j < segs; j++) idx.push(0, j + 2, j + 1);
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) {
    const a = 1 + i * (segs + 1) + j, b = a + segs + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1); // counter-clockwise seen from above: faces up
  }
  return finish(pos, uv, idx);
}

function rimGeometry(wobble, rows = 16, segs = 160) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= rows; i++) {
    // upper half: from the top face's edge out to the widest point; lower half: back in to the flat base
    const t = i / rows;
    let r, y;
    if (t <= 0.5) { const p = Math.PI / 2 * (1 - t * 2); r = TOP_R + (1 - TOP_R) * Math.cos(p); y = MID_Y + (TOP_EDGE_Y - MID_Y) * Math.sin(p); }
    else { const p = -Math.PI / 2 * (t * 2 - 1); r = 0.95 + 0.05 * Math.cos(p); y = MID_Y + (MID_Y - BOTTOM_Y) * Math.sin(p); }
    for (let j = 0; j <= segs; j++) {
      const a = (j / segs) * Math.PI * 2, k = wobble(a);
      pos.push(Math.cos(a) * r * k, y, Math.sin(a) * r * k);
      // the photo's outer ring is this edge; going back in underneath, walk inwards over more of the crust so the
      // near-vertical part doesn't smear one ring of pixels into streaks
      const rho = t <= 0.5 ? r : 1 - 0.16 * (t * 2 - 1);
      uv.push(0.5 + Math.cos(a) * rho * UV_R, 0.5 - Math.sin(a) * rho * UV_R);
    }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < segs; j++) {
    const a = i * (segs + 1) + j, c = a + segs + 1;
    idx.push(a, a + 1, c, c, a + 1, c + 1); // faces outward
  }
  return finish(pos, uv, idx);
}

function bottomGeometry(wobble, segs = 160) {
  const pos = [0, BOTTOM_Y, 0], uv = [0.5, 0.5], idx = [];
  for (let j = 0; j <= segs; j++) {
    const a = (j / segs) * Math.PI * 2, k = wobble(a);
    pos.push(Math.cos(a) * 0.95 * k, BOTTOM_Y, Math.sin(a) * 0.95 * k);
    uv.push(0.5 + Math.cos(a) * 0.95 * UV_R, 0.5 + Math.sin(a) * 0.95 * UV_R);
  }
  for (let j = 1; j <= segs; j++) idx.push(0, j, j + 1);
  return finish(pos, uv, idx);
}

function finish(pos, uv, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// One flavour: geometry with three groups (top, rim, bottom) and their materials.
export function makeCookie({ top, bottom, height, seed = 1, anisotropy = 4 }) {
  const wobble = outline(seed);
  const bumps = height?.image || top?.image; // the height map when there is one, else the photo's brightness
  const relief = bumps ? Object.assign(heightField(bumps, 256, !!height), { scale: height ? 0.07 : 0.06 }) : null;
  const geometry = mergeGeometries([topGeometry(relief, wobble), rimGeometry(wobble), bottomGeometry(wobble)], true);
  // For the stacks and the heap: dozens at a time, too small for the relief to show.
  const lowGeometry = mergeGeometries([topGeometry(null, wobble, 12, 48), rimGeometry(wobble, 8, 48), bottomGeometry(wobble, 48)], true);
  for (const t of [top, bottom]) if (t) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anisotropy; }
  // A soft warm sheen at grazing angles: the dusty, matte glow of a baked surface rather than plastic.
  const mat = (map, extra) => new THREE.MeshPhysicalMaterial({
    map, roughness: 0.78, metalness: 0, sheen: 0.55, sheenRoughness: 0.65, sheenColor: new THREE.Color('#ffd49a'), ...extra,
  });
  const materials = [
    mat(top, bumps ? { normalMap: normalMapFrom(bumps, 512, height ? 1.1 : 1.2, !!height), normalScale: new THREE.Vector2(0.6, 0.6) } : { color: '#d9a866' }),
    mat(top, top ? {} : { color: '#b0743a' }),
    mat(bottom, bottom ? { roughness: 0.88 } : { color: '#c9935a' }),
  ];
  return { geometry, lowGeometry, materials };
}

export const COOKIE_HALF = 0.2; // centre to base: rest height above a surface

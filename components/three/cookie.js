import * as THREE from 'three';

// Remove the dome from the grayscale photo once. Reuse its fine detail for
// displacement and lighting so the crumb stays visible on a lighter mesh.
function relief(image, size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  function read(blur) {
    ctx.clearRect(0, 0, size, size);
    ctx.filter = 'blur(' + blur + 'px)';
    ctx.drawImage(image, 0, 0, size, size);
    return ctx.getImageData(0, 0, size, size);
  }
  const fine = read(size / 340), low = read(size / 24).data;
  const h = new Float32Array(size * size);
  const pixels = fine.data;
  for (let i = 0; i < h.length; i++) h[i] = (pixels[4*i] - low[4*i]) / 255;
  // UVs stay inside the outermost texels.
  for (let i = size; i < h.length - size; i++) {
    const x = (h[i-1] - h[i+1]) * 4.4, y = (h[i+size] - h[i-size]) * 4.4;
    const scale = 127.5 / Math.sqrt(x*x + y*y + 1);
    pixels[4*i] = 127.5 + x * scale;
    pixels[4*i+1] = 127.5 + y * scale;
    pixels[4*i+2] = 127.5 + scale;
    pixels[4*i+3] = 255;
  }
  ctx.putImageData(fine, 0, 0);
  return {
    normalMap: new THREE.CanvasTexture(canvas),
    sample: (u, v) => h[Math.floor((1 - v) * size) * size + Math.floor(u * size)],
  };
}

function material(image, options) {
  const map = new THREE.Texture(image);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, roughness: .78, emissive: 0x302318, ...options });
}

// One indexed surface from the centre of the dome around the lip, then a flat base.
export function makeCookie([top, bottom, height], seed = 1, mobile) {
  const { normalMap, sample } = relief(height, mobile ? 256 : 512);
  const segments = mobile ? 64 : 96, rings = mobile ? 24 : 36;
  const geometry = new THREE.BufferGeometry();
  const positions = [0, .2, 0], uv = [.5, .5], indices = [];
  const outline = Array.from({ length: segments }, (_, i) => {
    const a = i * 2 * Math.PI / segments;
    const k = 1 + .018 * Math.sin(3*a + seed) + .011 * Math.sin(5*a + seed*2.1) + .006 * Math.sin(11*a + seed*3.7);
    return [Math.cos(a), Math.sin(a), k];
  });

  function ring(r, y, radius = r, detail = 0, base = false) {
    const start = positions.length / 3;
    for (let i = 0; i < segments; i++) {
      const [x, z, k] = outline[i];
      const u = .5 + x * radius * .476, v = .5 + z * radius * (base ? .476 : -.476);
      positions.push(x*r*k, y + detail * sample(u, v), z*r*k);
      uv.push(u, v);
      const a = start + i, b = start + (i + 1) % segments;
      if (base) indices.push(start - 1, a, b);
      else if (start === 1) indices.push(0, b, a);
      else indices.push(a - segments, b - segments, a, a, b - segments, b);
    }
  }

  const dome = r => .4 * Math.sqrt(1 - (r / .985) ** 2.4) - .2;
  for (let i = 1; i <= rings; i++) {
    const r = .92 * i / rings;
    ring(r, dome(r), r, .07 * (1 - Math.exp(-110*r*r)) * (1 - (i/rings)**6));
  }
  for (let i = 1; i <= 8; i++) {
    const angle = Math.PI * (.5 - i / 8);
    const r = 1 - (i <= 4 ? .08 : .05) * (1 - Math.cos(angle));
    ring(r, -.14 + (i <= 4 ? dome(.92) + .14 : .06) * Math.sin(angle), i <= 4 ? r : 1 - .04 * (i-4));
  }
  const face = indices.length;
  positions.push(0, -.2, 0);
  uv.push(.5, .5);
  ring(.95, -.2, .95, 0, true);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.addGroup(0, face, 0);
  geometry.addGroup(face, indices.length - face, 1);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, [
    material(top, { normalMap, normalScale: new THREE.Vector2(.6, .6) }),
    material(bottom, { roughness: .88 }),
  ]);
}

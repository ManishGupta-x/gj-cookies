// Every image the pages use, as plain URLs to files in public/img (same approach as DropMyOrder-NEXT).
// Do NOT `import` image files: Next then runs `sharp` on them during the build, and sharp refuses to start on
// older server CPUs (no x86-64-v2). For the same reason next.config.js turns the image optimizer off, so the files
// here must already be web-sized: about 2x the largest size they are shown at. Full-size originals are in assets/.
// next/image accepts this { src, width, height } shape exactly like an import. Replacing a picture? Use a new file name.
// The 3D cookie's textures live in public/img/3d and are loaded by components/three/scene.js by name.
import { BASE_PATH } from '@/lib/site';

const img = (file, width, height, blurDataURL) => ({ src: `${BASE_PATH}/img/${file}`, width, height, blurDataURL });

// The G: the same mark DropMyOrder-NEXT uses for GuptaJees (its public/assets/newlogo.png). The only logo on the site.
export const gjMark = img('gj-mark.webp', 176, 256);

// Fine-line illustration based on the supplied Shimla hillside reference.
export const shimlaSketch = img('shimla-sketch.webp', 1774, 887);
export const grainSketch = img('grain-sketch.webp', 1300, 650);
export const roadSketch = img('road-sketch.webp', 1774, 887);
export const chaiSketch = img('chai-sketch.webp', 1160, 580);

// The cookie as a still photo: shown wherever the 3D cookie can't run (no WebGL, Reduce Motion).
export const cookieStill = (flavour) => `${BASE_PATH}/img/3d/cookie-${flavour}-hero.webp`;

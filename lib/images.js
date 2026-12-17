// Every image the pages use, as plain URLs to files in public/img (same approach as DropMyOrder-NEXT).
// Do NOT `import` image files: Next then runs `sharp` on them during the build, and sharp refuses to start on
// older server CPUs (no x86-64-v2). For the same reason next.config.js turns the image optimizer off, so the files
// here must already be web-sized: about 2x the largest size they are shown at. Full-size originals are in assets/.
// next/image accepts this { src, width, height } shape exactly like an import. Replacing a picture? Use a new file name.
import { BASE_PATH } from '@/lib/site';

const img = (file, width, height, blurDataURL) => ({ src: `${BASE_PATH}/img/${file}`, width, height, blurDataURL });

export const box = img('box.webp', 640, 960);
export const pile = img('cookie-pile.webp', 860, 573);
export const kitchen = img('hero-kitchen.webp', 1672, 941,
  'data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAAAQAgCdASoIAAUAAkA4JZgCdLoAAyKdWtzAAP6Rts3jKF2MXkOHlUIWHH/ZsUd/KtXEf/2BZUIUic5R9Yp2G6uL1J0ocgAA');
export const logo = img('logo.webp', 556, 144);
export const logoMark = img('logo-mark.webp', 362, 362);
export const thumbs = img('cookie-guy-thumbs.webp', 347, 318);
export const perch = img('mascot-perch.webp', 240, 190);
export const perchStill = img('mascot-perch-still.webp', 272, 215);
export const wave = img('mascot-wave.webp', 220, 163);
export const waveStill = img('mascot-wave-still.webp', 240, 178);

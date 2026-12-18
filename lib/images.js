// Serve pre-sized files directly. The production server cannot run sharp.
import { BASE_PATH } from '@/lib/site';

const img = (file, width, height) => ({ src: `${BASE_PATH}/img/${file}`, width, height });

// The G: the same mark DropMyOrder-NEXT uses for GuptaJees (its public/assets/newlogo.png). The only logo on the site.
export const gjMark = img('gj-mark.webp', 176, 256);

// Fine-line illustration based on the supplied Shimla hillside reference.
export const shimlaSketch = img('shimla-sketch.webp', 1774, 887);
export const grainSketch = img('grain-sketch.webp', 1300, 650);
export const roadSketch = img('road-sketch.webp', 1774, 887);
export const chaiSketch = img('chai-sketch.webp', 1160, 580);

export const ingredientSheet = id => `url(${BASE_PATH}/img/3d/ingredient-${id}.webp)`;
export const cookieImage = (id, part) => `${BASE_PATH}/img/3d/cookie-${id}-${part}.webp`;

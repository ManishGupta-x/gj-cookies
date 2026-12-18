// A place the 3D cookie visits (see components/three/scene.js). Its box sets where and how big the cookie is;
// CSS places it. Without 3D it shows the still photo of the cookie instead.
import { cookieStill } from '@/lib/images';

export default function Slot({ name, flavour = 'jowar', rx, ry, rz, spin, float, hide, count, className = '', still = true }) {
  return (
    <div
      className={`slot ${className || (hide ? 'slot-hidden' : '')}`}
      data-slot={name}
      data-flavour={flavour}
      data-rx={rx}
      data-ry={ry}
      data-rz={rz}
      data-spin={spin}
      data-float={float ? '1' : undefined}
      data-hide={hide ? '1' : undefined}
      data-count={count}
      aria-hidden="true"
    >
      {still && !hide && <img key={flavour} className="slot-img" src={cookieStill(flavour)} alt="" loading="lazy" decoding="async" />}
    </div>
  );
}

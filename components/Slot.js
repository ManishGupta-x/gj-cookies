// A place the 3D cookie visits (see components/three/scene.js). Its box sets where and how big the cookie is;
// CSS places it. Without 3D it shows the still photo of the cookie instead.
import { DEFAULT_COOKIE } from '@/lib/cookies';
import { cookieImage } from '@/lib/images';

export default function Slot({ name, flavour = DEFAULT_COOKIE, rx, ry, rz, spin, float, className = '' }) {
  return (
    <div
      className={`slot ${className}`}
      data-slot={name}
      data-flavour={flavour}
      data-rx={rx}
      data-ry={ry}
      data-rz={rz}
      data-spin={spin}
      data-float={float ? '1' : undefined}
      aria-hidden="true"
    >
      <span key={flavour} className="slot-img" style={{ '--photo': `url("${cookieImage(flavour, 'top-m')}")` }} />
    </div>
  );
}

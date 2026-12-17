// The cookie character. Animated WebP (true alpha, so it sits on any background and works in every browser,
// iOS included); anyone who prefers reduced motion gets a still frame instead. Decorative: hidden from screen readers.
// Plain <img>: <picture> needs it to swap in the still frame.
import { perch, perchStill, wave, waveStill } from '@/lib/images';

const SETS = {
  perch: { anim: perch, still: perchStill, eager: true },  // standing, shrugging — sits on the "o" in the hero
  wave: { anim: wave, still: waveStill, eager: false },    // waving — stands beside the section headings
};

export default function Mascot({ kind, className = '' }) {
  const { anim, still, eager } = SETS[kind];
  return (
    <span className={`mascot ${className}`} aria-hidden="true">
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={still.src} type="image/webp" />
        <img src={anim.src} width={anim.width} height={anim.height} alt="" decoding="async" loading={eager ? 'eager' : 'lazy'} />
      </picture>
    </span>
  );
}

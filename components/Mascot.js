// The cookie character. Animated WebP (true alpha, so it sits on any background and works in every browser,
// iOS included); anyone who prefers reduced motion gets a still frame instead. Decorative: hidden from screen readers.
// Plain <img>: animated files must not go through the Next image optimizer, and static imports carry the basePath.
import perch from '@/assets/mascot-perch.webp';
import perchStill from '@/assets/mascot-perch-still.webp';
import wave from '@/assets/mascot-wave.webp';
import waveStill from '@/assets/mascot-wave-still.webp';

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

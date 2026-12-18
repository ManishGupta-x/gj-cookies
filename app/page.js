import Link from 'next/link';
import CookieCanvas from '@/components/CookieCanvas';
import Image from 'next/image';
import { shimlaSketch } from '@/lib/images';
import Slot from '@/components/Slot';
import Hero from '@/components/Hero';
import Packs from '@/components/Packs';

export default function Home() {
  return (
    <>
      <CookieCanvas />
      <Hero />
      <section id="story" className="sec story" aria-labelledby="story-title">
        <div className="story-view" data-parallax="32" aria-hidden="true">
          <Image src={shimlaSketch} alt="" />
        </div>
        <div className="wrap split">
          <div className="front">
            <p className="kicker" data-reveal>GuptaJees Cookies</p>
            <h2 className="title" id="story-title" data-reveal>Baked in <em>Shimla.</em></h2>
            <Link className="btn primary" href="/products">Choose your cookies →</Link>
          </div>
          <Slot name="story" flavour="jowar" rx={62} ry={-18} spin={14} className="slot-side" />
        </div>
      </section>
      <Packs />
    </>
  );
}

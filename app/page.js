import { HOME, SITE_NAME } from '@/lib/texts';
import Link from 'next/link';
import CookieCanvas from '@/components/CookieCanvas';
import Image from 'next/image';
import { shimlaSketch } from '@/lib/images';
import Slot from '@/components/Slot';
import Reveal from '@/components/Reveal';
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
            <p className="kicker" data-reveal>{SITE_NAME}</p>
            <h2 className="title" id="story-title" data-reveal>{HOME.baked[0]} <em>{HOME.baked[1]}</em></h2>
            <p className="story-copy" data-reveal>{HOME.storyCopy}</p>
            <Link className="btn primary" href="/products">{HOME.choose}</Link>
          </div>
          <Slot name="story" rx={62} ry={-18} spin={14} className="slot-side" />
        </div>
      </section>
      <Packs />
      <Reveal />
    </>
  );
}

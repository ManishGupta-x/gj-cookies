import Image from 'next/image';
import HeroStage from '@/components/HeroStage';
import Mascot from '@/components/Mascot';
import kitchen from '@/assets/hero-kitchen.jpg';
import Collection from '@/components/Collection';
import { SITE_URL } from '@/lib/site';

export const metadata = { alternates: { canonical: SITE_URL } };

const MARQUEE = ['No Maida', 'No Refined Sugar', 'No Preservatives', 'Pure Cow Ghee', 'Fresh Batches'];

const PROMISES = [
  ['01', 'One family recipe', 'Ours and only ours — mastered batch after batch in our own kitchen. Never outsourced.'],
  ['02', 'Nothing artificial', 'Whole wheat, jaggery, cow ghee, nuts and seeds. Every ingredient is one you can pronounce.'],
  ['03', 'Baked to order', "Boxes leave the Shimla bakehouse fresh. Worth serving family, or it doesn't ship."],
];

export default function Home() {
  return (
    <>
      <section className="hero4" aria-labelledby="hero-title">
        <div className="hero4-bg" aria-hidden="true">
          <Image src={kitchen} alt="" fill priority sizes="100vw" placeholder="blur" />
        </div>
        <div className="wrap hero4-grid">
          <div className="hero4-copy">
            <span className="stamp">★ Baked in Shimla, loved everywhere</span>
            <h1 id="hero-title">Seriously good <span className="line2">c<span className="o-perch">o<Mascot kind="perch" className="perch" /></span>okies.</span></h1>
            <p className="sub">
              No maida. No refined sugar. No preservatives. Just one family recipe and the good stuff — whole wheat,
              mountain jaggery, pure cow ghee.
            </p>
            <div className="hero4-ctas">
              <a className="btn btn-primary has-peek" href="#collection">
                Shop Cookies<span className="peek" aria-hidden="true"><span className="guy" /></span>
              </a>
              <a className="btn btn-ghost has-peek" href="#promise">
                Why We&apos;re Different<span className="peek" aria-hidden="true"><span className="guy" /></span>
              </a>
            </div>
          </div>
          <HeroStage />
        </div>
      </section>

      <div className="marquee4" aria-hidden="true">
        <div className="track">
          {[0, 1, 2, 3, 4, 5, 6, 7].flatMap((r) => MARQUEE.map((t) => <span key={`${r}-${t}`}>{t} <i>★</i></span>))}
        </div>
      </div>

      <section className="sec4" id="collection" aria-labelledby="collection-title">
        <div className="wrap">
          <div className="sec4-head" data-reveal>
            <h2 className="sec4-title" id="collection-title">Pick your <em>flavour.<Mascot kind="wave" className="hdr-peek" /></em></h2>
            <p className="sec4-lede">Eight recipes, one standard. Every box baked fresh after you order it.</p>
          </div>
          <Collection />
        </div>
      </section>

      <section className="sec4 promise4" id="promise" aria-labelledby="promise-title">
        <div className="wrap">
          <div className="sec4-head" data-reveal>
            <h2 className="sec4-title" id="promise-title">The promise.<Mascot kind="wave" className="hdr-peek" /></h2>
          </div>
          <div className="promise4-grid">
            {PROMISES.map(([n, h, p]) => (
              <div className="pcard4" key={n} data-reveal>
                <div className="big">{n}</div>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

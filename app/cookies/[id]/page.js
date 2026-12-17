import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AddToBox from '@/components/AddToBox';
import { BOX, DELIVERY_FEE, FREE_DELIVERY_AT, PRODUCTS, getProduct, inr } from '@/lib/products';
import { absolute, pageUrl } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => PRODUCTS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }) {
  const p = getProduct((await params).id);
  if (!p) return {};
  const url = pageUrl(`/cookies/${p.id}`);
  const description = `${p.tagline} ${inr(p.price)}. No maida, no refined sugar, no preservatives — baked fresh in Shimla.`;
  return {
    title: `${p.name} cookies`,
    description,
    alternates: { canonical: url },
    // A page-level openGraph replaces the inherited one, so the share image is restated here.
    openGraph: {
      title: `${p.name} cookies — GuptaJees Shimlawale`,
      description,
      url,
      images: [{ url: pageUrl('/opengraph-image.png'), width: 1200, height: 630, alt: 'GuptaJees Shimlawale — premium health cookies from Shimla' }],
    },
  };
}

const POINTS = ['No maida', 'No refined sugar', 'No preservatives', 'Pure cow ghee', 'Baked fresh after you order'];

export default async function ProductPage({ params }) {
  const p = getProduct((await params).id);
  if (!p) notFound();

  const i = PRODUCTS.indexOf(p);
  const others = [...PRODUCTS.slice(i + 1), ...PRODUCTS.slice(0, i)].slice(0, 4);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${p.name} cookies`,
    description: p.tagline,
    image: absolute(BOX.src),
    brand: { '@type': 'Brand', name: 'GuptaJees Shimlawale' },
    offers: {
      '@type': 'Offer',
      url: pageUrl(`/cookies/${p.id}`),
      priceCurrency: 'INR',
      price: String(p.price),
      availability: 'https://schema.org/InStock',
    },
  };

  return (
    <div className="page-shell">
      <p className="breadcrumb">
        <Link href="/#collection">Collection</Link> &nbsp;/&nbsp; {p.name}
      </p>

      <div className="pd">
        <div className="pd-stage" style={{ '--pa': p.accent }}>
          <Image src={BOX} alt={`${p.name} cookies box`} priority sizes="(max-width: 860px) 80vw, 460px" />
        </div>

        <div>
          {p.badge && <span className="pd-badge">{p.badge}</span>}
          <h1>{p.name}</h1>
          <p className="pd-tag">{p.tagline}</p>
          <div className="pd-price">{inr(p.price)}</div>
          <AddToBox p={p} />
          <ul className="pd-points">
            {POINTS.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <p className="pd-ship">
            Pan-India delivery in 2–5 days. <b>Free</b> on boxes of {inr(FREE_DELIVERY_AT)} and above, otherwise {inr(DELIVERY_FEE)}.
          </p>
        </div>
      </div>

      <section className="more" aria-labelledby="more-title">
        <h2 id="more-title">More <em>flavours.</em></h2>
        <div className="more-grid">
          {others.map((o) => (
            <Link className="more-card" key={o.id} href={`/cookies/${o.id}`} style={{ '--pa': o.accent }}>
              <div className="stage"><Image src={BOX} alt="" sizes="100px" /></div>
              <div className="info"><span>{o.name}</span><span>{inr(o.price)}</span></div>
            </Link>
          ))}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </div>
  );
}

import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <section className="sec dark" style={{ minHeight: '80svh', textAlign: 'center' }}>
      <div className="wrap">
        <h1 className="title huge" style={{ marginInline: 'auto' }}>That page <em>crumbled.</em></h1>
        <Link className="btn primary" href="/">Back to the bakery</Link>
      </div>
    </section>
  );
}

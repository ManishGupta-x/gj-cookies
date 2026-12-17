import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="page-shell">
      <div className="empty-state">
        <div className="glyph"><span className="gj-cookie gj-cookie--inline" aria-hidden="true" /></div>
        <h2>That page crumbled.</h2>
        <p>We couldn&apos;t find what you were looking for.</p>
        <Link className="btn btn-primary" href="/">Back to the bakehouse</Link>
      </div>
    </div>
  );
}

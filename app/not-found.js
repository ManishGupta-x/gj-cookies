import { META } from '@/lib/texts';
import Link from 'next/link';

export const metadata = { title: META.missing };

export default function NotFound() {
  return (
    <section className="sec dark" style={{ minHeight: '80svh', textAlign: 'center' }}>
      <div className="wrap">
        <h1 className="title huge" style={{ marginInline: 'auto' }}>{META.crumbled[0]} <em>{META.crumbled[1]}</em></h1>
        <Link className="btn primary" href="/">{META.back}</Link>
      </div>
    </section>
  );
}

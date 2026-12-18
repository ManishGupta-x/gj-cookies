import { FOOTER, NAV, SITE_NAME } from '@/lib/texts';
import Image from 'next/image';
import Link from 'next/link';
import { gjMark } from '@/lib/images';

// Kept minimal: who we are in one line, where to go next, and the copyright.
export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-row">
          <p className="footer-brand"><Image src={gjMark} alt="" className="brand-g" sizes="40px" /><span className="brand-name">{SITE_NAME}</span></p>
          <nav className="footer-links" aria-label="Footer">
            <Link href="/products">{NAV.cookies}</Link>
            <Link href="/products?mode=bulk">{NAV.business}</Link>
            <a href="#top">{NAV.top}</a>
          </nav>
        </div>
        <div className="footer-row footer-fine">
          <p>{FOOTER.line}</p>
          <p>© {new Date().getFullYear()} {FOOTER.rights}</p>
        </div>
      </div>
    </footer>
  );
}

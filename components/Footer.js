import Image from 'next/image';
import Link from 'next/link';
import logo from '@/assets/logo.png';

export default function Footer() {
  return (
    <footer className="footer4">
      <div className="wrap footer4-inner" data-reveal>
        <div>
          <Image className="brand-logo" src={logo} alt="Guptajees Shimla Wale" sizes="260px" />
          <div className="sub">Pure &amp; Authentic · Since Shimla</div>
        </div>
        <nav className="footer4-links" aria-label="Footer">
          <Link href="/#collection">Shop</Link>
          <Link href="/checkout">Checkout</Link>
          <Link href="/orders">My Orders</Link>
        </nav>
      </div>
      <div className="wrap base">
        © 2026 GuptaJees Shimlawale · Shimla, Himachal Pradesh ·{' '}
        <a href="https://dropmyorder.com" target="_blank" rel="noopener noreferrer">A DropMyOrder company</a>
      </div>
    </footer>
  );
}

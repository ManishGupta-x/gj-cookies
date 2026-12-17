'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useCart } from './CartProvider';
import useDialog from './useDialog';
import logo from '@/assets/logo.png';
import logoMark from '@/assets/logo-mark.png';

const LINKS = [
  ['/#collection', 'Shop'],
  ['/#promise', 'The Promise'],
  ['/orders', 'My Orders'],
  ['/checkout', 'Checkout'],
];

const stroke = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };

export default function Nav() {
  const pathname = usePathname();
  const { count, openDrawer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  const closeMenu = useCallback(() => setMenu(false), []);
  useDialog(menu, menuRef, closeMenu);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setMenu(false), [pathname]);

  const solid = scrolled || pathname !== '/';

  return (
    <>
      <header className={`nav${solid ? ' scrolled' : ''}`}>
        <div className="nav-inner">
          <button
            className="nav-icon-btn nav-menu-btn"
            onClick={() => setMenu(true)}
            aria-label="Open menu"
            aria-expanded={menu}
            aria-controls="mobile-menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true" {...stroke}><path d="M3 6h18M3 12h18M3 18h18" /></svg>
          </button>

          <Link className="nav-brand" href="/" aria-label="Guptajees Shimla Wale — home">
            <Image className="brand-logo" src={logo} alt="" priority sizes="160px" />
            <Image className="brand-mark" src={logoMark} alt="" priority sizes="40px" />
          </Link>

          <nav className="nav-links" aria-label="Primary">
            <Link href="/#collection">Shop</Link>
            <Link href="/#promise">The Promise</Link>
          </nav>

          <div className="nav-actions">
            <Link className="nav-icon-btn orders-link" href="/orders" aria-label="My orders" title="My orders">
              <svg width="17" height="17" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true" {...stroke}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" /></svg>
            </Link>
            <button
              className="nav-icon-btn"
              onClick={openDrawer}
              aria-label={count ? `Your box, ${count} ${count === 1 ? 'item' : 'items'}` : 'Your box'}
              aria-haspopup="dialog"
              title="Your box"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true" {...stroke}><path d="M5 8h14l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3L5 8z" /><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" /></svg>
              <span className={`cart-count${count > 0 ? ' show' : ''}`} aria-hidden="true">{count}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out menu (phones) */}
      <div className={`scrim${menu ? ' open' : ''}`} onClick={closeMenu} aria-hidden="true" />
      <div
        ref={menuRef}
        id="mobile-menu"
        className={`menu-panel${menu ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!menu}
        tabIndex={-1}
      >
        <div className="menu-head">
          <Image src={logo} alt="Guptajees Shimla Wale" sizes="140px" />
          <button className="nav-icon-btn" onClick={closeMenu} aria-label="Close menu">
            <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true" {...stroke}><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <nav className="menu-links" aria-label="Menu">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} onClick={closeMenu}>{label} <span aria-hidden="true">→</span></Link>
          ))}
        </nav>
        <div className="menu-foot">Pure &amp; Authentic · Since Shimla</div>
      </div>
    </>
  );
}

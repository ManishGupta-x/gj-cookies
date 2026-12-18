'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useOrder } from './OrderProvider';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import useDialog from './useDialog';
import { gjMark } from '@/lib/images';

const LINKS = [
  ['#story', 'Shimla'],
  ['/products', 'Our cookies'],
  ['#business', 'For business'],
  ['#order', 'Your order'],
];

const stroke = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };

export default function Nav() {
  const path = usePathname();
  const catalog = path === '/products';
  const { count } = useOrder();
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);
  const links = catalog ? [
    ['/', 'Home'],
    ['/#story', 'Shimla'],
    ['#top', 'Our cookies'],
    ['/products?mode=bulk', 'For business'],
  ] : LINKS;
  const navigation = links.map(([href, label]) => href.startsWith('#')
    ? <a key={href} href={href} onClick={closeMenu}>{label}</a>
    : <Link key={href} href={href} onClick={closeMenu}>{label}</Link>);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  useDialog(menu, menuRef, closeMenu);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.5);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [path]);

  return (
    <>
      <header className={`nav${catalog || scrolled ? ' solid' : ''}`}>
        <Link className="nav-brand" href={catalog ? '/' : '#top'} aria-label="GuptaJees Cookies home">
          <Image className="brand-g" src={gjMark} alt="" priority sizes="30px" />
          <span className="brand-name">GuptaJees</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {navigation}
        </nav>
        {catalog
          ? <a className="btn primary nav-cta" href="#summary" aria-label={count ? 'Your order (' + count + ')' : 'Your order'}>
              <span><span className="order-prefix">Your </span>order{count > 0 && ' (' + count + ')'}</span>
            </a>
          : <Link className="btn primary nav-cta" href="/products">Order now</Link>}
        <button className="nav-menu-btn" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu} aria-controls="menu">
          <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true" {...stroke}><path d="M3 7h18M3 12h18M3 17h18" /></svg>
        </button>
      </header>

      <div className={`scrim${menu ? ' open' : ''}`} onClick={closeMenu} aria-hidden="true" />
      <div ref={menuRef} id="menu" className={`menu${menu ? ' open' : ''}`} role="dialog" aria-modal="true" aria-label="Menu" inert={!menu} tabIndex={-1}>
        <button className="nav-menu-btn menu-close" onClick={closeMenu} aria-label="Close menu">
          <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true" {...stroke}><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <nav aria-label="Menu">
          {navigation}
        </nav>
      </div>
    </>
  );
}

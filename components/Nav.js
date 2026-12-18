'use client';

import { productsPath } from '@/lib/site';
import { BRAND, NAV, SITE_NAME } from '@/lib/texts';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useOrder } from './OrderProvider';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import useDialog from './useDialog';
import { gjMark } from '@/lib/images';

const LINKS = [
  ['/products', NAV.cookies],
  ['#business', NAV.business],
  ['#order', NAV.order],
];

const stroke = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };

function CoconutShell() {
  return (
    <svg className="coconut-shell" viewBox="0 0 360 250" fill="currentColor" aria-hidden="true">
      <path d="M9 82C8 175 88 243 183 243C276 243 348 173 351 82Z" />
      <ellipse cx="180" cy="82" rx="171" ry="78" stroke="white" strokeWidth="5" />
      <ellipse cx="180" cy="82" rx="154" ry="63" fill="white" />
      <g fill="white">
        <path d="M31 132Q52 187 115 213Q66 183 31 132M57 155Q78 192 135 211Q87 186 57 155M311 154Q279 206 223 223Q286 213 311 154" />
        <ellipse cx="196" cy="190" rx="10" ry="7" />
        <ellipse cx="222" cy="185" rx="9" ry="7" />
        <ellipse cx="212" cy="206" rx="9" ry="6" />
      </g>
    </svg>
  );
}

export default function Nav() {
  const path = usePathname();
  const catalog = path === '/products' || path.startsWith('/products/');
  const { count } = useOrder();
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);
  const links = catalog ? [
    ['/', NAV.home],
    ['/products', NAV.cookies],
    [productsPath(path.split('/')[2], true), NAV.business],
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
        <Link className="nav-brand" href={catalog ? '/' : '#top'} aria-label={SITE_NAME + ' ' + NAV.home}>
          {!catalog && <CoconutShell />}
          <Image className="brand-g" src={gjMark} alt="" priority sizes="30px" />
          <span className="brand-name">{BRAND}</span>
        </Link>
        <nav className="nav-links" aria-label={NAV.primary}>
          {navigation}
        </nav>
        {catalog
          ? <a className="btn primary nav-cta" href="#summary" aria-label={count ? NAV.order + ' (' + count + ')' : NAV.order}>
              <span><span className="order-full">{NAV.order}</span><span className="order-short">{NAV.orderShort}</span>{count > 0 && ' (' + count + ')'}</span>
            </a>
          : <Link className="btn primary nav-cta" href="/products">{NAV.orderNow}</Link>}
        <button className="nav-menu-btn" onClick={() => setMenu(true)} aria-label={NAV.open} aria-expanded={menu} aria-controls="menu">
          <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true" {...stroke}><path d="M3 7h18M3 12h18M3 17h18" /></svg>
        </button>
      </header>

      <div className={`scrim${menu ? ' open' : ''}`} onClick={closeMenu} aria-hidden="true" />
      <div ref={menuRef} id="menu" className={`menu${menu ? ' open' : ''}`} role="dialog" aria-modal="true" aria-label={NAV.menu} inert={!menu} tabIndex={-1}>
        <button className="nav-menu-btn menu-close" onClick={closeMenu} aria-label={NAV.close}>
          <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true" {...stroke}><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <nav aria-label={NAV.menu}>
          {navigation}
        </nav>
      </div>
    </>
  );
}

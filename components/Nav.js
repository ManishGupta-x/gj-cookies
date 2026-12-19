'use client';

import { productsPath } from '@/lib/site';
import { BRAND, HOME, NAV, SITE_NAME } from '@/lib/texts';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useOrder } from './OrderProvider';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import useDialog from './useDialog';
import { gjMark, shimlaSketch } from '@/lib/images';

const icons = {
  home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  cookies: 'M21.5 12a9.5 9.5 0 1 1-10-9.5A4 4 0 0 0 16 7a5 5 0 0 0 5.5 5ZM8 9h.1M12 13h.1M8 16h.1M16 16h.1',
  business: 'M4 11v10h16V11M2 9l2-6h16l2 6a3.34 3.34 0 0 1-6.67 0 3.34 3.34 0 0 1-6.66 0A3.34 3.34 0 0 1 2 9ZM9 21v-6h6v6',
  order: 'M5 7h14l1.5 14h-17ZM9 10V6a3 3 0 0 1 6 0v4',
};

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

function usePageWipe(catalog) {
  const router = useRouter();
  const wipe = useRef(null);
  const [pending, startTransition] = useTransition();

  // Cover the old page, then hold the curtain until Next commits the new route.
  function changePage(href) {
    if (catalog && href !== '/') return; // Product tabs animate in place.
    return event => {
      const panel = wipe.current;
      if (!panel.animate) return;
      event.preventDefault();
      if (pending) return;
      const from = catalog ? '-115%' : '115%';
      panel.dataset.from = from;
      startTransition(async () => {
        await panel.animate({ transform: [`translateY(${from})`, 'translateY(0)'] }, {
          duration: 280, easing: 'cubic-bezier(.55,0,.35,1)', fill: 'forwards',
        }).finished;
        startTransition(() => router.push(href));
      });
    };
  }

  useEffect(() => {
    const panel = wipe.current;
    if (pending || !panel.dataset.from) return;
    const to = panel.dataset.from === '115%' ? '-115%' : '115%';
    delete panel.dataset.from;
    panel.getAnimations().forEach(animation => animation.cancel());
    panel.animate({ transform: ['translateY(0)', `translateY(${to})`] }, {
      duration: 410, easing: 'cubic-bezier(.65,0,.15,1)',
    });
  }, [pending]);

  return { wipe, changePage };
}

export default function Nav() {
  const path = usePathname();
  const catalog = path === '/products' || path.startsWith('/products/');
  const { count } = useOrder();
  const { wipe, changePage } = usePageWipe(catalog);
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);
  const arrival = useRef(null);
  useEffect(() => () => arrival.current?.disconnect(), [path]);

  function showOrder(event) {
    closeMenu();
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const form = document.querySelector('.enquiry');
    if (!form || !form.animate) return;
    arrival.current?.disconnect();
    arrival.current = new IntersectionObserver(([entry], observer) => {
      if (entry.intersectionRatio < .12) return;
      observer.disconnect();
      form.animate({ translate: ['0 18px', '0 0'], opacity: [.65, 1] },
        { duration: 420, easing: 'cubic-bezier(.18,.8,.3,1)' });
    }, { threshold: .12 });
    arrival.current.observe(form);
  }

  const links = [
    ['home', catalog ? '/' : '#top'],
    ['cookies', '/products'],
    ['business', catalog ? productsPath(path.split('/')[2], true) : '#business'],
    ['order', catalog ? '#summary' : '#order'],
  ];
  function navLink([id, href], mobile = false) {
    const order = id === 'order';
    const content = mobile ? (
      <>
        <svg width="23" height="23" viewBox="0 0 24 24" strokeWidth="1.9" aria-hidden="true" {...stroke}><path d={icons[id]} /></svg>
        <span>{NAV[id]}{order && count > 0 && ' (' + count + ')'}</span>
        <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="2.3" aria-hidden="true" {...stroke}><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
      </>
    ) : NAV[id];
    const props = { href, className: mobile && order ? 'btn primary' : undefined };
    return href.startsWith('#')
      ? <a key={id} {...props} onClick={id === 'home' ? closeMenu : showOrder}>{content}</a>
      : <Link key={id} {...props} onClick={closeMenu} onNavigate={changePage(href)}>{content}</Link>;
  }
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
      <div className="page-wipe" ref={wipe} aria-hidden="true"><span>{BRAND}</span></div>
      <header className={`nav${catalog || scrolled ? ' solid' : ''}`}>
        <Link className="nav-brand" href={catalog ? '/' : '#top'} onNavigate={catalog ? changePage('/') : undefined} aria-label={SITE_NAME + ' ' + NAV.home}>
          {!catalog && <CoconutShell />}
          <Image className="brand-g" src={gjMark} alt="" priority sizes="30px" />
          <span className="brand-name">{BRAND}</span>
        </Link>
        <nav className="nav-links" aria-label={NAV.primary}>
          {links.filter(([id]) => id !== (catalog ? 'order' : 'home')).map(link => navLink(link))}
        </nav>
        {catalog
          ? <a className="btn primary nav-cta" href="#summary" onClick={showOrder} aria-label={count ? NAV.order + ' (' + count + ')' : NAV.order}>
              <span><span className="order-full">{NAV.order}</span><span className="order-short">{NAV.orderShort}</span>{count > 0 && ' (' + count + ')'}</span>
            </a>
          : <Link className="btn primary nav-cta" href="/products" onNavigate={changePage('/products')}>{NAV.orderNow}</Link>}
        <button className="nav-menu-btn" onClick={() => setMenu(true)} aria-label={NAV.open} aria-expanded={menu} aria-controls="menu">
          <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true" {...stroke}><path d="M3 7h18M3 12h18M3 17h18" /></svg>
        </button>
      </header>

      <div className={`scrim${menu ? ' open' : ''}`} onClick={closeMenu} aria-hidden="true" />
      <div ref={menuRef} id="menu" className={`menu${menu ? ' open' : ''}`} role="dialog" aria-modal="true" aria-label={NAV.menu} inert={!menu} tabIndex={-1}>
        <div className="menu-head">
          <div className="nav-brand">
            <Image className="brand-g" src={gjMark} alt="" sizes="30px" />
            <span className="brand-name">{BRAND}</span>
          </div>
          <button className="btn ghost menu-close" onClick={closeMenu} aria-label={NAV.close}>
            <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true" {...stroke}><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <nav aria-label={NAV.menu}>
          {links.map(link => navLink(link, true))}
        </nav>
        <div className="menu-hills" aria-hidden="true">
          <p>{HOME.baked[0]} <em>{HOME.baked[1]}</em></p>
          <Image src={shimlaSketch} alt="" />
        </div>
      </div>
    </>
  );
}

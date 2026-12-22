'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { useHash } from '@/lib/store';
import { Icon } from './Icon';

const NAV: [string, string][] = [['/', 'Films'], ['/browse', 'Browse'], ['/upcoming', 'Upcoming'], ['/room', 'Watch together'], ['/list', 'My list']];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const hash = useHash();
  // The menu belongs to the page it was opened on, so moving to another page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const asked = path === '/search' ? hash || '' : '';
  const here = (to: string) => (to === '/' ? path === '/' : path.startsWith(to));
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top"><div className="wrap">
        <Link className="wordmark" href="/">Reel<span>Room</span></Link>
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpenOn(open ? null : path)}><Icon name={open ? 'close' : 'menu'} /><span className="sr">Menu</span></button>
        <nav id="main-nav" aria-label="Main" data-open={open}>{NAV.map(([to, label]) => here(to)
          ? <Link key={to} href={to} aria-current="page">{label}</Link> : <Link key={to} href={to}>{label}</Link>)}</nav>
        <form className="find" role="search" onSubmit={(e) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get('q')).trim(); if (q) { const h = '#' + encodeURIComponent(q); if (path === '/search') window.location.hash = h; else router.push('/search' + h); } }}>
          <Icon name="search" /><input key={asked} name="q" type="search" defaultValue={asked} placeholder="Title, director or star" aria-label="Search films" enterKeyHint="search" />
        </form>
      </div></header>
      {children}
      <footer className="foot"><div className="wrap">
        <img src="/black-ninja.svg" alt="" width={37} height={40} />
        <p>&copy; Masked Group 2026. All rights reserved.</p>
        <p>Full films are in the public domain in the United States and stream from the Internet Archive. Other countries may differ. Trailers play from YouTube, posters of modern films come from TMDB, and Upcoming links to the film sites that wrote each story. The catalogue of every film comes from Wikidata (CC0).</p>
        <p className="foot-links"><Link href="/browse">Browse</Link> · <Link href="/catalogue">Every film ever released</Link> · <Link href="/upcoming">Upcoming</Link> · <a href="/sitemap.xml">Sitemap</a></p>
      </div></footer>
    </>
  );
}

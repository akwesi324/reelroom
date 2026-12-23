'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { MaskedGate, maskedMe, maskedSignOut, type MaskedUser } from './MaskedGate';
import { startGuide } from '@/lib/masked-guide';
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
  // The front page is open to everyone, and so is a watch room someone sent you (/room#CODE). Everything else needs an account.
  const open_ = path === '/' || (path === '/room' && !!hash);
  // Remembered for this tab only, so pages show at once while the server confirms the sign-in in the background.
  const [user, setUser] = useState<MaskedUser | null>(null);
  useLayoutEffect(() => { try { const u = JSON.parse(sessionStorage.getItem('mg-user') || 'null'); if (u) setUser(u); } catch { /* storage off */ } }, []);
  useEffect(() => {
    const f = () => maskedMe().then((u) => { setUser(u); try { if (u) sessionStorage.setItem('mg-user', JSON.stringify(u)); else sessionStorage.removeItem('mg-user'); } catch { /* storage off */ } });
    f(); addEventListener('masked-auth', f); return () => removeEventListener('masked-auth', f);
  }, []);
  // Masked Group starting guide: once per account on this device, after signing in.
  const guide = useCallback((force = false) => {
    if (!user) return;
    startGuide({ id: `reelroom:${user.id}`, accent: '#e0303f', force, steps: [
      { title: `Welcome, ${user.username}`, body: 'ReelRoom streams classic films that are free and in the public domain, and lets you watch them together with friends.' },
      { title: 'Films', body: 'A feature for today, Surprise me, and films by genre.', target: '#main-nav a[href="/"]' },
      { title: 'Browse', body: 'Filter by director, kind of film and decade, or show only the films that are free to watch.', target: '#main-nav a[href="/browse"]' },
      { title: 'Upcoming', body: 'New trailers, news and release dates, gathered every hour from the film press.', target: '#main-nav a[href="/upcoming"]' },
      { title: 'Watch together', body: 'Open a room and send friends the link: the film plays in step for everyone. Friends with the link can join without an account.', target: '#main-nav a[href="/room"]' },
      { title: 'My list', body: 'Films you save, with your ratings and notes.', target: '#main-nav a[href="/list"]' },
      { title: 'Search', body: 'Find any of more than 360,000 films by title, director or star. Guide and Sign out are at the bottom of every page.', target: 'header.top .find' },
    ] });
  }, [user]);
  useEffect(() => { const t = setTimeout(() => guide(), 700); return () => clearTimeout(t); }, [guide]);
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
      {open_ || user ? children : <MaskedGate app="ReelRoom" line="Sign in to browse, watch and keep your list. A watch room a friend sent you opens without an account." accent="#e0303f" open={[{ label: 'Today’s films', href: '/' }]}>{() => children}</MaskedGate>}
      <footer className="foot"><div className="wrap">
        <img src="/black-ninja.svg" alt="" width={37} height={40} />
        <p>&copy; Masked Group 2026. All rights reserved.</p>
        <p>Full films are in the public domain in the United States and stream from the Internet Archive. Other countries may differ. Trailers play from YouTube, posters of modern films come from TMDB, and Upcoming links to the film sites that wrote each story. The catalogue of every film comes from Wikidata (CC0).</p>
        <p className="foot-links"><Link href="/browse">Browse</Link> · <Link href="/catalogue">Every film ever released</Link> · <Link href="/upcoming">Upcoming</Link> · <a href="/sitemap.xml">Sitemap</a></p>
        {user && <p className="foot-links">Signed in as {user.username} · <button type="button" className="linkish" data-guide-replay onClick={() => guide(true)}>Guide</button> · <button type="button" className="linkish" onClick={() => maskedSignOut()}>Sign out</button></p>}
      </div></footer>
    </>
  );
}

'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { films, facts, type Film } from '@/lib/films';
import Stage from './Stage';

export function Icon({ name }: { name: 'search' | 'play' | 'pause' | 'people' | 'save' | 'saved' | 'sound' | 'mute' | 'full' }) {
  const d: Record<string, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    play: <path d="M7 4.500v15l12-7.500Z" fill="currentColor" />,
    pause: <path d="M8 5v14M16 5v14" strokeWidth="4" />,
    people: <><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.200 2.600 3.500 5.500" /></>,
    save: <path d="M6 3h12v18l-6-4.500L6 21Z" />,
    saved: <path d="M6 3h12v18l-6-4.500L6 21Z" fill="currentColor" />,
    sound: <path d="M4 9v6h4l5 4V5L8 9ZM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12" />,
    mute: <path d="M4 9v6h4l5 4V5L8 9ZM17 9.500l5 5M22 9.500l-5 5" />,
    full: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  };
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{d[name]}</svg>;
}

/* What this person has saved and how far they got, kept in their own browser. */
interface Kept { list: string[]; at: Record<string, number> }
const KEY = 'reelroom';
const NOTHING: Kept = { list: [], at: {} };
let cache: Kept | null = null;
const listeners = new Set<() => void>();
function kept(): Kept {
  if (cache) return cache;
  try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); cache = { list: v.list || [], at: v.at || {} }; } catch { cache = NOTHING; }
  return cache!;
}
function keep(next: Kept) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* it simply is not remembered */ }
  listeners.forEach((f) => f());
}
export const useKept = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, kept, () => NOTHING);
export const toggleList = (slug: string) => { const k = kept(); keep({ ...k, list: k.list.includes(slug) ? k.list.filter((s) => s !== slug) : [slug, ...k.list] }); };
export const keepPlace = (slug: string, at: number) => { const k = kept(); keep({ ...k, at: { ...k.at, [slug]: at } }); };
export const placeIn = (slug: string) => kept().at[slug] || 0;

/** What follows the "#" in the address, or null until the browser has it. It never leaves the browser. */
const onHash = (f: () => void) => { addEventListener('hashchange', f); addEventListener('popstate', f); return () => { removeEventListener('hashchange', f); removeEventListener('popstate', f); }; };
const readHash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
export const useHash = () => useSyncExternalStore<string | null>(onHash, readHash, () => null);

export function Poster({ film, eager }: { film: Film; eager?: boolean }) {
  const at = useKept().at[film.slug];
  return (
    <span className="poster" style={{ display: 'block' }}>
            <img src={film.poster} alt="" loading={eager ? 'eager' : 'lazy'} width={300} height={450} />
      {at > 30 && <span className="bar"><i style={{ width: `${Math.min(100, (at / (film.minutes * 60)) * 100)}%` }} /></span>}
    </span>
  );
}

export const FilmCard = ({ film }: { film: Film }) => (
  <li><Link className="film" href={`/film/${film.slug}`}><Poster film={film} /><b>{film.title}</b><span className="dim">{facts(film)}</span></Link></li>
);
export const Shelf = ({ list }: { list: Film[] }) => <ul className="shelf">{list.map((f) => <FilmCard key={f.slug} film={f} />)}</ul>;

export function SaveButton({ slug }: { slug: string }) {
  const on = useKept().list.includes(slug);
  return <button type="button" className="btn line" aria-pressed={on} onClick={() => toggleList(slug)}><Icon name={on ? 'saved' : 'save'} />{on ? 'On my list' : 'Add to my list'}</button>;
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const hash = useHash();
  const asked = path === '/search' ? hash || '' : '';
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top"><div className="wrap">
        <Link className="wordmark" href="/">Reel<span>Room</span></Link>
        <nav aria-label="Main">{[['/', 'Films'], ['/upcoming', 'Upcoming'], ['/room', 'Watch together'], ['/list', 'My list']].map(([to, label]) => path === to ? <a key={to} href={to} aria-current="page">{label}</a> : <Link key={to} href={to}>{label}</Link>)}</nav>
        <form className="find" role="search" onSubmit={(e) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get('q')).trim(); if (q) { const h = '#' + encodeURIComponent(q); if (path === '/search') window.location.hash = h; else router.push('/search' + h); } }}>
          <Icon name="search" /><input key={asked} name="q" type="search" defaultValue={asked} placeholder="Title, director or star" aria-label="Search films" enterKeyHint="search" />
        </form>
      </div></header>
      {children}
      <footer className="foot"><div className="wrap">
                <img src="/black-ninja.svg" alt="" width={37} height={40} />
        <p>&copy; Masked Group 2026. All rights reserved.</p>
        <p>Full films are in the public domain in the United States and stream from the Internet Archive. Other countries may differ. Trailers play from YouTube, and posters of modern films come from TMDB.</p>
      </div></footer>
    </>
  );
}

const ERAS: [string, (f: Film) => boolean][] = [['All', () => true], ['Silent', (f) => f.year < 1930], ['Golden age', (f) => f.year >= 1930 && f.year < 1950], ['After dark', (f) => f.genres.some((g) => /Horror|Noir|Thriller/.test(g))], ['Comedy', (f) => f.genres.includes('Comedy')]];
export function Home({ feature }: { feature: Film }) {
  const [era, setEra] = useState('All');
  const k = useKept();
  const full = films.filter((f) => f.video), going = Object.keys(k.at).filter((s) => k.at[s] > 30).map((s) => films.find((f) => f.slug === s)!).filter((f) => f && k.at[f.slug] < f.minutes * 57);
  return (
    <main id="main" tabIndex={-1}>
      <section className="tonight"><div className="wrap">
        <div><p>Tonight&rsquo;s feature, free and in full</p><h1>{feature.title}</h1><p className="lead">{feature.about}</p>
          <div className="actions"><Link className="btn" href={`/film/${feature.slug}`}><Icon name="play" />Watch now</Link><Link className="btn line" href={`/room#${feature.slug}`}><Icon name="people" />Watch with friends</Link></div></div>
        <Poster film={feature} eager />
      </div><span className="beam" aria-hidden="true" /><Stage className="reel" /></section>
      <div className="wrap" style={{ paddingBottom: 90 }}>
        {going.length > 0 && <section className="section"><h2>Carry on watching</h2><Shelf list={going} /></section>}
        <section className="section"><h2>Full films, free to watch</h2><p className="lead">Classics whose copyright has ended, so anyone may watch and share them.</p>
          <div className="filters" role="group" aria-label="Show">{ERAS.filter(([, t]) => full.some(t)).map(([n]) => <button key={n} type="button" aria-pressed={era === n} onClick={() => setEra(n)}>{n}</button>)}</div>
          <Shelf list={full.filter(ERAS.find(([n]) => n === era)![1])} /></section>
        <section className="section"><h2>Modern favourites</h2><p className="lead">Watch the trailer here, then find the film wherever you stream or rent.</p><Shelf list={films.filter((f) => !f.video)} /></section>
      </div>
    </main>
  );
}

export function MyList() {
  const k = useKept();
  const list = k.list.map((s) => films.find((f) => f.slug === s)!).filter(Boolean);
  return <main id="main" tabIndex={-1} className="wrap page"><h1 style={{ fontSize: 64 }}>My list</h1><p className="lead">Kept in this browser only.</p>
    {list.length ? <Shelf list={list} /> : <div className="empty"><p>Nothing here yet. Add a film from its page and it will wait for you here.</p><Link className="btn" href="/">Browse films</Link></div>}</main>;
}

export function Search() {
  const q = useHash();
  const words = (q || '').toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length ? films.filter((f) => { const t = [f.title, f.director, f.year, ...f.cast, ...f.genres].join(' ').toLowerCase(); return words.every((w) => t.includes(w)); }) : [];
  return <main id="main" tabIndex={-1} className="wrap page"><h1 style={{ fontSize: 64 }}>Search</h1>
    {q === null ? null : found.length ? <><p className="lead" role="status">{found.length} film{found.length === 1 ? '' : 's'} for &ldquo;{q}&rdquo;</p><Shelf list={found} /></>
      : <div className="empty"><p role="status">{q ? <>Nothing found for &ldquo;{q}&rdquo;. Try a director such as Keaton, a year, or a kind of film such as horror.</> : 'Type a title, director or star above.'}</p><Link className="btn" href="/">Browse films</Link></div>}</main>;
}

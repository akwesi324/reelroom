'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Shelf } from '@/components/cards';
import { decadeOf, decades, genres, LENGTHS } from '@/lib/catalog';
import { films } from '@/lib/films';
import { useHash, useKept } from '@/lib/store';

type Sort = 'year-new' | 'year-old' | 'title' | 'short' | 'stars';
interface Pick { kind: 'all' | 'free' | 'trailer'; genre: string; decade: string; length: string; sort: Sort; hide: boolean }
const START: Pick = { kind: 'all', genre: '', decade: '', length: '', sort: 'year-old', hide: false };

/** Every film, narrowed by kind, genre, decade and length. The choice lives in the address, so it can be shared. */
export function Browse() {
  const hash = useHash();
  const k = useKept();
  const [p, setP] = useState<Pick>(START);
  useEffect(() => { if (hash === null) return; const q = new URLSearchParams(hash); setP({ ...START, ...Object.fromEntries([...q].filter(([key]) => key in START)), hide: q.get('hide') === '1' } as Pick); }, [hash]);
  const set = (next: Partial<Pick>) => {
    const v = { ...p, ...next }; setP(v);
    const q = new URLSearchParams(Object.entries(v).filter(([key, val]) => val && val !== (START as unknown as Record<string, unknown>)[key]).map(([key, val]) => [key, val === true ? '1' : String(val)]));
    history.replaceState(null, '', q.size ? `#${q}` : location.pathname);
  };
  const list = useMemo(() => {
    const out = films.filter((f) => (p.kind === 'all' || (p.kind === 'free') === !!f.video)
      && (!p.genre || f.genres.includes(p.genre)) && (!p.decade || decadeOf(f) === Number(p.decade))
      && (!p.length || LENGTHS.find((l) => l.id === p.length)!.test(f)) && (!p.hide || !k.watched[f.slug]));
    const by: Record<Sort, (a: typeof films[number], b: typeof films[number]) => number> = {
      'year-old': (a, b) => a.year - b.year, 'year-new': (a, b) => b.year - a.year, title: (a, b) => a.title.replace(/^The /, '').localeCompare(b.title.replace(/^The /, '')),
      short: (a, b) => a.minutes - b.minutes, stars: (a, b) => (k.stars[b.slug] || 0) - (k.stars[a.slug] || 0) || a.year - b.year,
    };
    return out.sort(by[p.sort]);
  }, [p, k]);
  const select = (label: string, value: string, on: (v: string) => void, options: [string, string][]) => (
    <label className="field">{label}<select value={value} onChange={(e) => on(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
  );
  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <h1 style={{ fontSize: 64 }}>Browse</h1>
      <p className="lead">All {films.length} films. Narrow them down, and the address keeps your choice so you can share it. Looking for something else? <Link href="/catalogue">Search every film ever released</Link>.</p>
      <div className="browse-bar">
        <div className="filters" role="group" aria-label="Kind">{([['all', 'Everything'], ['free', 'Free to watch'], ['trailer', 'Trailers only']] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={p.kind === v} onClick={() => set({ kind: v })}>{l}</button>)}</div>
        <div className="selects">
          {select('Kind of film', p.genre, (v) => set({ genre: v }), [['', 'Any'], ...genres.map((g) => [g.name, g.name] as [string, string])])}
          {select('Decade', p.decade, (v) => set({ decade: v }), [['', 'Any'], ...decades.map((d) => [String(d), `${d}s`] as [string, string])])}
          {select('Length', p.length, (v) => set({ length: v }), [['', 'Any'], ...LENGTHS.map((l) => [l.id, l.label] as [string, string])])}
          {select('Sort by', p.sort, (v) => set({ sort: v as Sort }), [['year-old', 'Oldest first'], ['year-new', 'Newest first'], ['title', 'Title'], ['short', 'Shortest first'], ['stars', 'My stars']])}
          <label className="tick"><input type="checkbox" checked={p.hide} onChange={(e) => set({ hide: e.target.checked })} /> Hide films I&rsquo;ve watched</label>
        </div>
      </div>
      <p role="status" className="dim">{list.length} film{list.length === 1 ? '' : 's'}</p>
      {list.length ? <Shelf list={list} /> : <div className="empty"><p>Nothing matches all of that. Try loosening one of the choices.</p><button type="button" className="btn" onClick={() => set(START)}>Clear the choices</button></div>}
    </main>
  );
}

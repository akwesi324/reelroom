'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { films } from '@/lib/films';
import type { CatalogueFilm } from './index';

const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const ours = new Map(films.map((f) => [`${fold(f.title)}|${f.year}`, f.slug]));
const when = (d: string) => (d.endsWith('-01-01') ? d.slice(0, 4) : new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }));

function Row({ f }: { f: CatalogueFilm }) {
  const slug = ours.get(`${fold(f.title)}|${f.date.slice(0, 4)}`);
  return (
    <li>
      <span className="cat-title">{slug ? <Link href={`/film/${slug}`}>{f.title}</Link> : f.title}</span>
      <time dateTime={f.date} className="dim">{when(f.date)}</time>
      <span className="cat-links">
        {slug && <Link className="tag" href={`/film/${slug}`}>On ReelRoom</Link>}
        <a href={`https://www.wikidata.org/wiki/${f.wikidata}`} target="_blank" rel="noopener noreferrer">Wikidata<span className="sr"> (opens a new tab)</span></a>
        {f.imdb && <a href={`https://www.imdb.com/title/${f.imdb}/`} target="_blank" rel="noopener noreferrer">IMDb<span className="sr"> (opens a new tab)</span></a>}
      </span>
    </li>
  );
}

/** Search every released film. Results come from this site's own copy of the catalogue, never a third party. */
export function Catalogue() {
  const [q, setQ] = useState(''), [year, setYear] = useState('');
  const [res, setRes] = useState<{ total: number; films: CatalogueFilm[]; size?: number } | null>(null);
  const [today, setToday] = useState<CatalogueFilm[]>([]);
  const [size, setSize] = useState(0), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const asked = useRef(0);
  useEffect(() => {
    const md = new Date().toISOString().slice(5, 10);
    fetch(`/api/catalogue?day=${md}`).then((r) => r.json()).then((d) => { setToday(d.films || []); setSize(d.size || 0); }).catch(() => {});
  }, []);

  const run = async (offset = 0) => {
    if (!q.trim() && !year) return;
    const n = ++asked.current; setBusy(true); setErr('');
    try {
      const r = await fetch(`/api/catalogue?${new URLSearchParams({ q: q.trim(), ...(year ? { year } : {}), offset: String(offset) })}`);
      const d = await r.json();
      if (n !== asked.current) return;
      if (!r.ok) throw new Error(d.error);
      setRes((old) => (offset && old ? { ...d, films: [...old.films, ...d.films] } : d));
    } catch (e) { if (n === asked.current) setErr(e instanceof Error && e.message ? e.message : 'The catalogue is not answering. Try again in a moment.'); }
    finally { if (n === asked.current) setBusy(false); }
  };

  return (
    <>
      <form className="cat-form" role="search" onSubmit={(e) => { e.preventDefault(); run(0); }}>
        <label className="field">Title<input value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder="Any film, from the 1870s to this month" /></label>
        <label className="field year">Year<input value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="Any" /></label>
        <button className="btn" disabled={busy}><Icon name="search" />{busy ? 'Searching…' : 'Search'}</button>
      </form>
      {err && <p className="note" role="alert">{err}</p>}
      {res && <section aria-live="polite">
        <p className="dim" role="status">{res.total ? `${res.total.toLocaleString('en-GB')} film${res.total === 1 ? '' : 's'}` : 'No films match that. Try fewer words, or drop the year.'}</p>
        {res.films.length > 0 && <ul className="cat-list">{res.films.map((f) => <Row key={f.wikidata} f={f} />)}</ul>}
        {res.films.length < res.total && <button type="button" className="btn line" disabled={busy} onClick={() => run(res.films.length)}>Show more</button>}
      </section>}
      {today.length > 0 && <section className="section"><h2>Released on this day</h2><p className="lead">Films first released on {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}, across the years.</p>
        <ul className="cat-list">{today.map((f) => <Row key={f.wikidata} f={f} />)}</ul></section>}
      <p className="dim small">{size ? `${size.toLocaleString('en-GB')} films` : 'Every film'} with a recorded release date, from <a href="https://www.wikidata.org/" target="_blank" rel="noopener noreferrer">Wikidata</a>, free to use under CC0. It lists titles and dates only, and grows as people add films to Wikidata.</p>
    </>
  );
}

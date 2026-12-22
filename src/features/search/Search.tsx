'use client';

import Link from 'next/link';
import { Shelf } from '@/components/cards';
import { directors } from '@/lib/catalog';
import { films } from '@/lib/films';
import { useHash } from '@/lib/store';

/** Plain, forgiving search: every word must match somewhere in the title, people, year, genres or story. Accents are ignored. */
const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

export function Search() {
  const q = useHash();
  const words = fold(q || '').split(/\s+/).filter(Boolean);
  const found = words.length ? films.filter((f) => { const t = fold([f.title, f.director, f.year, ...f.cast, ...f.genres, f.about].join(' ')); return words.every((w) => t.includes(w)); }) : [];
  const people = words.length ? directors.filter((d) => words.every((w) => fold(d.name).includes(w))) : [];
  return (
    <main id="main" tabIndex={-1} className="wrap page"><h1 style={{ fontSize: 64 }}>Search</h1>
      {q === null ? null : found.length ? <>
        <p className="lead" role="status">{found.length} film{found.length === 1 ? '' : 's'} for &ldquo;{q}&rdquo;</p>
        {people.length > 0 && <p className="dim">Directors: {people.map((d, i) => <span key={d.slug}>{i ? ', ' : ''}<Link href={`/director/${d.slug}`}>{d.name}</Link></span>)}</p>}
        <Shelf list={found} /></>
        : <div className="empty"><p role="status">{q ? <>Nothing found for &ldquo;{q}&rdquo;. Try a director such as Keaton, a year, or a kind of film such as horror.</> : 'Type a title, director or star above.'}</p><Link className="btn" href="/browse">Browse ReelRoom</Link> <Link className="btn line" href={`/catalogue`}>Search every film ever released</Link></div>}
    </main>
  );
}

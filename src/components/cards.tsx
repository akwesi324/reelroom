'use client';

import Link from 'next/link';
import { facts, type Film } from '@/lib/films';
import { toggleList, useKept } from '@/lib/store';
import { Icon } from './Icon';

export function Poster({ film, eager }: { film: Film; eager?: boolean }) {
  const k = useKept(), at = k.at[film.slug];
  return (
    <span className="poster" style={{ display: 'block' }}>
      <img src={film.poster} alt="" loading={eager ? 'eager' : 'lazy'} width={300} height={450} />
      {k.watched[film.slug] ? <span className="seen" title="Watched"><Icon name="check" /></span> : null}
      {!k.watched[film.slug] && at > 30 && <span className="bar"><i style={{ width: `${Math.min(100, (at / (film.minutes * 60)) * 100)}%` }} /></span>}
    </span>
  );
}

export function FilmCard({ film }: { film: Film }) {
  const stars = useKept().stars[film.slug];
  return (
    <li><Link className="film" href={`/film/${film.slug}`}><Poster film={film} /><b>{film.title}</b>
      <span className="dim">{facts(film)}{film.video ? ' · Free' : ''}{stars ? ` · ${'★'.repeat(stars)}` : ''}</span></Link></li>
  );
}
export const Shelf = ({ list }: { list: Film[] }) => <ul className="shelf">{list.map((f) => <FilmCard key={f.slug} film={f} />)}</ul>;

export function SaveButton({ slug }: { slug: string }) {
  const on = useKept().list.includes(slug);
  return <button type="button" className="btn line" aria-pressed={on} onClick={() => toggleList(slug)}><Icon name={on ? 'saved' : 'save'} />{on ? 'On my list' : 'Add to my list'}</button>;
}

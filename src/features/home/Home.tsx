'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { Poster, Shelf } from '@/components/cards';
import Stage from '@/components/Stage';
import { genres } from '@/lib/catalog';
import { films, type Film } from '@/lib/films';
import { useKept } from '@/lib/store';

const ERAS: [string, (f: Film) => boolean][] = [['All', () => true], ['Silent', (f) => f.year < 1930], ['Golden age', (f) => f.year >= 1930 && f.year < 1950], ['After dark', (f) => f.genres.some((g) => /Horror|Noir|Thriller/.test(g))], ['Comedy', (f) => f.genres.includes('Comedy')]];

/** A random free film, never the one shown above it. */
export function SurpriseButton({ not }: { not?: string }) {
  const router = useRouter();
  const pick = () => { const free = films.filter((f) => f.video && f.slug !== not); router.push(`/film/${free[Math.floor(Math.random() * free.length)].slug}`); };
  return <button type="button" className="btn line" onClick={pick}><Icon name="shuffle" />Surprise me</button>;
}

export function Home({ feature }: { feature: Film }) {
  const [era, setEra] = useState('All');
  const k = useKept();
  const full = films.filter((f) => f.video);
  const going = Object.keys(k.at).filter((s) => k.at[s] > 30 && !k.watched[s]).map((s) => films.find((f) => f.slug === s)!).filter((f) => f && k.at[f.slug] < f.minutes * 57);
  const saved = k.list.map((s) => films.find((f) => f.slug === s)!).filter(Boolean).slice(0, 6);
  return (
    <main id="main" tabIndex={-1}>
      <section className="tonight"><div className="wrap">
        <div><p>Today&rsquo;s feature, free and in full</p><h1>{feature.title}</h1><p className="lead">{feature.about}</p>
          <div className="actions"><Link className="btn" href={`/film/${feature.slug}`}><Icon name="play" />Watch now</Link><Link className="btn line" href={`/room#${feature.slug}`}><Icon name="people" />Watch with friends</Link><SurpriseButton not={feature.slug} /></div></div>
        <Poster film={feature} eager />
      </div><span className="beam" aria-hidden="true" /><Stage className="reel" /></section>
      <div className="wrap" style={{ paddingBottom: 90 }}>
        {going.length > 0 && <section className="section"><h2>Carry on watching</h2><Shelf list={going} /></section>}
        {saved.length > 0 && <section className="section"><div className="head"><h2>From my list</h2><Link className="more" href="/list">See all</Link></div><Shelf list={saved} /></section>}
        <section className="section"><h2>Full films, free to watch</h2><p className="lead">Classics whose copyright has ended, so anyone may watch and share them.</p>
          <div className="filters" role="group" aria-label="Show">{ERAS.filter(([, t]) => full.some(t)).map(([n]) => <button key={n} type="button" aria-pressed={era === n} onClick={() => setEra(n)}>{n}</button>)}</div>
          <Shelf list={full.filter(ERAS.find(([n]) => n === era)![1])} /></section>
        <section className="section"><h2>Modern favourites</h2><p className="lead">Watch the trailer here, then find the film wherever you stream or rent.</p><Shelf list={films.filter((f) => !f.video)} /></section>
        <section className="section"><h2>Browse by kind of film</h2>
          <ul className="chips">{genres.map((g) => <li key={g.slug}><Link href={`/genre/${g.slug}`}>{g.name}<span className="dim"> {g.films.length}</span></Link></li>)}</ul></section>
      </div>
    </main>
  );
}

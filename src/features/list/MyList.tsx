'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Shelf } from '@/components/cards';
import { films } from '@/lib/films';
import { exportKept, importKept, toggleTrailer, useKept } from '@/lib/store';

type Tab = 'saved' | 'watched' | 'rated' | 'trailers';

export function MyList() {
  const k = useKept();
  const [tab, setTab] = useState<Tab>('saved');
  const [said, setSaid] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const bySlug = (s: string) => films.find((f) => f.slug === s);
  const lists = {
    saved: k.list.map(bySlug).filter(Boolean),
    watched: Object.entries(k.watched).sort((a, b) => b[1] - a[1]).map(([s]) => bySlug(s)).filter(Boolean),
    rated: Object.entries(k.stars).sort((a, b) => b[1] - a[1]).map(([s]) => bySlug(s)).filter(Boolean),
  } as Record<Exclude<Tab, 'trailers'>, typeof films>;
  const tabs: [Tab, string, number][] = [['saved', 'Saved', lists.saved.length], ['watched', 'Watched', lists.watched.length], ['rated', 'Rated', lists.rated.length], ['trailers', 'Trailers', k.trailers.length]];

  const save = () => {
    const url = URL.createObjectURL(new Blob([exportKept()], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `reelroom-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); setSaid('Saved a copy to your downloads.');
  };
  const load = async (f?: File) => {
    if (!f) return;
    if (f.size > 1_000_000) return setSaid('That file is too big to be a ReelRoom list.');
    try { const n = importKept(await f.text()); setSaid(`Brought in ${n} film${n === 1 ? '' : 's'}. Nothing you already had was replaced.`); }
    catch (e) { setSaid(e instanceof Error && e.message.includes('ReelRoom') ? e.message : 'That file could not be read.'); }
    if (file.current) file.current.value = '';
  };

  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <h1 style={{ fontSize: 64 }}>My list</h1>
      <p className="lead">Kept in this browser only. Save a copy to move it to another device.</p>
      <div className="tabs" role="tablist" aria-label="My list">{tabs.map(([id, label, n]) => (
        <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls="list-panel" onClick={() => setTab(id)}>{label} <span className="dim">{n}</span></button>))}</div>
      <div id="list-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'trailers' ? (k.trailers.length ? <ul className="saved-trailers">{k.trailers.map((t) => (
          <li key={t.id}><a href={`https://www.youtube.com/watch?v=${t.id}`} target="_blank" rel="noopener noreferrer"><img src={`https://i.ytimg.com/vi/${t.id}/mqdefault.jpg`} alt="" loading="lazy" width={160} height={90} /><span><b>{t.title}</b><span className="dim">{t.studio}</span></span></a>
            <button type="button" className="link" onClick={() => toggleTrailer(t)}>Remove</button></li>))}</ul>
          : <div className="empty"><p>No saved trailers yet. Save one from Upcoming and it will wait here.</p><Link className="btn" href="/upcoming">See what&rsquo;s coming</Link></div>)
          : lists[tab].length ? <Shelf list={lists[tab]} />
            : <div className="empty"><p>{tab === 'saved' ? 'Nothing saved yet. Add a film from its page and it will wait for you here.' : tab === 'watched' ? 'Mark a film as watched from its page.' : 'Give a film stars from its page.'}</p><Link className="btn" href="/browse">Browse films</Link></div>}
      </div>
      <section className="section backup"><h2>Move your list</h2>
        <div className="actions"><button type="button" className="btn line" onClick={save}><Icon name="download" />Save a copy</button>
          <button type="button" className="btn line" onClick={() => file.current?.click()}><Icon name="upload" />Bring one in</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => load(e.target.files?.[0])} /></div>
        {said && <p role="status" className="note">{said}</p>}</section>
    </main>
  );
}

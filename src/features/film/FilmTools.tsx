'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import type { Film } from '@/lib/films';
import { setNote, setStars, toggleWatched, useKept } from '@/lib/store';

/** Share a page: the phone's own share sheet where there is one, otherwise copy the link. */
export function ShareButton({ title, text, path }: { title: string; text: string; path?: string }) {
  const [done, setDone] = useState('');
  const share = async () => {
    const url = path ? new URL(path, location.origin).href : location.href;
    try {
      if (navigator.share) { await navigator.share({ title, text, url }); return; }
      await navigator.clipboard.writeText(url); setDone('Link copied');
    } catch (e) { if ((e as Error)?.name !== 'AbortError') setDone('Copy the address from the bar above'); }
  };
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(''), 2500); return () => clearTimeout(t); }, [done]);
  return <><button type="button" className="btn line" onClick={share}><Icon name="share" />Share</button>{done && <span role="status" className="dim">{done}</span>}</>;
}

/** Your own marks on a film: watched, stars and a note. All kept in this browser only. */
export function FilmTools({ film }: { film: Film }) {
  const k = useKept();
  const stars = k.stars[film.slug] || 0, watched = !!k.watched[film.slug];
  const savedNote = k.notes[film.slug] || '';
  return (
    <section className="tools" aria-label="Your marks">
      <div className="actions">
        <button type="button" className="btn line" aria-pressed={watched} onClick={() => toggleWatched(film.slug)}><Icon name="check" />{watched ? 'Watched' : 'Mark as watched'}</button>
        <div className="stars" role="radiogroup" aria-label="Your stars">{[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} star${n === 1 ? '' : 's'}`} onClick={() => setStars(film.slug, n)} className={n <= stars ? 'on' : ''}><Icon name={n <= stars ? 'starOn' : 'star'} /></button>))}</div>
      </div>
      <NoteBox key={`${film.slug}:${savedNote}`} slug={film.slug} saved={savedNote} />
    </section>
  );
}

/** Starts from the saved note, and is started again (by its key) when the saved note changes, such as once storage has loaded. */
function NoteBox({ slug, saved }: { slug: string; saved: string }) {
  const [note, setText] = useState(saved);
  return <label className="field note-field">A note for yourself<textarea value={note} maxLength={2000} rows={2} placeholder="Only you can see this" onChange={(e) => setText(e.target.value)} onBlur={() => { if (note !== saved) setNote(slug, note); }} /></label>;
}

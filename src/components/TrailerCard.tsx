'use client';
import { useState } from 'react';

/** A studio trailer: a still until it's asked for, then YouTube's privacy-enhanced player. Nothing loads from YouTube's player until you press play. */
export function TrailerCard({ id, title, studio, when }: { id: string; title: string; studio: string; when: string }) {
  const [on, setOn] = useState(false);
  return (
    <figure className="trailer">
      <div className="frame">
        {on ? <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
          : <button type="button" onClick={() => setOn(true)} aria-label={`Play: ${title}`}>
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" width={480} height={360} onError={(e) => { const i = e.currentTarget; if (!i.src.includes('mqdefault')) i.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`; }} />
            <span className="play" aria-hidden="true">▶</span>
          </button>}
      </div>
      <figcaption><b>{title}</b><span className="dim">{studio} · {when}</span></figcaption>
    </figure>
  );
}

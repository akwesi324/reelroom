'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Room } from '@/components/Watch';
import { Poster } from '@/components/cards';
import { useHash } from '@/lib/store';
import { films } from '@/lib/films';

/* The room's code stays after the "#", so it is never sent to a server log or another site.
   "#the-general" picks a film; "#the-general~k3x9q2ab" is a room for it. */
const letters = 'abcdefghjkmnpqrstuvwxyz23456789';
const newCode = () => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => letters[b % letters.length]).join('');

const lastName = () => { try { return localStorage.getItem('reelroom_name') || ''; } catch { return ''; } };

export default function RoomPage() {
  const hash = useHash();
  const [name, setName] = useState('');
  const [inside, setInside] = useState('');
  if (hash === null) return <main id="main" className="wrap page" />;

  const [slug, code] = hash.split('~');
  const film = films.find((f) => f.slug === slug && f.video);
  if (film && code && inside === hash) return <Room key={hash} film={film} code={hash} name={name || 'Guest'} />;

  const enter = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const typed = String(new FormData(e.currentTarget).get('name')).trim();
    try { localStorage.setItem('reelroom_name', typed); } catch { /* ask again next time */ }
    const room = code ? hash : `${film!.slug}~${newCode()}`;
    setName(typed);
    setInside(room);
    if (!code) location.replace(`#${room}`);
  };
  return (
    <main id="main" tabIndex={-1} className="wrap page">
      {film ? (
        <div className="detail"><Poster film={film} eager /><div className="start"><h1>{code ? `You are invited to ${film.title}` : `Watch ${film.title} together`}</h1><p className="lead">{film.about}</p>
          <form className="form" onSubmit={enter}><label className="field">Your name<input name="name" defaultValue={lastName()} maxLength={24} placeholder="Shown to others in the room" autoComplete="nickname" /></label>
            <button className="btn">{code ? 'Join the room' : 'Open a room'}</button></form>
          <p className="note">Rooms are open to anyone with the link. Nothing said in them is kept.</p></div></div>
      ) : (<><h1 style={{ fontSize: 'clamp(48px, 8vw, 92px)' }}>Watch together</h1><p className="lead">Pick a film, send friends the link, and it plays in step for everyone, with a chat beside it. No accounts.</p>
        <ul className="shelf">{films.filter((f) => f.video).map((f) => (
          <li key={f.slug}><a className="film" href={`#${f.slug}`}><span className="poster" style={{ display: 'block' }}><img src={f.poster} alt="" loading="lazy" /></span><b>{f.title}</b><span className="dim">{f.year}</span></a></li>))}</ul></>)}
    </main>
  );
}

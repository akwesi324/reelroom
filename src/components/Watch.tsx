'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Film } from '@/lib/films';
import { Icon } from './Icon';
import { SaveButton } from './cards';
import { keepPlace, placeIn, useKept } from '@/lib/store';

const clock = (s: number) => `${s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor((s % 3600) / 60)).padStart(2, '0') : Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** One film on its own page. Nothing loads from the archive or YouTube until Play is pressed. */
export function Watch({ film }: { film: Film }) {
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const last = useRef(0);
  const at = useKept().at[film.slug] || 0;
  return (
    <>
      {on && (
        <div className="watch">
          <div className="stage">
            {film.video ? (
              <video ref={video} src={film.video} poster={film.poster} controls autoPlay playsInline onError={() => setFailed(true)}
                onLoadedMetadata={(e) => { const t = placeIn(film.slug); if (t > 30 && t < e.currentTarget.duration - 60) e.currentTarget.currentTime = t; }}
                onTimeUpdate={(e) => { const t = e.currentTarget.currentTime; if (Math.abs(t - last.current) > 5) { last.current = t; keepPlace(film.slug, t); } }}
                onEnded={() => keepPlace(film.slug, 0)} />
            ) : (
              <iframe src={`https://www.youtube-nocookie.com/embed/${film.trailer}?autoplay=1&rel=0`} title={`Trailer for ${film.title}`} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
            )}
          </div>
          {failed ? <p className="status" role="alert">The Internet Archive is not sending this film right now. Please try again in a few minutes.</p>
            : <p className="note">{film.video ? 'Streaming from the Internet Archive, which can take a moment to start.' : 'Playing from YouTube.'}</p>}
        </div>
      )}
      <div className="actions">
        {!on && <button type="button" className="btn" onClick={() => setOn(true)}><Icon name="play" />{film.video ? (at > 30 ? `Carry on from ${clock(at)}` : 'Watch the film') : 'Watch the trailer'}</button>}
        {film.video && <Link className="btn line" href={`/room#${film.slug}`}><Icon name="people" />Watch with friends</Link>}
        <SaveButton slug={film.slug} />
      </div>
    </>
  );
}

type Line = { id: number; name?: string; text: string };
const CHEERS: [string, string][] = [['👏', 'Clap'], ['😂', 'Laugh'], ['😱', 'Gasp'], ['😢', 'Cry'], ['❤️', 'Love'], ['🍿', 'Popcorn']];

/** A shared player and chat. Whoever presses play, pauses or skips does it for everyone. */
export function Room({ film, code, name }: { film: Film; code: string; name: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const socket = useRef<WebSocket | null>(null);
  const chat = useRef<HTMLUListElement>(null);
  const want = useRef({ playing: false, at: 0, stamp: 0 });
  const next = useRef(0);
  const [people, setPeople] = useState<string[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [floats, setFloats] = useState<{ id: number; cheer: string; left: number }[]>([]);
  const [state, setState] = useState<'joining' | 'live' | 'lost' | 'full'>('joining');
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState([0, film.minutes * 60]);
  const [muted, setMuted] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [broken, setBroken] = useState(false);
  const [copied, setCopied] = useState(false);

  const add = (text: string, who?: string) => setLines((l) => [...l.slice(-199), { id: next.current++, name: who, text }]);
  /** Brings this player to where the room is. Small differences are left alone, because correcting them stutters. */
  const follow = () => {
    const v = video.current, w = want.current;
    if (!v || !v.duration) return;
    const at = Math.min(w.at + (w.playing ? (Date.now() - w.stamp) / 1000 : 0), v.duration - 0.5);
    if (Math.abs(v.currentTime - at) > (w.playing ? 1.5 : 0.3)) v.currentTime = at;
    if (w.playing && v.paused) v.play().then(() => setBlocked(false), () => setBlocked(true));
    if (!w.playing && !v.paused) v.pause();
  };

  useEffect(() => {
    let live = true, again = false, wait = 700, timer = 0;
    const open = () => {
      const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/room`);
      socket.current = ws;
      ws.onopen = () => { wait = 700; ws.send(JSON.stringify({ type: 'join', room: code, name, at: video.current?.currentTime || 0, playing: want.current.playing, again })); again = true; };
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.type === 'state') {
          want.current = { playing: m.playing, at: m.at, stamp: Date.now() };
          setPlaying(m.playing); setState('live'); follow();
          if (m.people) setPeople(m.people);
          if (m.by) add(m.did === 'seek' ? `${m.by} moved to ${clock(m.at)}` : m.playing ? `${m.by} pressed play` : `${m.by} paused`);
        } else if (m.type === 'people') { setPeople(m.people); if (m.joined) add(`${m.joined} joined`); }
        else if (m.type === 'say') add(m.text, m.name);
        else if (m.type === 'cheer') { const id = next.current++; setFloats((f) => [...f.slice(-20), { id, cheer: m.cheer, left: 8 + Math.random() * 80 }]); setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 2600); }
      };
      ws.onclose = (e) => { if (!live) return; if (e.reason === 'full') return setState('full'); setState('lost'); timer = window.setTimeout(open, wait); wait = Math.min(wait * 2, 15000); };
    };
    open();
    const pulse = window.setInterval(() => { if (socket.current?.readyState === 1) socket.current.send('{"type":"sync"}'); }, 20000);
    return () => { live = false; clearTimeout(timer); clearInterval(pulse); socket.current?.close(); };
  }, [code, name]);
  useEffect(() => { const c = chat.current; if (c) c.scrollTop = c.scrollHeight; }, [lines]);

  const send = (o: object) => { if (socket.current?.readyState === 1) { socket.current.send(JSON.stringify(o)); return true; } return false; };
  const command = (play: boolean, at: number, did?: 'seek') => {
    if (!send({ type: 'player', playing: play, at, did })) return;
    want.current = { playing: play, at, stamp: Date.now() };
    setPlaying(play); follow();
  };
  const invite = async () => {
    const url = location.href;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: `Watch ${film.title} with me`, url }); return; } catch { return; } }
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* the address is shown beside the button */ }
  };

  if (state === 'full') return <main id="main" className="wrap page"><h1 style={{ fontSize: 60 }}>This room is full</h1><p className="lead">Thirty people is the most one room can hold.</p><div className="empty"><Link className="btn" href={`/room#${film.slug}`}>Start another room</Link></div></main>;
  const off = state !== 'live';
  return (
    <main id="main" tabIndex={-1} className="room">
      <div className="screen">
        <div className="stage-wrap"><div className="stage">
          <video ref={video} src={film.video} poster={film.poster} playsInline preload="auto" muted={muted} onLoadedMetadata={(e) => { setTime([0, e.currentTarget.duration]); follow(); }} onCanPlay={follow} onError={() => setBroken(true)} onClick={() => !off && command(!playing, video.current!.currentTime)} onTimeUpdate={(e) => setTime([e.currentTarget.currentTime, e.currentTarget.duration || time[1]])} />
        </div>
          {floats.map((f) => <span key={f.id} className="float" style={{ left: `${f.left}%` }} aria-hidden="true">{f.cheer}</span>)}
          {blocked && <button type="button" className="tap" onClick={() => { setBlocked(false); video.current?.play().then(follow, () => setBlocked(true)); }}><span className="btn"><Icon name="play" />Join the film</span></button>}
        </div>
        <div className="controls">
          <button type="button" className="round" disabled={off} onClick={() => command(!playing, video.current?.currentTime || 0)} aria-label={playing ? 'Pause for everyone' : 'Play for everyone'}><Icon name={playing ? 'pause' : 'play'} /></button>
          <input type="range" min={0} max={Math.floor(time[1])} value={Math.floor(time[0])} disabled={off} aria-label="Position in the film" aria-valuetext={clock(time[0])} onChange={(e) => { const t = Number(e.target.value); setTime([t, time[1]]); command(playing, t, 'seek'); }} />
          <span className="time">{clock(time[0])} / {clock(time[1])}</span>
          <button type="button" className="round quiet" onClick={() => setMuted(!muted)} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}><Icon name={muted ? 'mute' : 'sound'} /></button>
          <button type="button" className="round quiet" onClick={() => video.current?.requestFullscreen?.()} aria-label="Full screen"><Icon name="full" /></button>
        </div>
        <p className="status" role="status">{broken ? 'The Internet Archive is not sending this film right now. Try reloading in a few minutes.' : state === 'joining' ? 'Joining the room…' : state === 'lost' ? 'Connection lost. Joining again…' : ''}</p>
        <h1>{film.title}</h1><p className="dim">Send the link to friends. Play, pause and skip work for everyone in the room.</p>
        <div className="share"><button type="button" className="btn" onClick={invite}>{copied ? 'Link copied' : 'Invite friends'}</button></div>
      </div>
      <section className="chat" aria-label="Room chat">
        <h2>In the room</h2><p className="people" data-testid="people">{people.length ? people.join(', ') : name}</p>
        <ul className="lines" ref={chat} aria-live="polite">{lines.length === 0 && <li className="event">Say hello. Messages disappear when everyone leaves.</li>}{lines.map((l) => <li key={l.id} className={l.name ? '' : 'event'}>{l.name && <b>{l.name}: </b>}{l.text}</li>)}</ul>
        <div className="cheer">{CHEERS.map(([c, label]) => <button key={c} type="button" aria-label={label} disabled={off} onClick={() => send({ type: 'cheer', cheer: c })}>{c}</button>)}</div>
        <form className="say" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget, t = String(new FormData(f).get('t')).trim(); if (t && send({ type: 'say', text: t })) f.reset(); }}><input name="t" maxLength={400} placeholder="Say something" aria-label="Message" autoComplete="off" /><button className="btn" disabled={off}>Send</button></form>
      </section>
    </main>
  );
}

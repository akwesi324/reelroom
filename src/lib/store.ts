'use client';

import { useSyncExternalStore } from 'react';

/**
 * Everything ReelRoom remembers lives in this browser only: the list, where you got to, what you've
 * watched, your stars and notes, and the trailers you saved from Upcoming. Nothing is sent anywhere.
 */
export interface SavedTrailer { id: string; title: string; studio: string; at: string }
export interface Kept {
  list: string[];
  at: Record<string, number>;
  watched: Record<string, number>;   // slug -> when it was marked watched (ms)
  stars: Record<string, number>;     // slug -> 1..5
  notes: Record<string, string>;     // slug -> private note
  trailers: SavedTrailer[];
}
const KEY = 'reelroom';
const NOTHING: Kept = { list: [], at: {}, watched: {}, stars: {}, notes: {}, trailers: [] };
let cache: Kept | null = null;
const listeners = new Set<() => void>();

/** Old saves only had a list and places, so every field is filled in and checked. */
function tidy(v: Partial<Kept> | null | undefined): Kept {
  const obj = (x: unknown) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  return {
    list: Array.isArray(v?.list) ? v!.list.filter((s): s is string => typeof s === 'string').slice(0, 500) : [],
    at: obj(v?.at) as Kept['at'],
    watched: obj(v?.watched) as Kept['watched'],
    stars: Object.fromEntries(Object.entries(obj(v?.stars)).filter(([, n]) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 5)) as Kept['stars'],
    notes: Object.fromEntries(Object.entries(obj(v?.notes)).filter(([, s]) => typeof s === 'string').map(([k, s]) => [k, (s as string).slice(0, 2000)])),
    trailers: Array.isArray(v?.trailers) ? v!.trailers.filter((t) => t && /^[\w-]{11}$/.test(t.id)).slice(0, 200) : [],
  };
}
export function kept(): Kept {
  if (cache) return cache;
  try { cache = tidy(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { cache = NOTHING; }
  return cache!;
}
function keep(next: Kept) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* it simply is not remembered */ }
  listeners.forEach((f) => f());
}
const subscribe = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };
export const useKept = () => useSyncExternalStore(subscribe, kept, () => NOTHING);

export const toggleList = (slug: string) => { const k = kept(); keep({ ...k, list: k.list.includes(slug) ? k.list.filter((s) => s !== slug) : [slug, ...k.list] }); };
export const keepPlace = (slug: string, at: number) => { const k = kept(); keep({ ...k, at: { ...k.at, [slug]: at } }); };
export const placeIn = (slug: string) => kept().at[slug] || 0;
export const toggleWatched = (slug: string) => {
  const k = kept(), watched = { ...k.watched };
  if (watched[slug]) delete watched[slug]; else watched[slug] = Date.now();
  keep({ ...k, watched });
};
export const setStars = (slug: string, n: number) => {
  const k = kept(), stars = { ...k.stars };
  if (!n || stars[slug] === n) delete stars[slug]; else stars[slug] = Math.max(1, Math.min(5, Math.round(n)));
  keep({ ...k, stars });
};
export const setNote = (slug: string, text: string) => {
  const k = kept(), notes = { ...k.notes }, t = text.slice(0, 2000);
  if (t.trim()) notes[slug] = t; else delete notes[slug];
  keep({ ...k, notes });
};
export const toggleTrailer = (t: SavedTrailer) => {
  const k = kept();
  keep({ ...k, trailers: k.trailers.some((x) => x.id === t.id) ? k.trailers.filter((x) => x.id !== t.id) : [t, ...k.trailers] });
};

/** A file of everything kept here, to move to another browser. */
export const exportKept = () => JSON.stringify({ app: 'reelroom', version: 2, saved: new Date().toISOString(), ...kept() }, null, 2);
/** Reads a file made by exportKept. Returns how many films it brought in, or throws if the file is not ours. */
export function importKept(text: string) {
  const v = JSON.parse(text);
  if (!v || v.app !== 'reelroom') throw new Error('That file was not made by ReelRoom.');
  const incoming = tidy(v), k = kept();
  keep({
    list: [...new Set([...k.list, ...incoming.list])],
    at: { ...incoming.at, ...k.at },
    watched: { ...incoming.watched, ...k.watched },
    stars: { ...incoming.stars, ...k.stars },
    notes: { ...incoming.notes, ...k.notes },
    trailers: [...k.trailers, ...incoming.trailers.filter((t) => !k.trailers.some((x) => x.id === t.id))],
  });
  return new Set([...incoming.list, ...Object.keys(incoming.watched), ...Object.keys(incoming.stars)]).size;
}

/** What follows the "#" in the address, or null until the browser has it. It never leaves the browser. */
const onHash = (f: () => void) => { addEventListener('hashchange', f); addEventListener('popstate', f); return () => { removeEventListener('hashchange', f); removeEventListener('popstate', f); }; };
const readHash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
export const useHash = () => useSyncExternalStore<string | null>(onHash, readHash, () => null);

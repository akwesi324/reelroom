import { readFileSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';

/**
 * Every film with a recorded release date, from Wikidata (CC0 1.0): over 360,000, including shorts, animation, silent films and documentaries.
 * Only facts are kept: title, first release date and the Wikidata and IMDb ids. The file is read
 * once per server instance and searched in memory, so a search never leaves this server.
 */
export interface CatalogueFilm { title: string; date: string; wikidata: string; imdb?: string }

let rows: { title: string[]; date: string[]; q: number[]; imdb: string[]; fold: string[] } | null = null;
const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

function load() {
  if (rows) return rows;
  const text = gunzipSync(readFileSync(path.join(process.cwd(), 'data', 'catalogue.tsv.gz'))).toString('utf8');
  const r = { title: [] as string[], date: [] as string[], q: [] as number[], imdb: [] as string[], fold: [] as string[] };
  for (const line of text.split(/\r?\n/)) {
    if (!line || line[0] === '#') continue;
    const [date, title, q, imdb] = line.split('\t');
    r.date.push(date); r.title.push(title); r.q.push(Number(q)); r.imdb.push(imdb || ''); r.fold.push(fold(title));
  }
  rows = r;
  return r;
}

const shape = (i: number): CatalogueFilm => {
  const r = load();
  return { title: r.title[i], date: r.date[i], wikidata: `Q${r.q[i]}`, ...(r.imdb[i] ? { imdb: `tt${r.imdb[i]}` } : {}) };
};

export const catalogueSize = () => load().title.length;

/** Titles containing every word. Whole-title matches first, then titles that start with the words, then the rest, newest first. */
export function searchCatalogue(q: string, opts: { year?: number; limit?: number; offset?: number } = {}) {
  const r = load(), words = fold(q).split(' ').filter(Boolean).slice(0, 8), want = words.join(' ');
  const limit = Math.min(Math.max(opts.limit ?? 30, 1), 60), offset = Math.max(opts.offset ?? 0, 0), year = opts.year ? String(opts.year) : '';
  if (!words.length && !year) return { total: 0, films: [] as CatalogueFilm[] };
  const hits: [number, number][] = [];
  for (let i = 0; i < r.fold.length; i++) {
    if (year && !r.date[i].startsWith(year)) continue;
    const t = r.fold[i];
    if (!words.every((w) => t.includes(w))) continue;
    hits.push([i, t === want ? 0 : t.startsWith(want) ? 1 : 2]);
  }
  hits.sort((a, b) => a[1] - b[1] || r.date[b[0]].localeCompare(r.date[a[0]]));
  return { total: hits.length, films: hits.slice(offset, offset + limit).map(([i]) => shape(i)) };
}

/** Films first released on this month and day, across every year. */
export function onThisDay(monthDay: string, limit = 40) {
  if (!/^\d\d-\d\d$/.test(monthDay)) return [];
  const r = load(), out: number[] = [];
  for (let i = 0; i < r.date.length; i++) if (r.date[i].slice(5) === monthDay && !r.date[i].endsWith('-01-01')) out.push(i);
  // Spread across the years rather than only the newest: an even sample, oldest first.
  const step = Math.max(1, Math.floor(out.length / limit));
  return out.filter((_, n) => n % step === 0).slice(0, limit).map(shape);
}

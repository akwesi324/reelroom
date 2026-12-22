import { cacheLife } from 'next/cache';

/**
 * The Upcoming tab: what's coming to cinemas and streaming, gathered from the public feeds that
 * film sites and studios publish for exactly this purpose. Only headlines, dates, short snippets and
 * links are kept, and every item links back to where it came from. Trailers are the studios' own
 * uploads, played through YouTube's privacy-enhanced embed. Refreshed every hour by Next's cache.
 */
export interface Trailer { id: string; title: string; studio: string; at: string; opens?: string }
export interface Story { title: string; link: string; source: string; at: string; snippet: string; opens?: string }

/** A release date written in a title, such as "In Theatres April 30, 2027" or "Only in theaters April 2".
 *  A date without a year is taken as the next time that day comes round after the item was published. */
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const WHEN = /\b(?:in (?:theaters|theatres|cinemas)|only in (?:theaters|theatres|cinemas)|coming|arrives?|premieres?|out|streaming|on (?:netflix|prime video|disney\+|max|hulu|apple tv\+?)|releases?|opens?)\b[^|\n]{0,24}?\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(20\d\d))?/i;
export function opensOn(title: string, published: string) {
  const m = title.match(WHEN); if (!m) return undefined;
  const month = MONTHS.findIndex((x) => x.startsWith(m[1].toLowerCase().slice(0, 3))), day = Number(m[2]);
  if (month < 0 || day < 1 || day > 31) return undefined;
  const from = new Date(Date.parse(published) || Date.now());
  let year = m[3] ? Number(m[3]) : from.getUTCFullYear();
  let d = new Date(Date.UTC(year, month, day));
  if (!m[3] && d.getTime() < from.getTime() - 86400e3) d = new Date(Date.UTC(++year, month, day));
  if (d.getUTCMonth() !== month || d.getTime() < Date.now() - 86400e3 || year > from.getUTCFullYear() + 3) return undefined;
  return d.toISOString().slice(0, 10);
}

const NEWS: [string, string][] = [
  ['Variety', 'https://variety.com/v/film/feed/'],
  ['The Hollywood Reporter', 'https://www.hollywoodreporter.com/c/movies/feed/'],
  ['Deadline', 'https://deadline.com/v/film/feed/'],
  ['/Film', 'https://www.slashfilm.com/feed/'],
  ['Collider', 'https://collider.com/feed/'],
];
// Official studio channels, checked by their channel ID (a handle can point at a fan channel).
const STUDIOS: [string, string][] = [
  ['A24', 'UCuPivVjnfNo4mb3Oog_frZg'],
  ['Warner Bros.', 'UCjmJDM5pRKbUlVIzDYYWb6g'],
  ['Universal Pictures', 'UCq0OueAsdxH6b8nyAspwViw'],
  ['Sony Pictures', 'UCz97F7dMxBNOfGYu3rx8aCw'],
  ['Paramount Pictures', 'UCF9imwPMSGz4Vq1NiTWCC7g'],
  ['Disney', 'UC_5niPa-d35gg88HaS7RrIw'],
  ['Netflix', 'UCWOA1ZGywLbqmigxE4Qlvuw'],
  ['Searchlight Pictures', 'UCor9rW6PgxSQ9vUPWQdnaYQ'],
  ['Focus Features', 'UCU4SM3j_9TNWaSu8KdGV50g'],
];

// What counts as "upcoming": trailers, teasers, first looks, release dates and the like.
const AHEAD = /\b(trailer|teaser|first look|sneak peek|release date|sets? (?:a )?(?:release|premiere|date)|dated|in (?:theaters|theatres|cinemas)|coming (?:soon|to)|premieres?|first footage|announce[sd]?|greenlit|sequel)\b/i;
const NOT = /\b(review|box office|interview|ranked|every|best .* of all time|recap|explained|ending|podcast)\b/i;
const DAYS = 21;

const decode = (s: string) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&(amp|lt|gt|quot|apos|nbsp|#039);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#039': "'" } as Record<string, string>)[e])
  .replace(/\s+/g, ' ').trim();
const tag = (block: string, name: string) => decode(block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? '');
const short = (s: string, n = 150) => (s.length > n ? s.slice(0, s.lastIndexOf(' ', n)).replace(/[,;:.\s]+$/, '') + '…' : s);
const fresh = (at: string) => { const t = Date.parse(at); return Number.isFinite(t) && Date.now() - t < DAYS * 86400e3 && t < Date.now() + 86400e3; };
const iso = (s: string) => { const t = Date.parse(s); return Number.isFinite(t) ? new Date(t).toISOString() : ''; };
const safeLink = (u: string) => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : ''; } catch { return ''; } };

async function get(url: string) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'ReelRoom/1.0 (+https://reelroom-ashen.vercel.app)', accept: 'application/rss+xml, application/atom+xml, application/xml' }, signal: AbortSignal.timeout(8000) });
    return r.ok ? (await r.text()).slice(0, 2_000_000) : '';
  } catch { return ''; }
}

async function stories(): Promise<Story[]> {
  const lists = await Promise.all(NEWS.map(async ([source, url]) => {
    const xml = await get(url);
    return [...xml.matchAll(/<item\b[\s\S]*?<\/item>/g)].map(([item]): Story => ({
      title: tag(item, 'title'), link: safeLink(tag(item, 'link')), source,
      at: iso(tag(item, 'pubDate') || tag(item, 'dc:date')),
      snippet: short(tag(item, 'description')),
    })).filter(s => s.title && s.link && fresh(s.at) && AHEAD.test(s.title) && !NOT.test(s.title)).map(s => ({ ...s, opens: opensOn(s.title, s.at) }));
  }).map(p => p.catch(() => [] as Story[])));
  const seen = new Set<string>();
  return lists.flat().sort((a, b) => b.at.localeCompare(a.at)).filter(s => { const k = s.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60); return !seen.has(k) && seen.add(k); }).slice(0, 40);
}

async function trailers(): Promise<Trailer[]> {
  const lists = await Promise.all(STUDIOS.map(async ([studio, channel]) => {
    const xml = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel}`);
    return [...xml.matchAll(/<entry>[\s\S]*?<\/entry>/g)].map(([e]): Trailer => ({
      id: tag(e, 'yt:videoId'), title: tag(e, 'title'), studio, at: iso(tag(e, 'published')),
    })).filter(t => /^[\w-]{11}$/.test(t.id) && /\b(trailer|teaser)\b/i.test(t.title) && fresh(t.at)).map(t => ({ ...t, opens: opensOn(t.title, t.at) }));
  }).map(p => p.catch(() => [] as Trailer[])));
  return lists.flat().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 36);
}

export const STUDIO_NAMES = STUDIOS.map(([n]) => n);
export const SOURCE_NAMES = NEWS.map(([n]) => n);

export async function upcoming() {
  'use cache';
  cacheLife('hours');
  const [t, s] = await Promise.all([trailers(), stories()]);
  return { trailers: t, stories: s, checked: new Date().toISOString() };
}

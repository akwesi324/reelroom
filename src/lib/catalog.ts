import { films, type Film } from './films';

/** Browsing helpers over the film list: directors, genres, decades, lengths and "you might also like". */
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** "Buster Keaton and Clyde Bruckman" is two people; "Joaquim Dos Santos, Kemp Powers and Justin K. Thompson" is three. */
export const directorsOf = (f: Film) => f.director.split(/,\s*|\s+and\s+/).map((d) => d.trim()).filter(Boolean);

export const directors = [...new Set(films.flatMap(directorsOf))].sort((a, b) => a.split(' ').at(-1)!.localeCompare(b.split(' ').at(-1)!))
  .map((name) => ({ name, slug: slugify(name), films: films.filter((f) => directorsOf(f).includes(name)) }));
export const genres = [...new Set(films.flatMap((f) => f.genres))].sort()
  .map((name) => ({ name, slug: slugify(name), films: films.filter((f) => f.genres.includes(name)) }));
export const decadeOf = (f: Film) => Math.floor(f.year / 10) * 10;
export const decades = [...new Set(films.map(decadeOf))].sort((a, b) => a - b);

export const LENGTHS = [
  { id: 'short', label: 'Under an hour', test: (f: Film) => f.minutes < 60 },
  { id: 'feature', label: '1 to 2½ hours', test: (f: Film) => f.minutes >= 60 && f.minutes <= 150 },
  { id: 'epic', label: 'Long, over 2½ hours', test: (f: Film) => f.minutes > 150 },
] as const;

/** Films most like this one: shared genres count most, then a shared director, then being from the same era. */
export function similar(film: Film, n = 6) {
  return films.filter((f) => f !== film).map((f) => {
    const g = f.genres.filter((x) => film.genres.includes(x)).length;
    const d = directorsOf(f).some((x) => directorsOf(film).includes(x)) ? 2 : 0;
    const era = Math.abs(f.year - film.year) <= 15 ? 0.5 : 0;
    const kind = !!f.video === !!film.video ? 0.25 : 0;
    return [f, g * 2 + d + era + kind] as const;
  }).filter(([, s]) => s >= 2).sort((a, b) => b[1] - a[1]).slice(0, n).map(([f]) => f);
}

/** The film of the day: the same for everyone on a given day, different the next. */
export function featureOfTheDay(day = new Date()) {
  const free = films.filter((f) => f.video && f.minutes >= 45);
  const n = Math.floor(day.getTime() / 86400e3);
  return free[n % free.length];
}

import type { MetadataRoute } from 'next';
import { directors, genres } from '@/lib/catalog';
import { films } from '@/lib/films';

const SITE = 'https://reelroom-ashen.vercel.app';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...['', '/browse', '/upcoming', '/room', '/catalogue'].map((p) => ({ url: SITE + p, changeFrequency: (p === '/upcoming' ? 'hourly' : 'weekly') as 'hourly' | 'weekly', priority: p ? 0.7 : 1 })),
    ...films.map((f) => ({ url: `${SITE}/film/${f.slug}`, changeFrequency: 'monthly' as const, priority: f.video ? 0.8 : 0.6 })),
    ...directors.map((d) => ({ url: `${SITE}/director/${d.slug}`, changeFrequency: 'monthly' as const, priority: 0.4 })),
    ...genres.map((g) => ({ url: `${SITE}/genre/${g.slug}`, changeFrequency: 'monthly' as const, priority: 0.5 })),
  ];
}

import { cacheLife } from 'next/cache';
import { Home } from '@/features/home/Home';
import { featureOfTheDay } from '@/lib/catalog';

/** The front-page feature changes once a day, the same for everyone. */
async function todays() {
  'use cache';
  cacheLife('days');
  return featureOfTheDay().slug;
}

export default async function Page() {
  const { films } = await import('@/lib/films');
  const slug = await todays();
  return <Home feature={films.find((f) => f.slug === slug) ?? films[0]} />;
}

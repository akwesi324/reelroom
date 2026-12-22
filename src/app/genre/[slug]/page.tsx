import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Shelf } from '@/components/cards';
import { genres } from '@/lib/catalog';

export const generateStaticParams = () => genres.map(({ slug }) => ({ slug }));
const find = async (params: PageProps<'/genre/[slug]'>['params']) => { const { slug } = await params; return genres.find((g) => g.slug === slug); };

export async function generateMetadata({ params }: PageProps<'/genre/[slug]'>): Promise<Metadata> {
  const g = await find(params);
  return g ? { title: `${g.name} films`, description: `${g.name} films on ReelRoom, free classics and modern favourites.` } : { title: 'Not found' };
}

export default async function Page({ params }: PageProps<'/genre/[slug]'>) {
  const g = await find(params);
  if (!g) notFound();
  const free = g.films.filter((f) => f.video), modern = g.films.filter((f) => !f.video);
  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <p className="dim"><Link href="/browse">Browse</Link> / Kind of film</p>
      <h1 style={{ fontSize: 'clamp(44px, 7vw, 80px)' }}>{g.name}</h1>
      <ul className="chips">{genres.filter((x) => x !== g).map((x) => <li key={x.slug}><Link href={`/genre/${x.slug}`}>{x.name}</Link></li>)}</ul>
      {free.length > 0 && <section className="section"><h2>Free to watch</h2><Shelf list={free} /></section>}
      {modern.length > 0 && <section className="section"><h2>Trailers</h2><Shelf list={modern} /></section>}
    </main>
  );
}

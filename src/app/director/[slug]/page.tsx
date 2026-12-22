import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Shelf } from '@/components/cards';
import { directors } from '@/lib/catalog';

export const generateStaticParams = () => directors.map(({ slug }) => ({ slug }));
const find = async (params: PageProps<'/director/[slug]'>['params']) => { const { slug } = await params; return directors.find((d) => d.slug === slug); };

export async function generateMetadata({ params }: PageProps<'/director/[slug]'>): Promise<Metadata> {
  const d = await find(params);
  return d ? { title: d.name, description: `Films by ${d.name} on ReelRoom.` } : { title: 'Not found' };
}

export default async function Page({ params }: PageProps<'/director/[slug]'>) {
  const d = await find(params);
  if (!d) notFound();
  const free = d.films.filter((f) => f.video).length;
  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <p className="dim"><Link href="/browse">Browse</Link> / Director</p>
      <h1 style={{ fontSize: 'clamp(44px, 7vw, 80px)' }}>{d.name}</h1>
      <p className="lead">{d.films.length} film{d.films.length === 1 ? '' : 's'} here{free ? `, ${free} free to watch in full` : ''}, from {Math.min(...d.films.map((f) => f.year))}{d.films.length > 1 ? ` to ${Math.max(...d.films.map((f) => f.year))}` : ''}.</p>
      <Shelf list={[...d.films].sort((a, b) => a.year - b.year)} />
    </main>
  );
}

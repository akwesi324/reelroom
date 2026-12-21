import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Poster, Shelf } from '@/components/ui';
import { Watch } from '@/components/Watch';
import { facts, films } from '@/lib/films';

export const generateStaticParams = () => films.map(({ slug }) => ({ slug }));
const find = async (params: PageProps<'/film/[slug]'>['params']) => { const { slug } = await params; return films.find((f) => f.slug === slug); };

export async function generateMetadata({ params }: PageProps<'/film/[slug]'>): Promise<Metadata> {
  const film = await find(params);
  return film ? { title: `${film.title} (${film.year})`, description: film.about, openGraph: { title: film.title, description: film.about, images: [film.poster] } } : { title: 'Film not found' };
}

export default async function Page({ params }: PageProps<'/film/[slug]'>) {
  const film = await find(params);
  if (!film) notFound();
  const like = films.filter((f) => f !== film && !!f.video === !!film.video)
    .map((f) => [f, f.genres.filter((g) => film.genres.includes(g)).length] as const).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([f]) => f);
  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <article className="detail">
        <Poster film={film} eager />
        <div>
          <h1>{film.title}</h1>
          <p className="facts dim">{facts(film)}. {film.genres.join(', ')}.</p>
          <p className="lead">{film.about}</p>
          <Watch film={film} />
          <dl className="credits"><dt>Directed by</dt><dd>{film.director}</dd><dt>Starring</dt><dd>{film.cast.join(', ')}</dd></dl>
          {film.note && <p className="note">{film.note}</p>}
        </div>
      </article>
      {like.length > 0 && <section className="section"><h2>More like this</h2><Shelf list={like} /></section>}
    </main>
  );
}

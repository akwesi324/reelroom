import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Poster, Shelf } from '@/components/cards';
import { Watch } from '@/components/Watch';
import { FilmTools, ShareButton } from '@/features/film/FilmTools';
import { directorsOf, similar, slugify } from '@/lib/catalog';
import { facts, films } from '@/lib/films';

export const generateStaticParams = () => films.map(({ slug }) => ({ slug }));
const find = async (params: PageProps<'/film/[slug]'>['params']) => { const { slug } = await params; return films.find((f) => f.slug === slug); };

export async function generateMetadata({ params }: PageProps<'/film/[slug]'>): Promise<Metadata> {
  const film = await find(params);
  return film ? {
    title: `${film.title} (${film.year})`, description: film.about, alternates: { canonical: `/film/${film.slug}` },
    openGraph: { title: `${film.title} (${film.year})`, description: film.about, type: 'video.movie', images: [film.poster] },
    twitter: { card: 'summary_large_image', title: film.title, description: film.about, images: [film.poster] },
  } : { title: 'Film not found' };
}

export default async function Page({ params }: PageProps<'/film/[slug]'>) {
  const film = await find(params);
  if (!film) notFound();
  const like = similar(film);
  const people = directorsOf(film);
  const more = films.filter((f) => f !== film && directorsOf(f).some((d) => people.includes(d)));
  // What search engines read about the film. Built only from our own data, and escaped for a script tag.
  const ld = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Movie', name: film.title, dateCreated: String(film.year), description: film.about,
    image: film.poster.startsWith('http') ? film.poster : `https://reelroom-ashen.vercel.app${film.poster}`, duration: `PT${film.minutes}M`, genre: film.genres,
    director: people.map((name) => ({ '@type': 'Person', name })), actor: film.cast.map((name) => ({ '@type': 'Person', name })),
    ...(film.video ? { isAccessibleForFree: true } : {}),
  }).replace(/</g, '\\u003c');
  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <article className="detail">
        <Poster film={film} eager />
        <div>
          <h1>{film.title}</h1>
          <p className="facts dim">{facts(film)}. {film.genres.map((g, i) => <span key={g}>{i ? ', ' : ''}<Link href={`/genre/${slugify(g)}`}>{g}</Link></span>)}.</p>
          <p className="lead">{film.about}</p>
          <Watch film={film} />
          <div className="actions"><ShareButton title={`${film.title} (${film.year})`} text={film.about} path={`/film/${film.slug}`} /></div>
          <FilmTools film={film} />
          <dl className="credits"><dt>Directed by</dt><dd>{people.map((d, i) => <span key={d}>{i ? (i === people.length - 1 ? ' and ' : ', ') : ''}<Link href={`/director/${slugify(d)}`}>{d}</Link></span>)}</dd><dt>Starring</dt><dd>{film.cast.join(', ')}</dd></dl>
          {film.note && <p className="note">{film.note}</p>}
        </div>
      </article>
      {more.length > 0 && <section className="section"><h2>More from {people.length === 1 ? people[0] : 'the same directors'}</h2><Shelf list={more} /></section>}
      {like.length > 0 && <section className="section"><h2>You might also like</h2><Shelf list={like} /></section>}
    </main>
  );
}

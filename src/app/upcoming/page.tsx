import type { Metadata } from 'next';
import { upcoming } from '@/lib/upcoming';
import { TrailerCard } from '@/components/TrailerCard';

export const metadata: Metadata = { title: 'Upcoming', description: 'New trailers from the studios and news of films on the way, gathered every hour.' };

// Dates, not "3 h ago": the page is rebuilt each hour, so a relative time would drift between rebuilds.
const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export default async function Page() {
  const { trailers, stories, checked } = await upcoming();
  return (
    <main id="main" className="page wrap upcoming">
      <h1>Upcoming</h1>
      <p className="lead">New trailers straight from the studios, and news of films on the way from the trade press. It gathers itself every hour.</p>

      <section aria-labelledby="t-trailers">
        <h2 id="t-trailers">New trailers</h2>
        {trailers.length ? <ul className="trailers">{trailers.map((t) => <li key={t.id}><TrailerCard {...t} when={day(t.at)} /></li>)}</ul>
          : <p className="empty">No new trailers in the last three weeks. Check back soon.</p>}
      </section>

      <section aria-labelledby="t-news">
        <h2 id="t-news">On the way</h2>
        {stories.length ? <ul className="news">{stories.map((s) => (
          <li key={s.link}>
            <a href={s.link} target="_blank" rel="noopener noreferrer nofollow"><b>{s.title}</b></a>
            {s.snippet && <p>{s.snippet}</p>}
            <p className="dim">{s.source} · <time dateTime={s.at}>{day(s.at)}</time> · <a href={s.link} target="_blank" rel="noopener noreferrer nofollow">Read it on {s.source}<span className="sr"> (opens a new tab)</span></a></p>
          </li>))}</ul>
          : <p className="empty">The film news sites aren&rsquo;t answering right now. This page will fill again on its next check.</p>}
      </section>

      <p className="dim small">Last gathered <time dateTime={checked}>{new Date(checked).toUTCString().replace(' GMT', ' UTC')}</time>. Headlines link to the sites that wrote them: Variety, The Hollywood Reporter, Deadline, /Film and Collider. Trailers are the studios&rsquo; own uploads on YouTube.</p>
    </main>
  );
}

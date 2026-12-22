import type { Metadata } from 'next';
import { SOURCE_NAMES, STUDIO_NAMES, upcoming } from '@/features/upcoming/feeds';
import { Upcoming } from '@/features/upcoming/Upcoming';

export const metadata: Metadata = { title: 'Upcoming', description: 'New trailers from the studios, news of films on the way and their release dates, gathered every hour.' };

export default async function Page() {
  const { trailers, stories, checked } = await upcoming();
  return (
    <main id="main" tabIndex={-1} className="page wrap upcoming">
      <h1>Upcoming</h1>
      <p className="lead">New trailers straight from the studios, news of films on the way from the trade press, and every release date they name. It gathers itself every hour.</p>
      <Upcoming trailers={trailers} stories={stories} studios={STUDIO_NAMES} />
      <p className="dim small">Last gathered <time dateTime={checked}>{new Date(checked).toUTCString().replace(' GMT', ' UTC')}</time>. Headlines link to the sites that wrote them: {SOURCE_NAMES.join(', ')}. Trailers are the studios&rsquo; own uploads on YouTube. Release dates are read from titles, so check them before you plan a night out.</p>
    </main>
  );
}

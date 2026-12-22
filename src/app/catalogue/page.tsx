import type { Metadata } from 'next';
import { Catalogue } from '@/features/catalogue/Catalogue';

export const metadata: Metadata = { title: 'Every film', description: 'Search over 360,000 released films by title and year, and see what came out on this day.' };

export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="wrap page catalogue">
      <h1 style={{ fontSize: 'clamp(44px, 7vw, 80px)' }}>Every film</h1>
      <p className="lead">Look up any film with a recorded release date, from the first moving pictures to this month. Films you can watch here link straight to their page.</p>
      <Catalogue />
    </main>
  );
}

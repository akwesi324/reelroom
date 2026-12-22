import { catalogueSize, onThisDay, searchCatalogue } from '@/features/catalogue';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': status === 200 ? 'public, max-age=300, s-maxage=86400' : 'no-store' },
});

/** GET /api/catalogue?q=title&year=1995&offset=0  or  ?day=12-22. Read-only, and the same answer for everyone. */
export async function GET(request: Request) {
  const u = new URL(request.url);
  const q = (u.searchParams.get('q') ?? '').slice(0, 80), day = u.searchParams.get('day') ?? '';
  const year = Number(u.searchParams.get('year')) || undefined, offset = Number(u.searchParams.get('offset')) || 0;
  if (year !== undefined && (year < 1878 || year > 2100)) return json({ error: 'That year is outside the catalogue.' }, 400);
  if (offset < 0 || offset > 5000) return json({ error: 'That page is out of range.' }, 400);
  if (day) return json({ size: catalogueSize(), films: onThisDay(day) });
  return json({ size: catalogueSize(), ...searchCatalogue(q, { year, offset }) });
}

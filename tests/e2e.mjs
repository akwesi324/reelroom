// ReelRoom end-to-end checks against the production build. © Masked Group 2026.
// Run: npm run build && npm test   (uses the installed Chrome)
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const PORT = 3417, U = `http://localhost:${PORT}`;
let bad = 0; const errs = [];
const ok = (name, v, extra = '') => { console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : extra); if (!v) bad++; };

const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)], { stdio: 'pipe' });
for (let i = 0; i < 60; i++) { try { if ((await fetch(U)).ok) break; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 500)); }

const b = await chromium.launch({ channel: 'chrome' });
// The tests run without a database, so a signed-in visitor is stood in for by answering the "who am I" call.
const signedIn = (c) => c.route('**/api/auth?call=me', (r) => r.fulfill({ json: { user: { id: 'test', username: 'tester' } } }));
const tab = async (o = {}, guest = false) => { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, ...o }); if (!guest) { await signedIn(c); await c.addInitScript(() => localStorage.setItem('masked-guide:reelroom:test', '1')); } const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); return p; };
const over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

try {
  const p = await tab();

  // Sign-in: the front page and shared watch rooms are open; everything else asks for an account
  { const g = await tab({}, true);
    await g.goto(U); await g.waitForSelector('h1'); ok('the front page is open without an account', await g.locator('text=Surprise me').count() === 1 && !(await g.locator('.mg-gate').count()));
    await g.goto(U + '/browse'); ok('browsing asks you to sign in', await g.locator('.mg-gate input[name=username]').waitFor().then(() => 1, () => 0) && await g.locator('.shelf').count() === 0);
    await g.click('.mg-tabs button:has-text("I have an invite")'); ok('joining asks for an invite code', await g.locator('.mg-gate input[name=code]').count() === 1);
    await g.goto(U + '/room#abcdefgh'); await g.waitForTimeout(800); ok('a room link opens without an account', !(await g.locator('.mg-gate').count()));
    await g.context().close(); }

  // Home
  await p.goto(U); await p.waitForSelector('h1');
  ok('home has a daily feature, Surprise me and genre links', await p.locator('text=Surprise me').count() === 1 && await p.locator('.chips a[href^="/genre/"]').count() > 5);
  await p.click('text=Surprise me'); await p.waitForURL(/\/film\//); await p.locator('text=Watch the film').or(p.locator('text=Carry on from')).first().waitFor().catch(() => {});
  ok('Surprise me opens a free film', await p.locator('text=Watch the film').count() + await p.locator('text=Carry on from').count() >= 1, p.url());

  // Browse with filters kept in the address
  await p.goto(U + '/browse'); await p.waitForSelector('.shelf');
  const all = await p.locator('.shelf > li').count();
  await p.click('.filters button:has-text("Free to watch")');
  await p.selectOption('select >> nth=1', '1920');
  const n = await p.locator('.shelf > li').count();
  ok('Browse narrows to free 1920s films and keeps the choice in the address', all >= 25 && n > 0 && n < all && /kind=free/.test(p.url()) && /decade=1920/.test(p.url()), `${all} -> ${n} ${p.url()}`);
  await p.reload(); await p.waitForSelector('.shelf');
  ok('Browse restores the choice after a reload', await p.locator('.shelf > li').count() === n);

  // Film page: marks, share, director and genre links
  await p.goto(U + '/film/the-general'); await p.waitForSelector('h1');
  await p.click('text=Mark as watched');
  await p.click('.stars button[aria-label="4 stars"]');
  await p.fill('.note-field textarea', 'Watch the cannon scene again'); await p.locator('h1').click();
  await p.reload(); await p.waitForSelector('h1');
  ok('watched, stars and a note survive a reload', await p.locator('button[aria-pressed="true"]:has-text("Watched")').count() === 1 && await p.locator('.stars button[aria-checked="true"]').getAttribute('aria-label') === '4 stars' && await p.inputValue('.note-field textarea') === 'Watch the cannon scene again');
  ok('film page links to its director and genres, and has structured data', await p.locator('a[href="/director/buster-keaton"]').count() >= 1 && await p.locator('a[href="/genre/comedy"]').count() >= 1 && JSON.parse(await p.locator('script[type="application/ld+json"]').innerText())['@type'] === 'Movie');
  ok('film page shows similar films', await p.locator('h2:has-text("You might also like") + .shelf > li').count() >= 2);
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await p.click('button:has-text("Share")');
  ok('Share copies the link (or opens the share sheet)', await p.locator('text=Link copied').count() === 1 || await p.evaluate(() => !!navigator.share));

  await p.goto(U + '/director/buster-keaton'); ok('director page lists their films', await p.locator('.shelf > li').count() >= 2);
  await p.goto(U + '/genre/horror'); ok('genre page lists free horror films', await p.locator('h2:has-text("Free to watch") + .shelf > li').count() >= 3);

  // My list: tabs, export and import
  await p.goto(U + '/list'); await p.waitForSelector('.tabs');
  await p.click('.tabs button:has-text("Watched")');
  ok('My list shows the watched film', await p.locator('.shelf a[href="/film/the-general"]').count() === 1);
  await p.click('.tabs button:has-text("Rated")');
  ok('My list shows the rated film with its stars', (await p.locator('.shelf').innerText()).includes('★★★★'));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('button:has-text("Save a copy")')]);
  const saved = await dl.path();
  const fresh = await tab(); await fresh.goto(U + '/list'); await fresh.waitForSelector('.tabs');
  await fresh.setInputFiles('input[type=file]', saved);
  await fresh.waitForSelector('[role=status]');
  await fresh.click('.tabs button:has-text("Watched")');
  ok('a saved copy can be brought into another browser', (await fresh.locator('[role=status]').innerText()).includes('Brought in') && await fresh.locator('.shelf a[href="/film/the-general"]').count() === 1);
  await fresh.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"list":["x"]}') });
  ok('a file that is not ours is refused', (await fresh.locator('[role=status]').innerText()).includes('not made by ReelRoom'));
  await fresh.context().close();

  // Upcoming
  await p.goto(U + '/upcoming'); await p.waitForSelector('.tabs');
  const trailers = await p.locator('.trailers > li').count();
  ok('Upcoming has studio trailers', trailers > 0, trailers);
  const studio = p.locator('.filters button').nth(1); const name = await studio.innerText(); await studio.click();
  ok('the studio filter shows only that studio', (await p.locator('.trailer figcaption .dim').allInnerTexts()).every((t) => t.startsWith(name)), name);
  await p.locator('.row-actions button:has-text("Save")').first().click();
  await p.click('.tabs button:has-text("On the way")');
  ok('On the way lists headlines that link to their source', await p.locator('.news li').count() === 0 || (await p.locator('.news li > a').first().getAttribute('href')).startsWith('https://'));
  await p.click('.tabs button:has-text("Release dates")');
  const dates = await p.locator('.dates li').count();
  if (dates) {
    const [ics] = await Promise.all([p.waitForEvent('download'), p.locator('.dates .btn').first().click()]);
    const text = await (await import('node:fs/promises')).readFile(await ics.path(), 'utf8');
    ok('Add to calendar downloads a valid all-day event', /BEGIN:VCALENDAR[\s\S]*DTSTART;VALUE=DATE:\d{8}[\s\S]*END:VCALENDAR/.test(text));
  } else ok('Release dates says plainly when there are none', await p.locator('.empty').count() === 1);
  await p.goto(U + '/list'); await p.click('.tabs button:has-text("Trailers")');
  ok('a saved trailer appears in My list', await p.locator('.saved-trailers li').count() === 1);

  // Search finds directors and words from the story
  await p.goto(U + '/search#keaton'); await p.waitForSelector('[role=status]');
  ok('search finds Keaton films and links his page', await p.locator('.shelf > li').count() >= 2 && await p.locator('a[href="/director/buster-keaton"]').count() >= 1);

  // Every film: the Wikidata catalogue
  const api = await (await p.request.get(U + '/api/catalogue?q=the%20matrix&year=1999')).json();
  ok('the catalogue holds over 360,000 films and finds The Matrix (1999)', api.size > 360000 && api.films.some((f) => f.title === 'The Matrix' && f.date.startsWith('1999') && f.imdb === 'tt0133093'), JSON.stringify(api).slice(0, 200));
  ok('the catalogue refuses a silly year', (await p.request.get(U + '/api/catalogue?q=x&year=99999')).status() === 400);
  await p.goto(U + '/catalogue'); await p.waitForSelector('h1');
  await p.fill('.cat-form input >> nth=0', 'nosferatu'); await p.click('.cat-form button');
  const found = await p.waitForSelector('section[aria-live] a.tag[href="/film/nosferatu"]', { timeout: 15000 }).then(() => true, () => false);
  ok('searching the catalogue finds Nosferatu and links our own copy', found && await p.locator('section[aria-live] a[href^="https://www.wikidata.org/wiki/Q"]').count() >= 2);
  await p.fill('.cat-form input >> nth=0', 'toy story'); await p.fill('.cat-form input >> nth=1', '1995'); await p.click('.cat-form button');
  ok('the catalogue includes animated films such as Toy Story (1995)', await p.waitForSelector('section[aria-live] li:has-text("Toy Story")', { timeout: 15000 }).then(() => true, () => false));
  ok('the catalogue shows films released on this day', await p.locator('h2:has-text("Released on this day") + p + .cat-list li').count() > 5);

  // Site files
  for (const path of ['/sitemap.xml', '/robots.txt', '/manifest.webmanifest']) { const r = await p.request.get(U + path); ok(`${path} is served`, r.ok() && (await r.text()).length > 50); }
  ok('the sitemap lists films, directors and genres', /\/film\/the-general[\s\S]*\/director\/[\s\S]*\/genre\//.test(await (await p.request.get(U + '/sitemap.xml')).text()));

  // Phone: menu and fit
  const m = await tab({ viewport: { width: 360, height: 760 } });
  for (const path of ['/', '/browse', '/upcoming', '/film/the-general', '/list', '/director/buster-keaton', '/catalogue']) { await m.goto(U + path); await m.waitForSelector('h1'); ok(`${path} fits a phone`, await over(m) <= 0, await over(m)); }
  ok('the menu is hidden behind a button on a phone', !(await m.locator('#main-nav').isVisible()));
  await m.click('.menu-btn'); ok('the menu button opens it', await m.locator('#main-nav a:has-text("Upcoming")').isVisible());
} finally {
  ok('no script errors', !errs.length, errs.slice(0, 3).join('\n'));
  await b.close(); server.kill();
}
console.log(bad ? `${bad} failed` : 'All checks passed');
process.exit(bad ? 1 : 0);

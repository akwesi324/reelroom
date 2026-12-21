# ReelRoom

Watch classic films free and in full, on your own or in step with friends. Live at https://reelroom-ashen.vercel.app

- **Full films.** Sixteen films that are in the public domain in the United States, streamed from the Internet Archive.
- **Watch together.** Open a room, send the link, and play, pause and skip work for everyone in it, with a chat and reactions beside the film. No accounts.
- **Carry on watching.** Your place in each film and your list are kept in your own browser.
- **Trailers.** Thirteen modern films with their trailers from YouTube.

Rooms hold up to 30 people. Nothing said in them is stored, and a room ends when the last person leaves.

## Run it

```bash
npm install
npm run dev
```

Watch rooms use WebSockets on Vercel Functions, so they work on a Vercel deployment and not under `next dev`.

## Where things are

| Path | What it does |
| --- | --- |
| `src/lib/films.ts` | The films. Add one here and it appears everywhere. |
| `src/components/ui.tsx` | Header, home page, search, saved list |
| `src/components/Watch.tsx` | The player and the watch room |
| `src/app/api/room/route.ts` | Keeps everyone in a room in step |

Rooms live in the memory of one server instance. That suits a small audience; a busy site would need a shared store such as Redis so rooms can span instances.

## Credits

Films from the [Internet Archive](https://archive.org). Classic posters from [Wikimedia Commons](https://commons.wikimedia.org) and Wikipedia. Modern posters from [TMDB](https://www.themoviedb.org); this product is not endorsed or certified by TMDB. Copyright in modern posters and trailers belongs to their owners.

&copy; Masked Group 2026. All rights reserved.

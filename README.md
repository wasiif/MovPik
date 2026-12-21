# Movpik

[Movpik is live at movpik.wasiif.tech](https://movpik.wasiif.tech).

Movpik recommends one movie or series for the mood you are in, with a few backups so you are never stuck scrolling. Pick a mood from the carousel, add optional constraints, and get a single pick with a short reason and streaming links where available.

## Highlights

- Mood-first carousel with keyboard and reduced-motion support.
- Optional context: watch time, company, language, format, and streaming platforms.
- Dark and light themes; the choice lasts for the current visit only.
- TMDB-only catalogue and ratings; JustWatch links where available.
- No accounts, database, cookies, or browser storage.
- Server-side recommendation logic kept separate from the UI.

## Stack

- SvelteKit with Svelte 5 runes
- TypeScript
- Plain CSS design tokens
- Phosphor icons
- TMDB API
- Vercel adapter

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env` from `.env.example` and add your TMDB credential:

   ```bash
   cp .env.example .env
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

4. Open the local URL printed by Vite.

## Environment

| Variable | Required | Description |
| --- | --- | --- |
| `TMDB_API_KEY` | Yes | TMDB API key. Used only in server routes. |
| `TMDB_API_READ_ACCESS_KEY` | No | TMDB read access token. Used as a fallback when present. |

Create credentials in [TMDB API settings](https://www.themoviedb.org/settings/api). Never commit `.env`; it is ignored by Git. Values are read at runtime, so Vercel environment variables can be changed without baking them into the bundle.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run check` | Sync SvelteKit and run `svelte-check`. |
| `npm run build` | Build the production bundle. |
| `npm run preview` | Preview the production build locally. |
| `npm run check:keys` | Verify the TMDB credential through the local server. |
| `npm run check:mood` | Print mood plan output. |
| `npm run check:rank` | Check the ranker with sample data. |
| `npm run scenarios` | Print sample picks across hand-written mood scenarios. |
| `npm run providers` | Fetch and print current provider IDs. |

## How it works

The mood mapper and ranker live in `src/lib/mood.ts` and `src/lib/rank.ts`. The `/api/pick` server route turns the selected mood and context into a shortlist, filters excluded titles, and returns one hero pick plus backups. The UI only renders that response; no recommendation decisions happen in the browser.

## Privacy

Movpik does not use a database, accounts, cookies, or `localStorage`. Seen and skipped titles stay in memory for the current visit and reset when the tab is refreshed or closed.

## Deployment

The project uses `@sveltejs/adapter-vercel`. Deploy the repository to Vercel, add `TMDB_API_KEY` as an environment variable, and attach `movpik.wasiif.tech` to the production deployment.

## Attribution

Movie data and ratings come from [TMDB](https://www.themoviedb.org/). Streaming availability is provided by [JustWatch](https://www.justwatch.com/). This product is not endorsed or certified by TMDB or JustWatch.

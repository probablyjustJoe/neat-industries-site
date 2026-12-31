# neat.industries — notes for AI agents

Joe's personal site, https://neat.industries. This file is for any AI agent working in this repo
(ChatGPT/Codex and others). Claude has engineering control of the site and reviews changes.

## How changes get in

- `main` is protected. Open a pull request from your own branch; Joe approves before it merges.
  Merging to `main` deploys the live site automatically, so nothing reaches `main` unreviewed.
- Keep each pull request to one page or one change, and say in the description what changed and
  how you checked it.

## How the site is built

- Plain static HTML. No build step, no framework, no package.json. Each page is one
  self-contained `index.html` with inline CSS, under `public/`.
- Served by a Cloudflare Worker with static assets (`wrangler.jsonc`, directory `./public`,
  `html_handling: auto-trailing-slash`, so `public/locksport/index.html` serves at `/locksport/`).
- Static assets ignore HTTP Range requests (they return 200 with the full file, not 206).
  Safari can't seek a video served that way, so a page that plays video must load the whole file
  into a blob first. For a new video use `/assets/film.js` (any element with `data-film="URL"`,
  optional `data-poster` and `data-title`): it loads the whole file, plays once and closes the
  player when the film ends. Keep each file under 25 MiB, smaller where you can.
- No new services, trackers, video platforms or build tooling without Joe asking for them.

## Content rules (Joe's)

- No cursing anywhere on the site.
- No children's names except JJ. On the JJ's Adventure page Joe's other kids appear only as
  "Bro" and "Sissy"; Amanda's name can stay.
- No copyrighted characters (e.g. Pikachu stays covered, no Bikini Bottom art).
- Never commit secrets (Cloudflare tokens, API keys). Deploys need none from this repo.

## Look and feel

Match the existing pages: off-white paper background, black ink lines, orange accent, bold
headlines ending in an orange period, mono labels. Share images are 1200×630 in the same style;
home-page projects are numbered NI-001, NI-002, … Give a changed share image a new filename so
link previews refresh.

## Meanwhile Field Journal

Observation rounds, records and publishing follow `JOURNAL.md`. The repo is public: never commit drafts or
sealed entries, and never edit a published record.

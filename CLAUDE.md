# neat.industries site

Joe's personal site, https://neat.industries. Claude has engineering control (Joe, 2026-12-02).

## How it's built and deployed

- Plain static HTML. No build step, no framework, no package.json. Each page is one
  self-contained `index.html` with inline CSS.
- Served by a Cloudflare Worker with static assets (`wrangler.jsonc`, worker name
  `neat-industries-web`), directory `./public`.
- Deploys automatically on push to `main` (Cloudflare connected to this GitHub repo).
  Don't hand Joe dashboard steps for routine changes: edit, commit, push.
- The repo is public (Joe, 2026-12-14). `main` has a ruleset ("Protect main"): pull request with
  1 approval, no force pushes or deletion; repository admins bypass, which covers Claude's pushes.
  ChatGPT/Codex works by pull request; review its PRs against `AGENTS.md` before Joe approves.
- Static assets ignore Range requests, so video must load in full (see `AGENTS.md`).
- `html_handling: auto-trailing-slash` — `public/remote-brain/index.html` serves at `/remote-brain/`.

## Layout

- `public/index.html` — home page
- `public/remote-brain/` — Remote Brain explainer page and its assets (`assets/*.webp`, `social.png`)

## Working rules

- Verify after each push by fetching the live URL.
- Content about Remote Brain must match what's approved in `probablyjustJoe/remote-brain`
  (`active/projects/remote-brain.md`, `active/decisions.md`). Joe's personal data and
  implementation details beyond what's already public stay off the site.
- Never commit secrets (Cloudflare tokens, API keys). Deploy needs none from this repo.
- When something must be done in the Cloudflare dashboard, check Cloudflare's current docs
  first and give Joe one exact step at a time.

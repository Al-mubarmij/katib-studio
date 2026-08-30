# How the public site deploys

This explains the files in `apps/web/deploy/`, `apps/web/wrangler.jsonc`, and the
generated files under `apps/web/public/`. Plain English, no jargon left
unexplained.

## The two pieces Cloudflare serves

The site is built by Astro into `apps/web/dist/` (plain HTML, CSS, JS, images —
no server). Cloudflare Workers ("Workers Static Assets") serves that folder
directly for almost every request. For exactly one path, `/`, a small script
(the "Worker") runs first and decides which language to send the visitor to.

- **Static files** (`dist/`) are served by Cloudflare's own static-file layer.
  `public/_headers` tells that layer which HTTP headers to add to its
  responses (security headers, caching rules).
- **The `/` request** is intercepted by `deploy/language-gate-worker.mjs`
  before it ever reaches the static-file layer (`wrangler.jsonc` sets
  `run_worker_first: ["/"]` — only that one path). It looks at the visitor's
  language preference and sends a redirect to `/en/` (and, once Arabic ships,
  possibly `/ar/`).

## Why there's a shared `headers.mjs` file at all

Cloudflare's own documentation says `_headers` rules do **not** apply to a
response the Worker script builds itself, even for the same URL. So if
`language-gate-worker.mjs` just wrote its own header list by hand, and
`_headers` had a different (or later-edited) list, the two would quietly stop
matching — the redirect page would be missing security headers the rest of
the site has.

The fix: `deploy/headers.mjs` is the **one** place the header values are
written. Everything else reads from it:

- `apps/web/scripts/generate-headers.mjs` imports it and writes
  `apps/web/public/_headers`. **`public/_headers` is a generated file** — it
  has a comment at the top saying so. Don't hand-edit it; edit
  `deploy/headers.mjs` and regenerate.
- `deploy/language-gate-worker.mjs` imports the same file's
  `applySecurityHeaders()` function and calls it on every response it
  returns, including the fallback case where it just hands back the static
  gate page.
- `apps/web/scripts/headers-check.mjs` is the automatic check that the two
  haven't drifted apart. It's meant to run as part of this package's normal
  gate (alongside `pnpm run parity`, `pnpm run links`, etc.) — see "What is
  NOT automated" below for why it isn't wired into `package.json` yet.

## The files, one by one

- **`deploy/headers.mjs`** — the header values (Content-Security-Policy,
  Strict-Transport-Security, and the rest), plus the caching rule for Astro's
  hashed build files, plus small helper functions. Every value has a comment
  saying which real document it came from. This is the file to edit if a
  header needs to change.
- **`deploy/language-gate-worker.mjs`** — the Worker script. Reads a
  `katib-lang` cookie or the browser's `Accept-Language` header, and redirects
  to whichever language is actually live (`en` only, right now — read from
  `src/i18n/config.ts`, never hardcoded here). If it can't tell, it shows the
  plain "choose a language" page instead of guessing.
- **`wrangler.jsonc`** — tells Cloudflare's deploy tool (`wrangler`) about this
  Worker: its name (`katib-web`), where the built site lives (`./dist`), and
  that `language-gate-worker.mjs` should run for `/` only.
- **`public/_headers`** — generated (see above). Read by Cloudflare's
  static-file layer.
- **`public/robots.txt`** — tells search engines they can crawl the whole
  site, and where the sitemap is. (It has no effect on `app.katibstudio.com` —
  that's a different address with its own settings.)
- **`public/.well-known/security.txt`** — a standard file (RFC 9116) telling
  security researchers how to report a vulnerability. **Its `Expires` date is
  a placeholder and needs a real one before this goes live — see this
  report's STOPPED ON section.**
- **`scripts/generate-headers.mjs`** — regenerates `public/_headers` from
  `deploy/headers.mjs`. Run this after editing `headers.mjs`:
  ```
  node apps/web/scripts/generate-headers.mjs
  ```
- **`scripts/headers-check.mjs`** — the automatic check described above. Run
  it with:
  ```
  node apps/web/scripts/headers-check.mjs
  ```

## How an actual deploy would work

This was **not** run or tested as part of building these files (deploys,
`wrangler`, and dev servers were explicitly out of scope for this pass). The
intended sequence, for whoever runs it:

1. `pnpm --filter @katib/web build` — produces `dist/`.
2. `node apps/web/scripts/headers-check.mjs` — confirms the header files agree
   before deploying.
3. From `apps/web/`: `npx wrangler deploy` — reads `wrangler.jsonc`, uploads
   `dist/` plus the Worker script, and publishes.

## What is NOT automated here

- **Nothing was deployed.** No `wrangler` command was run against a real
  Cloudflare account.
- **`headers-check.mjs` is not wired into `package.json`'s `gate` script or
  CI.** Adding it there means touching `package.json`, which was explicitly
  off-limits for this pass. Whoever picks this up next should add a line like
  `"deploy:check": "node scripts/headers-check.mjs"` to `package.json` and
  fold it into the `gate` script.
- **DNS, the `katibstudio.com` domain itself, and TLS** are not part of this
  file set at all — that's the domain-cutover work described in
  `KATIB-STUDIO-360/03-WEB-AND-DEPLOYMENT.md` §6, unrelated to what ships in
  this folder.
- **HSTS `preload` submission** (adding the domain to browsers' built-in
  preload list at hstspreload.org) is deliberately not done — the header ships
  without `preload`, on purpose, until HTTPS has been live and verified for a
  while. Preload is close to a one-way door (very hard to undo quickly), so
  it's a separate, later, deliberate step for a human, not something a config
  file should opt into by default.
- **The `security.txt` `Expires` date** must be replaced with a real date by
  whoever deploys this — see STOPPED ON in the accompanying report.
- **Whether the Worker's TypeScript import
  (`../src/i18n/config.ts`) actually bundles cleanly with a plain
  `wrangler deploy`** has not been confirmed by actually running `wrangler`.
  It should work (Cloudflare's deploy tool bundles TypeScript automatically),
  but the first real deploy is the real test.
- **Preview-deployment `noindex`** (making sure a Cloudflare preview URL,
  as opposed to the real `katibstudio.com`, doesn't get indexed) is not
  handled by anything in this folder. The Worker only runs for `/`, so it
  can't stamp every page with a preview-only header without either running
  for every request (a cost/latency trade-off nobody has decided on for this
  site) or Cloudflare offering some other preview-specific mechanism. Flagged,
  not solved, here.

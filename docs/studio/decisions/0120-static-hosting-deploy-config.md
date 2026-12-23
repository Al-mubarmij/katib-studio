# 0120 — The static-host deploy config ships beside the build

**Status:** Accepted (2026-08-26). Unit 4 of the launch-hygiene phase (ADR 0116).
Grounded by [`../research/static-hosting-vite-pwa.md`](../research/static-hosting-vite-pwa.md)
(vite-plugin-pwa's own deployment docs + Cloudflare Pages' `_headers` docs, transcribed);
build spec
[`../reference/launch-hygiene-grounding-2026-08-26.md`](../reference/launch-hygiene-grounding-2026-08-26.md) §4.

## Context

The PWA build is complete and live-verified (ADRs 0113/0115) and `vite build` produces a
correct static bundle (`dist/`: `index.html`, `sw.js`, `workbox-*.js`,
`manifest.webmanifest`, hashed `assets/`, fonts, icons). What was missing is the
deploy-TIME half: a static host serves that bundle with the wrong defaults unless told
otherwise — most dangerously a long-cached `sw.js`, which wedges every installed writer
on a stale app until the cache expires (the exact failure vite-plugin-pwa's deployment
docs exist to prevent).

## Decision

_Rewritten 2026-12-23 to the current state (ADR 0221 rule 3); the path here is in the addenda below._

Ship the smallest genuinely host-agnostic config, transcribed — not invented — from
vite-plugin-pwa's own deployment documentation, in `apps/studio/public/`
(Vite copies `public/` into `dist/` verbatim, so it lands beside the bundle it
configures):

1. **`_headers`** (read by both Netlify and Cloudflare Pages): `manifest.webmanifest`
   gets `Content-Type: application/manifest+json`; `sw.js` and `index.html` get
   `Cache-Control: public, max-age=0, must-revalidate` (never long-cached), and so does
   `assets/*` (Vite's content-hashed output): the rule covers the answer for a file that is
   not there as well, and that answer must never be kept.
2. **A missing file is answered 404**, with `public/404.html`, by
   `assets.not_found_handling: "404-page"` in the root `wrangler.jsonc`. The studio has one
   address, `/`, and no router, so no other path needs `index.html`. There is no
   `_redirects` in `public/`: Workers static assets refuses the fallback rule at deploy
   (addendum of 2026-08-29). `404.html` is left out of the offline copy.

`_headers` carries comments, which Cloudflare's parser takes. **No `vercel.json`**: a
different mechanism for a host that has not been chosen; adding it would be speculative
(spec §4).

**Guard:** `apps/studio/src/app/deployConfig.test.ts` — the `_headers` rules must exist in
`public/`, `wrangler.jsonc` must answer a missing file with 404 and the page must be there,
and `_redirects` must stay gone; since Vite's public-dir passthrough is verbatim, guarding
the source guards the shipped bundle.

**Live verification (2026-08-26, this unit's own):** from the BUILT output served
statically (`vite preview`, port 4173, fresh navigation): the app loads (root rendered,
title "Katib Studio"), the service worker registers, reaches `activated`, and
**controls the page** (`navigator.serviceWorker.controller` true, script
`/sw.js`), and `/_headers` + `/_redirects` are served beside the bundle. State read in
a separate call from the navigation, per the harness-blindness rules. (`vite preview`
serves the files but does not APPLY host header rules — the header semantics are the
hosts' own, which is why the config is transcribed from the hosts' documentation
rather than locally invented.)

_History — item 2 and the guard line as this unit shipped them on 2026-08-26, kept verbatim (rewritten 2026-09-11, ADR 0221 rule 3):_

> 2. **`_redirects`**: the SPA fallback `/*  /index.html  200`. The app has no client-side
>    router today, but every official deploy example the corpus checked ships the fallback
>    unconditionally — kept for the same reason (a deep-linked or reloaded path must not
>    404), and it costs one line.
>
> Both files carry no comments — the transcribed pattern has none, and comment support
> was not verified across both hosts' parsers (the "no invented config" rule).
>
> **Guard:** `apps/studio/src/app/deployConfig.test.ts` (+2) — the four `_headers` rules
> and the fallback line must exist in `public/`; since Vite's public-dir passthrough is
> verbatim, guarding the source guards the shipped bundle.

## Consequences


- Any Netlify/Cloudflare Pages deploy of `dist/` now gets correct SW update behavior,
  immutable asset caching, and deep-link fallback with zero host-side configuration.
- One nuance stays open, recorded honestly (corpus entry §6): Cloudflare Pages'
  handling of a 200-status `_redirects` rewrite has an unresolved edge — if Cloudflare
  is the chosen host, verify the fallback on a real deploy before trusting it. Which
  host is chosen is a later, owner-adjacent decision; nothing here commits to one.
- Studio tests 1718 → 1720; core unchanged at 1101.

## Addendum (2026-08-29) — the real deploy answered the open nuance: the rule is refused

The nuance above resolved on the first real Cloudflare deploy (the ADR 0150 test
channel), with a sharper answer than "unreliable": **Workers static assets rejects
`/* /index.html 200` at deploy time** — "Infinite loop detected in this rule. This
would cause a redirect to strip `.html` or `/index` and end up triggering this rule
again [code: 100324]" — because that platform strips `.html`/`/index` itself and does
SPA fallback through config, not through `_redirects`. The fallback now lives in root
`wrangler.jsonc` as `assets.not_found_handling: "single-page-application"` (ADR 0150
addendum), and `_redirects` is DELETED — its one rule was that fallback. `_headers`
stays, confirmed parsed by the same platform. If a future host is Pages-shaped rather
than Workers-shaped, the rule comes back with that host's own verification.

## Addendum (2026-12-23) — a missing file was answered with the app, and could be kept

Found right after a deploy: two files on app.katibstudio.com differed from the build for a few seconds, then matched. While a version spreads, "HTML and asset requests may use different versions" (Cloudflare, static assets, billing and limitations). With the single-page fallback, a script the server did not have yet was answered with `index.html`, status 200, under the year-long rule for `/assets/*`: seen on the live host with a made-up file name, and on Cloudflare's own local server.

The offline copy made it last. Workbox takes any answer below 400 for a file it stores (`PrecacheStrategy.js`, 7.4.1), and asks for a hashed file through the browser's cache (`PrecacheController.js`), so a page stored as a script stayed until that script's name changed. What a writer who met it would see is a part of the studio that does not open. Nobody has reported one.

Both ways were run in Chromium on Cloudflare's local server, this build with one script taken away and then put back (the policy's `upgrade-insecure-requests` left out, since that server has no HTTPS). Old rules: the page was stored as the script, and was still there once the script was back. New rules: nothing was stored, and the script itself was stored at the next visit.

Now the file is a 404, the offline copy refuses to install on it and the browser tries again later, and no answer under `/assets/*` is kept without asking. The cost is a short check for each file on a visit with no offline copy yet; a visit with one is served from it, as before.

Seen on the live site in the push that carried the fix: for a few seconds two scripts and a stylesheet were answered with a 4,513-byte `text/html`, the size of `index.html`, and 45 seconds later each was the built file. After it, a made-up name under `/assets/` answers 404 with `max-age=0`, and a fresh browser's offline copy holds 215 files, none of them a page in a script's place.

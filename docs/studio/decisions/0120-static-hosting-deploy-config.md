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

Ship the smallest genuinely host-agnostic config, transcribed — not invented — from
vite-plugin-pwa's own deployment documentation, as two files in `apps/studio/public/`
(Vite copies `public/` into `dist/` verbatim, so they land beside the bundle they
configure):

1. **`_headers`** (read by both Netlify and Cloudflare Pages): `manifest.webmanifest`
   gets `Content-Type: application/manifest+json`; `sw.js` and `index.html` get
   `Cache-Control: public, max-age=0, must-revalidate` (never long-cached); `assets/*`
   (Vite's content-hashed output) gets `max-age=31536000, immutable`.
2. **`_redirects`**: the SPA fallback `/*  /index.html  200`. The app has no client-side
   router today, but every official deploy example the corpus checked ships the fallback
   unconditionally — kept for the same reason (a deep-linked or reloaded path must not
   404), and it costs one line.

Both files carry no comments — the transcribed pattern has none, and comment support
was not verified across both hosts' parsers (the "no invented config" rule).
**No `vercel.json`** — a different mechanism for a host that has not been chosen;
adding it would be speculative (spec §4). **No change to `vite.config.ts`** — the build
config belongs to ADRs 0113/0115 and this unit deliberately does not touch it.

**Guard:** `apps/studio/src/app/deployConfig.test.ts` (+2) — the four `_headers` rules
and the fallback line must exist in `public/`; since Vite's public-dir passthrough is
verbatim, guarding the source guards the shipped bundle.

**Live verification (2026-08-26, this unit's own):** from the BUILT output served
statically (`vite preview`, port 4173, fresh navigation): the app loads (root rendered,
title "Katib Studio"), the service worker registers, reaches `activated`, and
**controls the page** (`navigator.serviceWorker.controller` true, script
`/sw.js`), and `/_headers` + `/_redirects` are served beside the bundle. State read in
a separate call from the navigation, per the harness-blindness rules. (`vite preview`
serves the files but does not APPLY host header rules — the header semantics are the
hosts' own, which is why the config is transcribed from the hosts' documentation
rather than locally invented.)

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

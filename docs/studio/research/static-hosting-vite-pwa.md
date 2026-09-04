# Static hosting a Vite + vite-plugin-pwa app

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** vite-plugin-pwa's own Deployment docs (vite-pwa-org.netlify.app) transcribed for headers/redirects per static host (Netlify, Cloudflare Pages, Vercel, GitHub Pages), the correct Cache-Control split between `sw.js`/`manifest.webmanifest` and hashed `assets/*`, the SPA-fallback convention and why a router-less app still wants it, and the `_headers`/`_redirects` file convention and which hosts read which. Checked 2026-08-26.

_IMPLEMENTATION grounding for the launch-hygiene phase (`../reference/launch-hygiene-grounding-2026-08-26.md` §4). The studio builds to `apps/studio/dist/` (index.html, sw.js, workbox-*.js, manifest.webmanifest, assets/, fonts/, icons — confirmed on disk) via `vite-plugin-pwa`'s `generateSW` strategy (per `local-first-data-safety.md` §2, already in the corpus — that entry covers the PWA/manifest/service-worker CHOICE; this entry covers how to correctly SERVE the resulting build from a static host, a gap that entry didn't cover). Primary source: vite-plugin-pwa's own Deployment docs, `vite-pwa-org.netlify.app/deployment/`. Checked 2026-08-26, all fetched directly._

## 1. The plugin's own docs, and an honest gap

`vite-pwa-org.netlify.app/deployment/` (the index page) names exactly **five** hosts with their own dedicated sub-pages: **Netlify, AWS Amplify, Vercel, NGINX, Apache**. It does **not** have a dedicated Cloudflare Pages or GitHub Pages page — confirmed by a direct 404 at `deployment/cloudflare`. This is worth stating plainly rather than inventing a Cloudflare/GitHub Pages page that doesn't exist: this repo's own host-agnostic config should be built from the plugin's general principles (below) plus Cloudflare's own official docs (§4), not from a vite-plugin-pwa-authored Cloudflare guide, because none exists.

**Universal rule, stated on the index page itself** (quoted): *"Double check that **you do not** have caching features enabled, especially `immutable`, on locations like: `/`, `/sw.js`, `/index.html`, `/manifest.webmanifest`."* Cache control on those paths should be "as low as possible if not hashed files" — i.e. the whole deployment problem for any host reduces to the same two rules: (a) never let the app shell / service worker / manifest be cached long-term, because a stale copy of any of them can pin a visitor to an old build indefinitely; (b) do let genuinely hashed files (`assets/*`) cache forever, because a new build always gets new filenames.

Also confirmed on the index page: **serve `manifest.webmanifest` with the `application/manifest+json` MIME type** — a requirement every per-host page below independently repeats, so it is a real, load-bearing cross-host rule, not a one-off.

## 2. Netlify — the plugin's own prescribed `netlify.toml`, quoted verbatim

Fetched directly from `vite-pwa-org.netlify.app/deployment/netlify`:

```toml
[build]
  publish = "dist"
  command = "pnpm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/manifest.webmanifest"
  [headers.values]
    Content-Type = "application/manifest+json"

[[headers]]
  for = "/assets/*"
  [headers.values]
    cache-control = '''
    max-age=31536000,
    immutable
    '''
```

Notable: the doc's own example ships a **wildcard `/* → /index.html` rewrite (`status = 200`) unconditionally** — see §5 for why this matters even though this app has no client-side router. HTTPS is automatic on Netlify per the doc ("Netlify will redirect automatically, so you don't worry about it"), so no explicit HTTP→HTTPS rule is needed there.

## 3. Vercel — the plugin's own prescribed `vercel.json`, quoted verbatim (reconstructed from the fetched headers array)

Fetched directly from `vite-pwa-org.netlify.app/deployment/vercel`; the doc's `headers` array plus rewrite:

```json
{
  "headers": [
    {
      "source": "/(.*).html",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }]
    },
    {
      "source": "/sw.js",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }]
    },
    {
      "source": "/manifest.webmanifest",
      "headers": [{ "key": "Content-Type", "value": "application/manifest+json" }]
    },
    {
      "source": "/assets/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "max-age=31536000, immutable" }]
    }
  ],
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Same shape as Netlify: HTML and the service worker get `max-age=0, must-revalidate` (check every time, never trust a cached copy); `assets/*` gets a full year, `immutable`; the manifest gets its MIME type fixed explicitly; and a full wildcard rewrite to `index.html` is present here too, again unconditional on having client routes.

## 4. Apache — confirmed narrower: only the MIME type is prescribed

Fetched directly from `vite-pwa-org.netlify.app/deployment/apache`. The page's only Vite-PWA-specific prescription is the manifest MIME type via `mod_mime`:

```
<IfModule mod_mime.c>
   AddType application/manifest+json webmanifest
</IfModule>
```

The page also shows a generic `httpd.conf` VirtualHost example with HTTP→HTTPS redirection, but — honestly noted — **no SPA-fallback or asset cache-control directives specific to this plugin were found on this page**; those would need ordinary Apache `.htaccess`/`mod_rewrite` and `mod_expires` knowledge, not anything vite-plugin-pwa-specific. Not pursued further since this repo is not targeting Apache.

## 5. SPA fallback — this app has NO client-side router, and the fallback is still standard practice; here is why

Confirmed by direct code check: `grep` across `apps/studio/src` for a router import turns up nothing — the studio is a single `index.html` with no client-side routes. Yet **both of the plugin's own official examples above (Netlify's `[[redirects]] from = "/*" to = "/index.html" status = 200`, Vercel's `"source": "/(.*)", "destination": "/index.html"`) ship the full wildcard-to-index-html fallback with no caveat conditioning it on having real routes.** That is direct, confirmed evidence — not an inference — that vite-plugin-pwa's own maintainers treat this as a standard, unconditional part of a PWA deployment, not something only routed SPAs need.

**Reasoned account of why (own reasoning from the confirmed evidence, flagged as such — the plugin's docs don't spell out the "why" in prose)**: a PWA's manifest can declare `start_url`, `scope`, and (if the app ever adds them) `shortcuts` or a `share_target` — all of which are just paths a browser or OS may request directly, with no guarantee they exist as a literal file on the static host. An installed PWA that hits a host's raw 404 page instead of the app shell breaks the "it behaves like an app" promise the installation itself made. A router-less app has fewer such paths today than the fallback rule accounts for, but the rule costs nothing to keep (worst case, an unrecognized path serves the same `index.html` an exact-match request would have served anyway) and removes a whole class of "why did installing this app show me a raw host error page" reports. Recommendation: keep the wildcard fallback even though there are no routes to fall back FOR yet — it is cheap insurance against exactly the manifest-driven paths above, and both reference configs already include it as a matter of course.

## 6. `_headers` / `_redirects` — which hosts read them, and one confirmed real gotcha

- **Netlify** originated the `_headers`/`_redirects` file convention (a plain text file in the publish directory, read at deploy time) — confirmed via Netlify's own docs being the canonical source developers cite (search-indexed corroboration, not independently fetched from Netlify's own docs this pass since the vite-plugin-pwa Netlify page already gave the equivalent `netlify.toml` form directly).
- **Cloudflare Pages reads the same file names and a closely compatible syntax.** Confirmed directly from Cloudflare's own docs (`developers.cloudflare.com/pages/configuration/headers/`, fetched 2026-08-26): the `_headers` file format is `[url]` on one line, an indented `[name]: [value]` list beneath it — and the doc's own worked example is a hashed-asset caching rule nearly identical in shape to Netlify's:
  ```
  /static/*
    Cache-Control: public, max-age=31556952, immutable
  ```
  (Note the max-age value differs slightly from Netlify's/Vercel's `31536000` — `31556952` is a Julian year (365.2425 days), `31536000` is a calendar year (365 days); both mean "cache effectively forever," the difference is cosmetic, not a real disagreement to resolve.)
- **One genuinely mixed/unconfirmed point, stated honestly**: secondary sources (a "Migrating from Netlify to Pages" community/blog search summary) claimed Cloudflare Pages does **not** support Netlify's `status = 200` "rewrite/proxy" trick in `_redirects` the same way Netlify does. Cloudflare's own official redirects doc, fetched directly, DOES mention "proxying with status code 200" as a real feature of Cloudflare Pages redirects — which appears to contradict that secondary claim, but this pass could not fetch a clean side-by-side confirmation of exactly how Cloudflare's 200-status behavior differs from Netlify's (the specific page section wasn't retrievable via this tooling). **Flagged as unresolved** — if a real Cloudflare Pages deploy is attempted, verify the SPA-fallback rewrite actually works with a live test rather than trusting either source blindly.
- **Vercel and GitHub Pages do not read `_headers`/`_redirects`** — Vercel uses its own `vercel.json` (§3); GitHub Pages has no headers/redirects mechanism at all (it is pure static file serving with no config file for this purpose — confirmed by the complete absence of any such file in every GitHub Pages guide surfaced this pass, a negative result, not an oversight).

## 7. GitHub Pages — not in vite-plugin-pwa's own docs; one real, sourced gotcha if ever used

Not covered by vite-plugin-pwa's own deployment pages at all (§1). Search of the plugin's own GitHub issue tracker (`github.com/vite-pwa/vite-plugin-pwa`, issues #669, #4, #263, #764 — titles and summaries only, not fetched verbatim) shows a real, recurring, maintainer-acknowledged class of bug: **GitHub Pages serves from a subdirectory path (`/repo-name/`) by default, and the plugin's manifest/service-worker paths are not subdirectory-aware out of the box** — needing Vite's own `base` config and the plugin's own `scope`/`base` options set to match, or the service worker 404s on registration. **Not relevant to this repo today** (nothing in the phase brief points at GitHub Pages as the chosen host, and the repo is local-only), recorded only so a future host choice doesn't rediscover this by trial and error.

## Verdict — the minimal host-agnostic pattern to ship in this repo

Across every host checked, the same three rules repeat with zero disagreement:
1. `manifest.webmanifest` → `Content-Type: application/manifest+json` (stated by the index page and independently repeated by both Netlify's and Vercel's own examples).
2. `sw.js` / `index.html` / `/` → never long-cached (`max-age=0, must-revalidate` on Vercel; simply absent from any caching rule on Netlify, which the index page's own warning says is exactly the point — don't add caching there).
3. `assets/*` (Vite's hashed output directory) → cache forever, `immutable` (both Netlify and Cloudflare Pages show this as their canonical example rule).

Plus the wildcard SPA-fallback rewrite (§5), present unconditionally in every official example found. A single `apps/studio/public/_headers` file (read by both Netlify and Cloudflare Pages per §6) covering rules 1–3, checked into the repo, is the smallest real change that is genuinely host-agnostic across the two most likely static hosts; Vercel needs its own `vercel.json` if that host is chosen instead, since it does not read `_headers`.

## Sources (fetched 2026-08-26 unless noted)

- [vite-plugin-pwa — Deployment (index)](https://vite-pwa-org.netlify.app/deployment/) — fetched directly.
- [vite-plugin-pwa — Netlify deployment](https://vite-pwa-org.netlify.app/deployment/netlify) — fetched directly.
- [vite-plugin-pwa — Vercel deployment](https://vite-pwa-org.netlify.app/deployment/vercel) — fetched directly.
- [vite-plugin-pwa — Apache deployment](https://vite-pwa-org.netlify.app/deployment/apache) — fetched directly.
- `vite-pwa-org.netlify.app/deployment/cloudflare` — confirmed 404, does not exist.
- [Cloudflare Pages — Headers](https://developers.cloudflare.com/pages/configuration/headers/) — fetched directly.
- [Cloudflare Pages — Redirects](https://developers.cloudflare.com/pages/configuration/redirects/) — fetched directly, but the specific 200-status-vs-Netlify comparison could not be confirmed from this page's retrievable content; flagged unresolved in §6.
- Cloudflare-vs-Netlify `_redirects`/`_headers` compatibility — search-indexed summary of `developers.cloudflare.com/pages/migrations/migrating-from-netlify/` and community posts, not independently fetched verbatim.
- `vite-plugin-pwa` GitHub Pages / base-path issues — search-indexed titles of `github.com/vite-pwa/vite-plugin-pwa` issues #4, #263, #669, #764 — not fetched verbatim, summarized from titles/snippets only.
- Repo facts (build output shape, no client router) — confirmed directly against `apps/studio/dist/` and `grep` over `apps/studio/src` this session, not from any external source.

# 0113 — PWA installability

**Status:** Accepted (2026-08-25). Unit 2 of the data-safety readiness phase (ADR 0111),
implemented exactly from the committed binding spec
[`../reference/data-safety-grounding-2026-08-25.md`](../reference/data-safety-grounding-2026-08-25.md)
§2 and its Cross-cutting notes, with sources in
[`../research/local-first-data-safety.md`](../research/local-first-data-safety.md) §2.
Builds on ADR 0112 (unit 1, persistent storage + the full-storage answer), shipped this
same phase at `ada170b`. The Fraunces-"K" letterform icons this unit shipped were always labelled a stand-in, and **ADR 0152** (2026-08-31) superseded them with the owner-delivered identity mark. Everything else here stands. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_

## Context

The studio shipped no web app manifest and no service worker at all. Two concrete costs,
both named by the deployment assessment (§8 item 1) and the corpus entry: the studio
could never be installed to a home screen or app list, and — the sharper one for
Safari specifically — WebKit's own blog names a home-screen web app as carrying **its
own usage counter**, separate from ordinary Safari browsing, which is the one mechanism
`navigator.storage.persist()` (ADR 0112) does not touch. Neither risk is closed by
persistent storage alone; both need the studio to actually be installable.

## Decision

**1. `vite-plugin-pwa` (`^1.3.0`), `generateSW` mode** (the plugin's default strategy) —
added as a devDependency (`apps/studio/package.json`), since it only runs at build time.
`generateSW` matches the spec's own reasoning: one static bundle, no bespoke routing to
speak of, so Workbox auto-building the whole service worker from declarative config is
the least code that does the job.

**2. The manifest content lives in its own module,**
`apps/studio/src/app/webManifest.ts`, exporting `studioWebManifest`, imported verbatim
into `vite.config.ts`'s `VitePWA({ manifest: studioWebManifest, ... })`. Reason, stated
in the spec itself: `vite.config.ts` is not reachable from Vitest, so a manifest object
written only there would be untestable. `webManifest.test.ts` is what actually checks
the content; `vite.config.ts` just wires it in.

Manifest fields, each either the studio's own existing identity or a documented
Chromium/MDN installability minimum — nothing invented:

- `name`: **"Katib Studio"**, matching `index.html`'s own `<title>`.
- `short_name`: **"Katib"**. This is a TECHNICAL field — the ~12-character home-screen
  label budget Chromium recommends — **not a branding decision**. The spec itself flags
  a live trademark/name-collision risk with an existing Mac App Store app called "Katib
  كاتب" (deployment assessment §8 item 2); this field can be changed later at zero cost
  and is explicitly open to owner override, unlike a domain or a mark would be.
- `start_url`: `/` — the app has one route today (state-based view switching, not URL
  routing, per `AppShell.tsx`'s own header comment).
- `display`: `standalone`.
- `background_color` / `theme_color`: **`#F6F3EC`**, the Warraq paper page token
  (`--w-surface-page`, `packages/ui/src/tokens/warraq.css:72`) — reused, not invented,
  and the SAME value the provisional icons below were generated against. A manifest is
  read by the browser's installability system outside the CSS cascade, so it cannot
  write `var(--w-surface-page)`; the resolved hex is copied into `webManifest.ts` with a
  citing comment, and takes ONE explicit `eslint-disable-next-line no-restricted-syntax`
  (ADR 0004's raw-hex-literal guard) — the one place in the studio a hex literal IS the
  token rather than a bypass of it. This is the first exception to that particular rule;
  it is written down here rather than the rule being loosened in the config.
- `icons`: the three provisional PNGs below — two `any`-purpose sizes (192×192,
  512×512, the Chromium installability minimum) plus a dedicated `maskable` 512×512 for
  Android's adaptive-icon safe zone.

**3. The app icons are EXPLICITLY PROVISIONAL — a letterform transcription, not a
designed identity mark.** Four PNGs already sat in `apps/studio/public/` at the start of
this unit (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`,
`apple-touch-icon.png`), generated natively (Swift/CoreText) from ALREADY-SHIPPED
identity only, and deliberately from nothing else:

- the letterform is the app title's own initial, **"K"**, set in **Fraunces 600** — the
  exact `--w-font-display` face `index.html` already loads for the document title and
  section scene-markers;
- ink **#1C1B1A** (`--w-ink-primary`, `packages/ui/src/tokens/warraq.css:77`) on page
  **#F6F3EC** (`--w-surface-page`, `:72`) — the same Warraq paper tokens the manifest's
  own colors above reuse;
- the glyph occupies roughly **62%** of the frame height on the two `any`-purpose icons,
  **58%** on `apple-touch-icon.png` (180×180, no OS-applied mask to allow for), and a
  smaller **42%** on the maskable variant, sized down and centered specifically for
  Android's adaptive-icon safe zone, which can crop up to the outer ~20% of the frame
  into a circle, square, or squircle depending on the launcher.

This is a transcription of what the studio already ships (a face, an ink, a page), not a
composed mark — **the real app icon is this phase's one owner-only residual decision,
open to owner override at any time**, exactly like `short_name` above. Nothing here
should be read as the studio's finished visual identity.

> **2026-08-31:** that residual is closed — the icon artwork is now the owner-delivered
> identity mark, applied verbatim in ADR 0152 part c; the file names, sizes, and manifest
> wiring above are unchanged.

**4. `registerType: 'prompt'`, never `'autoUpdate'`.** Reasoned directly from ADR
0003/ADR 0011: nothing may silently replace what the writer is looking at, and
`'autoUpdate'` does precisely that — it activates a new service worker and reloads every
open tab automatically the moment new content is available, mid-sentence or not.
`'prompt'` instead calls an `onNeedRefresh` hook and waits for something else to decide
when to act on it.

**5. The registration seam: a small wrapper module, called from a `StudioProvider`
mount effect — not `main.tsx`.** The spec left this choice open and asked for the
reasoning to be written down. Two things settled it:

- `virtual:pwa-register` is a Vite VIRTUAL module — it does not exist as a real file, so
  importing it anywhere makes that file untestable without mocking the exact virtual
  specifier. Isolating that import into its own tiny file,
  `apps/studio/src/shared/pwa/registerStudioSw.ts`, is the SAME one-concern-per-file
  convention `storagePersistence.ts` and `crashBackup.ts` already use — and it means a
  caller's test only ever needs to mock one small, ordinary module path, never a virtual
  specifier.
- Given that wrapper exists, the choice of WHO calls it is exactly ADR 0112's own
  question again, and the same answer applies for the same reason: `main.tsx` has no
  test today and is exactly the kind of file this codebase does not unit-test (it only
  composes providers and mounts the tree), while a mount-time `useEffect` inside
  `StudioProvider` — right beside the persisted-storage boot check ADR 0112 already put
  there — is reachable from the same headless-provider test harness every other provider
  behavior already uses, with no new test infrastructure. So this is not really an
  either/or: the wrapper module is required regardless (to keep the virtual import
  contained), and `StudioProvider` is the natural, already-established site to call it
  from.

The wrapper (`registerStudioSw.ts`) exposes one function taking two callbacks —
`onNeedRefresh: (update: () => void) => void` and `onRegisterError: (error: unknown) =>
void` — and bridges `virtual:pwa-register`'s `registerSW()` return value (the raw
`updateSW(reloadPage?) => Promise<void>`) into a plain `() => void` the caller can hand
straight to a notice's action, never asking the caller to know about the `reloadPage`
argument at all.

**6. The update offer rides the studio's ONE notice slot** (`features/session/notice.ts`
/ `StudioProvider`'s `setNotice`), exactly as the spec required — no new UI component.
When `onNeedRefresh` fires, `StudioProvider` posts:

> **A new version of Katib Studio is ready.** — action: **Reload to update**

as a `{ kind: 'info', sticky: true, action: { label: 'Reload to update', run: update }
}` notice. `sticky: true` because this is an offer, not a status line — it must still be
there whenever the writer next looks, not fade away after ten seconds while they are
mid-sentence. The action's `run` is the plain `update()` the wrapper hands back;
`updateSW(true)` (which reloads the page) fires **only** when the writer clicks it —
never automatically, per ADR 0003/ADR 0011's same "nothing silently replaces what the
writer is looking at" reasoning `registerType: 'prompt'` above already invokes.
`onRegisterError` fails **silently in console only** — the studio works with no service
worker at all (an unsupported browser, a blocked worker, an offline first load), so a
registration failure is never a writer-facing error.

**7. Google Fonts runtime caching**, the Workbox recipe the corpus entry names
(`workbox.runtimeCaching` in `vite.config.ts`): `StaleWhileRevalidate` for the
`fonts.googleapis.com` stylesheet (text that can change), `CacheFirst` for the
`fonts.gstatic.com` font files (immutable once fetched), the same `ExpirationPlugin`
shape the recipe documents (30 entries, one year). **`CacheableResponsePlugin` is
restricted to status **200 only**, NOT the recipe's documented default of 0-or-200** —
per a real, dated Workbox bug the corpus entry cites (`GoogleChrome/workbox#2461`,
`#3303`): caching an opaque status-0 response here can wedge a stale or missing font
until the cache is cleared by hand. This is optional per the spec (the self-hosted
Newsreader fallback already covers the failure case) but cheap to add correctly, so it
shipped in this unit rather than being deferred.

**8. `apple-touch-icon.png` needs its own `<link>` tag** — `vite-plugin-pwa` injects
`<link rel="manifest">` at build time but not the Apple-specific tag, so
`index.html` carries it directly, with a short comment in the file's existing voice.
`includeAssets: ['apple-touch-icon.png']` tells the plugin to precache it even though it
is not one of the manifest's own declared icons.

**9. `vite-plugin-pwa/client` in the studio's `tsconfig.json` `compilerOptions.types`** —
the only way `virtual:pwa-register`'s ambient module declaration becomes visible to
`registerStudioSw.ts`'s `import { registerSW } from 'virtual:pwa-register'`. Without it,
the import resolves to `any`, which silently defeated the a11y/lint gate's
`@typescript-eslint/no-unsafe-*` rules the first time this was written.

**10. `workbox-window` needed adding as an explicit devDependency.** `vite-plugin-pwa`
declares it as both a regular AND a peer dependency, but pnpm's strict, non-hoisting
`node_modules` layout does not expose a dependency's own dependencies to the app's
Rollup build — the production build failed with `Rollup failed to resolve import
"workbox-window"` until it was added directly to `apps/studio/package.json`. A
build-tooling correction, not a design decision.

## The WebKit exemption, stated precisely (never oversold)

Per the corpus entry's own primary-source quotation (webkit.org/blog/10218, checked
2026-08-25): **"Web applications added to the home screen are not part of Safari and
thus have their own counter of days of use. Their days of use will match actual use of
the web application which resets the timer."** This is a materially more precise claim
than "installed apps are exempt" — it is **its own separate seven-day usage counter,
reset by using the installed app itself**, not blanket immunity from the underlying
storage-clearing mechanism. In practice this behaves as exempt for anyone who opens the
installed app periodically, but the studio's own copy (any future Help text this or a
later unit writes) must say it this way, never as unconditional exemption — the
corrected framing ADR 0112 already established for `persist()`'s own limits applies
here identically.

## Consequences

- The studio is now installable on Chromium desktop/Android and addable to an iOS home
  screen (Share ▸ Add to Home Screen, via `apple-touch-icon.png` and the meta tags
  already in `index.html`), with an offline app shell served by the generated service
  worker.
- A future service-worker update never silently replaces what the writer is looking at
  — it waits behind one sticky, actionable notice through the studio's existing notice
  mechanism.
- The app's VISUAL identity is still open: the shipped icons are a letterform
  transcription of already-existing tokens, explicitly flagged provisional, and the
  `short_name` field is a technical placeholder. Both are named, dated owner-decision
  residuals — not silently treated as final.
- **This unit's own gate proves build + config + wiring only.** Live browser
  verification — the service worker actually registering and taking control, the
  manifest being served with the right content-type, an offline reload actually working
  — is performed by the orchestrator immediately after this commit and recorded as a
  dated addendum below, not claimed here from the build output alone.
- Deliberately deferred to later units: the honest storage-status surface showing
  installed-or-not (ADR 0114), and the automatic `.ktb` safety copy (ADR 0115).
- Tests: `apps/studio/src/app/webManifest.test.ts` (4, the manifest content),
  `apps/studio/src/shared/pwa/registerStudioSw.test.ts` (3, the wrapper's bridging
  logic), `apps/studio/src/features/session/StudioProvider.pwaUpdate.test.tsx` (5, the
  provider wiring: registers once on mount, posts the sticky notice with the right text
  and action on a waiting update, never calls `update()` on its own, and a registration
  failure never reaches the writer). Studio tests 1608 → 1620; core unchanged at 1101.
  No `vocabulary.test.ts`/`precedents.test.ts`/`patterns.test.ts` row needed — checked
  against each guard's own rules (the new files match none of `precedents.test.ts`'s
  `SURFACE_SUFFIX` pattern; the new notice text introduces no reserved noun; the notice
  reuses the existing one-slot `Notice`/`showNotice` mechanism verbatim, not a new
  interactive pattern).

## Addendum — live verification (2026-08-25/26, orchestrator, real Chromium via `vite preview`)

Verified against the built `dist/` served by `vite preview` on `:4173` (the
`studio-preview` entry added to `.claude/launch.json` in the fix commit below), in the
in-app Chromium pane, minding the harness-blindness list (state reads only, no timing
claims):

- **Manifest**: `/manifest.webmanifest` served 200 and parsed — name "Katib Studio",
  short_name "Katib", `display: standalone`, `start_url: /`, both colors `#F6F3EC`,
  three icons (192 any · 512 any · 512 maskable); the injected `<link rel="manifest">`
  and the hand-added `<link rel="apple-touch-icon">` both present in the served HTML.
- **Service worker**: registered and `activated` on first load; controlling
  (`navigator.serviceWorker.controller` → `/sw.js`) after one reload — the expected
  first-visit shape for `registerType: 'prompt'` (no `clientsClaim`).
- **The update path, verified live** (unplanned but complete): rebuilding while the tab
  held the old worker put the new one in `waiting`, and the studio posted exactly the
  sticky notice this ADR specifies — "A new version of Katib Studio is ready." /
  "Reload to update" — through the one notice slot; pressing the notice's own button
  activated the new worker (`waiting: false`, controller present, page reloaded).
  Nothing reloaded on its own at any point.
- **Offline reload — a real defect found and fixed forward**: with the preview server
  STOPPED, the first offline reload rendered the shell but every self-hosted font in
  `public/fonts/` (Newsreader, Noto Naskh Arabic, Plex) failed with
  `ERR_CONNECTION_REFUSED` — `generateSW`'s default precache glob is js/css/html only,
  and the Arabic reading face is not cosmetic. Fixed in the same pass:
  `workbox.globPatterns` now includes `png` and `woff2` (precache 42 entries,
  ≈1.8 MB). Re-verified offline after the fix: the full library view renders, **zero**
  local resource failures, the font files served from the worker's cache. This is
  exactly the gap the "live verification is not claimed from build output" rule in this
  ADR existed to catch.
- **Installability**: what a browser's install prompt requires — a served, parseable
  manifest with the required fields and icon purposes, a controlling service worker,
  and an offline-capable `start_url` — is verified above, piece by piece. The
  browser-chrome "Install" button itself sits outside any page-automation reach, so
  "the OS-level install completes" is stated as the criteria being met, not as a
  clicked-through install. Safari's Add-to-Home-Screen path likewise needs a real
  iOS/macOS device and stays on the standing real-device obligation list (with the
  ADR 0110 Android pass).

## Addendum — the name collision resolved (owner, 2026-08-29)

The `short_name: "Katib"` note above (Decision §2) and the Consequences flagged a live
trademark/name-collision risk with the Mac App Store app "Katib كاتب", open to owner
override. **Resolved 2026-08-29:** the owner confirmed the studio's Arabic name as
**استديو الكاتب** and ruled the collision moot for the identity (OPEN-QUESTIONS
§A14/§A15). `short_name: "Katib"` stands as the technical home-screen label; the manifest
is unchanged. The provisional letterform icon (Decision §3) is a SEPARATE residual and
stays open — the owner supplied the mark CONCEPT (fused kaf/K) but deferred the drawing.

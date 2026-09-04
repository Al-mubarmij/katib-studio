# Code-splitting, bundle budgets, and loading states for a router-less Vite + React SPA

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounds the PERFORMANCE & RESILIENCE phase's Unit 1/4. Three real apps' `vite.config` read directly: Excalidraw's `manualChunks` groups locales/mermaid/codemirror by content, with a load-bearing comment that `manualChunks` cannot make a STATICALLY-imported module lazy (only `import()` does); tldraw's dotcom client ships **no `manualChunks` at all** (Rollup defaults), a real negative result. A real, dated blog post's "before" bundle (>1 MB / 345 kB gzip) nearly matches this studio's own current 1,150.59 KB / 346.66 KB gzip. **The studio's exact seam**: `AppShell.tsx:480-487`'s `EditorPage`/`LibraryPage` state-switch is the textbook `React.lazy` boundary (only `EditorPage.tsx` imports ProseMirror), confirmed against tldraw's own non-router `React.lazy`+bare-`<Suspense>` precedent (`LoginRedirectPage`). `vite:preloadError` (Vite's own docs, quoted, live since 4.4) is the real mechanism for a stale-chunk-after-redeploy failure; reasoned through honestly that the studio's own PWA precache makes it MOOT for installed clients but not first-time/non-PWA ones, and that the fix should reuse the studio's OWN already-shipped sticky-notice pattern (`StudioProvider.tsx:1519-1535`) rather than Vite's bare unconditional-reload example. **Bundle budget**: `size-limit` (actively maintained, v13.0.3 published 2026-07-30) over `bundlewatch` (far less active), its `@size-limit/file` check needing no bundler plugin — confirmed it must be its own pnpm script run after `build`, never a vitest test. **Loading states**: Excalidraw's real `index.html` has NO splash (matching this studio's own already), and its `TTDDialogInput.tsx` ships a real, shipped **300ms delay-before-spinner** constant — a real numeric answer, not invented. Checked 2026-08-26.

_Grounds the PERFORMANCE & RESILIENCE phase's Unit 1 (code-splitting/budget) and Unit 4 (loading states — folded in here rather than as a separate entry, since both are about the SAME lazy-loading implementation). Studio facts assumed, confirmed directly against the repo this pass: one JS bundle, `dist/assets/index-*.js` = 1,150.59 KB / 346.66 KB gzip (measured 2026-08-26, `apps/studio/dist/assets/`), no `build.rollupOptions` in `vite.config.ts` at all, no `React.lazy`/`Suspense`/dynamic `import()` anywhere in `apps/studio/src` (grepped), no router (`AppShell.tsx:480-487` state-switches `EditorPage`/`LibraryPage`), `vite-plugin-pwa` `generateSW` precaching `**/*.{js,css,html,png,woff2}` with `registerType: 'prompt'` (`vite.config.ts`, ADR 0113). Checked 2026-08-26, all sources fetched directly (`raw.githubusercontent.com`, `vite.dev`, `react.dev`, npm registry) unless noted._

## 1. How real Vite + React apps actually split their bundle

Three real, currently-maintained apps checked directly against their own `vite.config` — not summarized from a blog, the files themselves:

**Excalidraw** (`excalidraw-app/vite.config.mts`, fetched 2026-08-26 from `github.com/excalidraw/excalidraw` `master`) ships a real `build.rollupOptions.output.manualChunks(id)` function, but it is content-targeted, not a generic "vendor bucket": it groups locale JSON files (`packages/excalidraw/locales/*.json`, except `en.json`/`percentages.json` which stay in the main bundle "so first load followed by offline mode works fine" — their own comment), the `@excalidraw/mermaid-to-excalidraw` package into its own `mermaid-to-excalidraw` chunk, and `@codemirror/*`/`@lezer/*` into a `codemirror.chunk`. The comment on the `en.json`/`percentages.json` exclusion is worth transcribing verbatim: splitting a locale out only helps if the FIRST load never needs it — the default locale must stay in the main graph.

A second, load-bearing comment in the same file explains something `manualChunks` genuinely cannot do alone: *"CodeMirrorEditor can't be assigned a `.chunk` name via manualChunks because Rollup would hoist shared deps (React) via a static import from the main bundle, defeating lazy loading. So we exclude it by name instead."* This is the single most important transferable fact in this section: **`manualChunks` groups modules that are ALREADY split (by Rollup's own dynamic-import analysis); it cannot make a statically-imported module lazy.** Real, isolated lazy-loading requires an actual `import()` call somewhere in the render path — confirmed directly below.

**tldraw's dotcom client** (`apps/dotcom/client/vite.config.ts`, the actual tldraw.com production app, fetched 2026-08-26) has **no `build` section at all** — no `rollupOptions`, no `manualChunks`. A flagship, funded, production Vite + React app ships with Rollup's own default chunking and nothing more. This is a genuine, useful negative result: `manualChunks` is not something every serious real app reaches for; plenty ship the default and rely on route-level `import()` splitting alone (see §2).

**A third, independently-dated real-world writeup** — [Mykola Aleksandrov, "Taming 'Large Chunks' in Vite + React"](https://www.mykolaaleksandrov.dev/posts/2025/11/taming-large-chunks-vite-react/) (November 2025, fetched 2026-08-26) — is worth citing for one striking, almost exact numeric coincidence: the post's own **"before" bundle is >1 MB minified / 345 kB gzipped**, which is within a few hundred bytes of this studio's own current 1,150.59 KB / 346.66 KB gzip. The post's fix is the two-part pattern this unit recommends: (a) `React.lazy()` per page/route (`const DashboardPage = React.lazy(() => import('./pages/DashboardPage'))`), landing each route in its own chunk, and (b) a `manualChunks` function keyed on `node_modules` package name (`react-vendor`, `chart-vendor`, `icons-vendor`, a catch-all `vendor`), which alone dropped the **main entry to 42.35 kB (14.21 kB gzip)** with vendor chunks cached separately. Confidence: this is a single blog post, not a named flagship app, so treat the exact numbers as illustrative rather than a citable authority — but the shape (route-level `lazy()` + package-keyed `manualChunks`) matches Excalidraw's real, shipped pattern exactly, which raises confidence in the general approach.

**Verdict for this studio**: `manualChunks` is the SECONDARY tool (regroups what dynamic `import()` has already split off, or buckets big third-party packages like ProseMirror away from the entry chunk); the PRIMARY tool, and the one that actually reduces first-load bytes, is a real `import()` at the seam that doesn't need to be in the initial render — for this app, that seam is `EditorPage` vs `LibraryPage` (§2), not a vendor split, because the studio has exactly one screen showing at a time and no router to hang route-level splitting off of.

## 2. `React.lazy` + `Suspense` at a non-router seam

**The canonical shape, from React's own docs** ([react.dev/reference/react/Suspense](https://react.dev/reference/react/Suspense), checked 2026-08-26): `const SomeComponent = lazy(() => import('./SomeComponent'))`, wrapped at the point of use in `<Suspense fallback={...}><SomeComponent /></Suspense>`. React's docs show this exact shape working for a **conditionally-rendered** component, not only a router's route element — the mechanism has no dependency on a router at all; a router only supplies a convenient, conventional PLACE to put the boundary.

**A real app doing exactly this at a non-router seam**: tldraw's dotcom client (`apps/dotcom/client/src/routes.tsx`, fetched 2026-08-26) has `const LoginRedirectPage = lazy(() => import('./components/LoginRedirectPage/LoginRedirectPage'))` used **inside a route's `ErrorBoundary` render function**, not as a route element itself — i.e. exactly the "lazy-load a component that appears conditionally, keyed on application STATE rather than a URL" shape this studio needs:
```tsx
case TLSyncErrorCloseEventReason.NOT_AUTHENTICATED: {
  return (
    <Suspense>
      <LoginRedirectPage />
    </Suspense>
  )
}
```
Note the bare `<Suspense>` with **no `fallback` prop** — confirmed real, shipped code, not an oversight this pass is guessing at. React's own docs state a missing `fallback` means Suspense shows nothing (renders `null`) until the child resolves — a deliberate real-world choice, not a mistake, for a component expected to load near-instantly. See §5 on when a real app instead adds a spinner.

(tldraw's own PAGE-level splitting, `apps/dotcom/client/src/routes.tsx` lines 80-147, uses React Router's own **data-router `lazy: () => import(...)` route API** — `react-router-dom`'s own mechanism, distinct from `React.lazy`, and inapplicable here since this app has no router. Recorded for completeness, not transcribed.)

**Verdict / the studio's exact seam**: `AppShell.tsx:480-487` is the state-switch —
```tsx
{studio.view === 'editor' ? (
  <EditorPage onCommandBridge={setEditorBridge} contextMenu={contextMenuSeam} />
) : (
  <LibraryPage />
)}
```
`EditorPage.tsx` is 4,277 lines and is the ONLY file tree that imports the six ProseMirror packages (`src/pages/editor/canvas/*`, confirmed by grep — `ProseCanvas.tsx`, `schema.ts`, `keymap.ts`, `patch.ts`, `sync.ts`, `find.ts`, `caret.ts`, `focus.ts`, `sectionTools.ts`, `swatches.ts`, plus the two `.css` files). `LibraryPage.tsx` (407 lines) never touches ProseMirror. This is the textbook shape for `React.lazy`: `const EditorPage = lazy(() => import('@/pages/editor/EditorPage'))`, wrapped in one `<Suspense>` at the same JSX position — a writer who opens the app straight into the Library (the app's own front door, per `startup-and-project-models.md`) never downloads ProseMirror's ~6 packages until they actually open a document.

## 3. Preload-on-idle / hover-prefetch — honest verdict: no real flagship precedent found

Searched directly for this. The real, citable material is a **documented pattern, not a named flagship app**: [patterns.dev — "Import On Interaction"](https://www.patterns.dev/vanilla/import-on-interaction/) describes triggering `import()` on hover/focus ahead of the click, and small third-party libraries exist that wrap `React.lazy` with a `.preload()` method invocable on hover (e.g. `lazy-preload` on GitHub). Neither Excalidraw's nor tldraw's own source (both fetched and read directly this pass, §1-§2) shows a hover-preload or `requestIdleCallback`-scheduled prefetch of a lazy chunk anywhere. **Report honestly**: this is a real, documented technique with small-library support, not something either flagship app checked this pass actually ships. Vite's own automatic behavior is more modest but still real and confirmed from its own docs ([vite.dev/guide/features](https://vite.dev/guide/features.html), checked 2026-08-26): Vite auto-generates `<link rel="modulepreload">` for **entry chunks and their direct (static) imports** in the built HTML, and rewrites a dynamic `import()` so that its OWN nested static dependencies fetch in parallel rather than serially — neither of these covers preloading a `React.lazy` chunk before the writer actually triggers it; that remains a deliberate, optional addition, not something Vite gives for free.

**Recommendation** (this entry's own reasoning, flagged as such, not a transcribed convention): skip this for a first cut. The seam identified in §2 (Library vs. Editor) is a full-screen switch a writer commits to deliberately (opening a document), not a hover-away action — the "wrong" case (flash of a loading spinner) is a minor, one-time cost per session, not a repeated interaction cost a hover-preload would meaningfully fix. Revisit only if real measurement (the orchestrator's own slow-path pass) shows the Editor-open delay is actually felt.

## 4. Failed dynamic import after a redeploy — `vite:preloadError`

**The exact, current API, quoted directly from Vite's own docs** ([vite.dev/guide/build.html](https://vite.dev/guide/build.html), "Load Error Handling" section, fetched 2026-08-26): *"Vite emits `vite:preloadError` event when it fails to load dynamic imports. `event.payload` contains the original import error."* The documented handler:
```js
window.addEventListener('vite:preloadError', (event) => {
  window.location.reload() // for example, refresh the page
})
```
`event.preventDefault()` suppresses the error from being re-thrown if the app wants to handle it itself instead of letting it propagate. This feature has existed since **Vite 4.4** (confirmed via the originating PR, `vitejs/vite#12084`, which resolved issue `#12080` and was flagged by its own author as a "downstream-blocker" — Nuxt adopted it for automatic chunk-error recovery) — well before this studio's pinned `"vite": "^6.1.0"`, so the event is available as-is, unchanged, in Vite 6. Vite's own troubleshooting page ([vite.dev/guide/troubleshooting](https://vite.dev/guide/troubleshooting)) frames the ROOT CAUSE the same way this phase's brief does: a redeploy changes chunk hashes, and a tab that has been open since before the redeploy holds JS whose `import()` calls point at now-deleted URLs; the page's own suggested mitigations are "keep old chunks temporarily," "prefetch/cache via a service worker," and "graceful fallback error handling" — the third is what `vite:preloadError` is for.

**Does the studio's own PWA precache make this moot for installed/repeat clients? Reasoned through honestly, not independently re-verified against a new Workbox citation this pass** (the mechanism is already established in this repo's own `local-first-data-safety.md` §2 and `vite.config.ts`'s own comments — this is this entry's own reasoning building on that, flagged as such): `generateSW`'s default precache-and-route strategy is cache-first for precached URLs, and the studio's own glob (`**/*.{js,css,html,png,woff2}`, `vite.config.ts`) precaches every JS chunk. Because `registerType: 'prompt'` means an installed client keeps running its OLD, already-active service worker (with the OLD precache, containing the OLD chunk hashes) until the writer clicks the existing "Reload to update" notice (`StudioProvider.tsx:1519-1535`), an old chunk `import()` on an installed client is very likely to resolve from that client's OWN local precache rather than hit the network at all — moot, in exactly the case the brief asked about. This protection does NOT extend to: a writer who has never installed the PWA (an ordinary browser tab, no service worker), a first-time visit after a redeploy (no old precache exists to fall back to), or a private-browsing/cleared-storage session. For those, `vite:preloadError` is the real, load-bearing safety net — not a redundant one.

**The studio's own existing precedent settles WHAT the handler should do, better than Vite's own bare example**: Vite's docs show an unconditional `window.location.reload()`. This studio already has a rule against exactly that shape of behavior — ADR 0003/ADR 0011, quoted in the `registerStudioSw.ts` header comment: *"nothing may silently replace what the writer is looking at."* The studio's own `onNeedRefresh` handler (`StudioProvider.tsx:1519-1527`) already solves an almost identical problem (a new version is ready; don't reload without asking) with a **sticky `errorNotice`/`Notice` action button** (`kind: 'info', action: { label: 'Reload to update', run: update }, sticky: true`). The `vite:preloadError` handler should reuse that exact shape — `setNotice({ kind: 'error', text: '…', action: { label: 'Reload', run: () => window.location.reload() }, sticky: true })` — rather than Vite's own unconditional-reload example. This is this entry's own synthesis of a real Vite mechanism onto a real, already-shipped studio convention, not a claim that Vite or any external source recommends the notice shape specifically.

## 5. Bundle budget enforcement — what real projects use in 2025-2026

Checked directly against the npm registry (`registry.npmjs.org`, fetched 2026-08-26) rather than relying on stale download-count claims:

| Tool | Latest version | Last published | Verdict |
|---|---|---|---|
| **size-limit** (`ai/size-limit`) | 13.0.3 | **2026-07-30** | Actively maintained, current |
| **bundlewatch** | 0.4.2 | 2026-04-21 | Maintained, far fewer releases/lower velocity |
| bundlesize (the older, unscoped package) | — | — | Widely reported as unmaintained (search-indexed corroboration, not independently re-checked this pass) |

**size-limit's own `@size-limit/file` plugin is the exact fit for "a plain script over `dist/`"** (README fetched directly from `github.com/ai/size-limit`, checked 2026-08-26): it "checks the size of files with Brotli (default), Gzip or without compression" directly against built output, with **no bundler plugin required** — it reads whatever `dist/` already contains. Its own documented config shape is a plain array with glob paths and limits:
```json
[
  { "path": "dist/assets/index-*.js", "limit": "400 kB" }
]
```
wired into `package.json` as its own script (`"size": "size-limit"`, run AFTER `"build"` — the README's own example runs `npm run build && size-limit`) — confirming the brief's own premise directly: **this must be its own pnpm script, never a vitest test**, because vitest runs without a build and `dist/` would not exist yet. The exact wiring for this repo: add `"size": "size-limit"` to `apps/studio/package.json`'s `scripts` block (which already lists `build`, `typecheck`, `lint`, `test` at lines 8-14), a `.size-limit.json` (or a `size-limit` key in `package.json`) naming the real emitted filenames — **size-limit needs a stable path or glob, and Vite's hashed filenames (`index-CWydeXut.js`) change every build, so the glob must be a wildcard (`dist/assets/index-*.js`), never a literal hash** — and a new gate step (`pnpm run build && pnpm run size`) added to the per-commit sequence in `CLAUDE.md`, after `build` and before `feature-register`.

**Verdict**: `size-limit` over `bundlewatch` — more actively maintained (a release 4 months more recent as of this check), a plugin that needs zero bundler integration for this use case, and glob-based config that survives Vite's content-hashed filenames without editing the config on every release.

## 6. Loading states (Unit 4)

**First-load, before JS executes**: Excalidraw's own `excalidraw-app/index.html` (fetched directly, checked 2026-08-26) has **no splash content, no skeleton, nothing** — `<div id="root"></div>` is genuinely empty. The only pre-JS `<script>` in the `<head>` sets a `dark` class on `<html>` before paint, to prevent a light-mode flash for dark-mode users (a FOUC-prevention concern, distinct from a loading indicator). **This studio's own `apps/studio/index.html` already matches this exact shape** (`<div id="root"></div>`, no splash, confirmed by direct read 2026-08-26) — no change needed here; the honest verdict from a real, comparable app is that an empty root div is itself the convention, not a gap.

**Suspense fallback content**: two real, distinct answers found, both legitimate for different situations —
1. **Nothing** (bare `<Suspense>`, no `fallback` prop) — tldraw's `LoginRedirectPage` case, §2 above. Appropriate for a chunk expected to resolve near-instantly, where a flash of a spinner would itself be more distracting than a brief blank.
2. **A spinner, deliberately DELAYED** — Excalidraw's own `TTDDialogInput.tsx` (`packages/excalidraw/components/TTDDialog/TTDDialogInput.tsx`, fetched directly, checked 2026-08-26), which hand-rolls its own lazy-load (not `React.lazy`, a manual `useState`/`useEffect` + `import()`, precisely so it can degrade gracefully — see `error-boundaries-and-recovery-ui.md` §3) sets a **`SPINNER_DELAY_MS = 300`** constant and only flips a `showSpinner` flag after that timer fires, specifically so a fast resolve never shows a spinner at all:
   ```ts
   const SPINNER_DELAY_MS = 300
   // …
   const spinnerTimer = setTimeout(() => { if (!cancelled) setShowSpinner(true) }, SPINNER_DELAY_MS)
   import('./CodeMirrorEditor').then(/* … */).finally(() => clearTimeout(spinnerTimer))
   ```
   This is a real, shipped, numeric answer to "any real precedent for delay-before-spinner" — **yes, 300ms, from a real production app**, not an invented number. `React.lazy`/`Suspense` itself has no built-in delay mechanism (confirmed: a `fallback` prop renders IMMEDIATELY on suspend, with no debounce) — a delay requires exactly this kind of manual state tracking around the `import()` call, which is also why Excalidraw didn't use `React.lazy` for this particular case (see the error-boundaries entry for the full reasoning: the delay AND the graceful-fallback-to-plain-textarea both needed manual control `Suspense` doesn't offer alone).

**Verdict for this studio's `EditorPage` lazy-load**: given `EditorPage.tsx` is a large, substantive screen (not a small dialog panel like Excalidraw's CodeMirror case), a **plain `<Suspense fallback={<Spinner />}>`** (not delayed) is the better-fitting precedent — the honest expectation for a writer clicking "open project" is a brief, real load, not a near-instant one, so a delayed-spinner's whole point (never showing UI for a sub-300ms wait) doesn't apply the same way. The 300ms-delay technique is worth keeping in reserve for any FUTURE small, dialog-scale lazy panel this studio adds (a precedent to point to, not a rule to apply here).

## Found along the way

- **`manualChunks` can actively BREAK `React.lazy`-based code-splitting if misused** — a real, open Vite issue, `vitejs/vite#17653`, "Setting manualChunks breaks react lazy loading" (title/summary only, not fetched verbatim this pass) — a caution worth keeping if this studio ever adds a `manualChunks` function of its own: test that lazy boundaries still produce separate network requests after any `manualChunks` change, don't assume the two features compose safely by default.
- **React's own `useDeferredValue` docs are directly relevant to Unit 2, not this unit** — cross-referenced in `editor-large-document-performance.md` rather than duplicated here.
- **Excalidraw's real hand-rolled lazy-load (§6) is ALSO the load-bearing precedent for Unit 3's "async ops don't get caught by an error boundary" question** — its `.catch()` on the `import()` promise degrades to a plain `<textarea>` rather than crashing the dialog; cross-referenced, not duplicated, in `error-boundaries-and-recovery-ui.md`.
- **GitHub's code-search API (`api.github.com/search/code`) requires authentication even for public repos**, confirmed again this pass (`401 Unauthorized` on an anonymous request, consistent with the same finding already recorded in `local-first-data-safety.md`'s "Found along the way"). `api.github.com/repos/{owner}/{repo}/contents/{path}` (directory listing) and `raw.githubusercontent.com` (file content) both work anonymously and were the actual tools used throughout this pass — a more reliable combination for a future research pass than trying `search/code` first.
- **`raw.githubusercontent.com` rate-limits by IP without warning** (several fetches this pass returned a Varnish 503 "Backend.max_conn reached" rather than a clean 429) — a brief `sleep` and retry resolved it every time; worth remembering for a future pass rather than concluding the file doesn't exist.
- **The `codemirror/dev` GitHub repo (CodeMirror's own former issue tracker) was archived on 2026-04-15** — a dated fact surfaced while checking a CodeMirror performance issue for `editor-large-document-performance.md`; not chased further this pass (out of scope for this unit), but worth a mention so a future session doesn't file an issue against a dead tracker.

## Sources

- [Excalidraw — `excalidraw-app/vite.config.mts`](https://github.com/excalidraw/excalidraw/blob/master/excalidraw-app/vite.config.mts) — fetched directly, 2026-08-26.
- [Excalidraw — `excalidraw-app/index.html`](https://github.com/excalidraw/excalidraw/blob/master/excalidraw-app/index.html) — fetched directly, 2026-08-26.
- [Excalidraw — `packages/excalidraw/components/TTDDialog/TTDDialogInput.tsx`](https://github.com/excalidraw/excalidraw/blob/master/packages/excalidraw/components/TTDDialog/TTDDialogInput.tsx) — fetched directly, 2026-08-26.
- [tldraw — `apps/dotcom/client/vite.config.ts`](https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/vite.config.ts) — fetched directly, 2026-08-26.
- [tldraw — `apps/dotcom/client/src/routes.tsx`](https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/routes.tsx) — fetched directly, 2026-08-26.
- [Mykola Aleksandrov — "Taming 'Large Chunks' in Vite + React"](https://www.mykolaaleksandrov.dev/posts/2025/11/taming-large-chunks-vite-react/), November 2025 — fetched 2026-08-26.
- [React — `<Suspense>` reference](https://react.dev/reference/react/Suspense) — fetched directly, 2026-08-26.
- [Vite — Building for Production, "Load Error Handling"](https://vite.dev/guide/build.html) — fetched directly, 2026-08-26.
- [Vite — Troubleshooting](https://vite.dev/guide/troubleshooting) — fetched directly, 2026-08-26.
- [Vite — Features, dynamic import / modulepreload](https://vite.dev/guide/features.html) — fetched directly, 2026-08-26.
- [`vitejs/vite` PR #12084 — `vite:preloadError` event](https://github.com/vitejs/vite/pull/12084) — fetched directly, 2026-08-26.
- [`vitejs/vite` issue #17653 — "Setting manualChunks breaks react lazy loading"](https://github.com/vitejs/vite/issues/17653) — title/summary only, search-indexed, 2026-08-26.
- [size-limit README](https://github.com/ai/size-limit) — fetched directly, 2026-08-26; version/publish date confirmed via `registry.npmjs.org/size-limit`.
- [bundlewatch](https://github.com/bundlewatch/bundlewatch) — version/publish date confirmed via `registry.npmjs.org/bundlewatch`, 2026-08-26.
- [patterns.dev — "Import On Interaction"](https://www.patterns.dev/vanilla/import-on-interaction/) — search-indexed summary, 2026-08-26.
- Repo facts (bundle size, `vite.config.ts`, `AppShell.tsx`, `EditorPage.tsx`/`LibraryPage.tsx` size and imports, `package.json` scripts, `registerStudioSw.ts`, `StudioProvider.tsx` notice pattern) — confirmed directly against `apps/studio/` this session, not from any external source.

Checked 2026-08-26.

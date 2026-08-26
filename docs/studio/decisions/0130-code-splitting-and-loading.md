# ADR 0130 — Code-splitting at the app's one real seam, and honest loading

- **Status:** Accepted
- **Date:** 2026-08-26
- **Authority:** the performance & resilience phase (ADR 0127, unit 3 — the goal's
  items 1 and 4), owner-directed 2026-08-26. Decisions from research and measurement,
  open to owner override.
- **Grounding:** [`research/code-splitting-and-bundle-budgets.md`](../research/code-splitting-and-bundle-budgets.md)
  and the binding spec
  [`reference/perf-resilience-grounding-2026-08-26.md`](../reference/perf-resilience-grounding-2026-08-26.md)
  §1.1–§1.5. One deliberate deviation from the spec is recorded below (§ the
  preload-failure surface), taken on live evidence.

## What shipped

**`React.lazy` at the `studio.view` seam** (`AppShell.tsx`) — the tldraw non-router
precedent, transcribed: `EditorPage` (the sole importer of all six ProseMirror
packages and the editor-only half of @katib/core) and `HelpWindow` (whose eager
import pinned the 50 kB `helpContent.ts` to the entry graph) load on demand.
`HelpWindow` mounts on FIRST open and stays mounted (a `helpEverOpened` latch), so
close semantics and ADR 0124's focus-return are untouched. `MenuBar`/`MobileMenu`
stay eager — they render on both screens and carry no editor weight (verified).
`manualChunks` deliberately skipped (tldraw ships none; the lazy seam alone carries
the first-load gain) — open to owner override if repeat-visit caching ever warrants
a vendor split.

**Loading states:** the editor branch's `Suspense` fallback is an immediate, honest
one-line status ("Opening…", `.app-shell__view-loading`, the same quiet form as the
library's own "Loading your projects…") — immediate, not delay-before-spinner,
because this is a deliberate full-screen navigation, not a sub-300 ms dialog flash
(Excalidraw's delay constant exists for the latter). `HelpWindow`'s fallback is
null (bare-Suspense, the tldraw shape): the window's own open transition is the
visible response. `index.html` stays empty — the confirmed real convention
(Excalidraw's production `index.html` is equally bare); no splash invented.

## Measured before → after (method identical to ADR 0127's baseline)

| measure | before | after |
|---|---|---|
| entry JS | 1,150.54 kB / 346.66 kB gzip | **577.08 kB / 174.58 kB gzip (−50% gzip)** |
| lazy chunks | — | EditorPage 525.65 kB (157.49 gzip) · HelpWindow 52.32 kB (18.32 gzip) |
| entry CSS | 187.17 kB / 27.23 gzip | 65.91 kB / 11.25 gzip (EditorPage carries 122.21 kB) |
| usable, Fast-3G-class + 4× CPU | 2,489 ms | **1,487 ms (−40%)** |
| usable, no throttle (localhost) | 810 ms | 813 ms (unchanged — honest: local load is not network-bound) |
| bytes to usable (throttled) | ~371 kB | ~185 kB |

Budgets re-tightened in this commit (ADR 0129's method): entry JS 380 → **195 kB**
(measured 174.18), all-JS 400 → **385 kB** (352.01), CSS unchanged at 30 kB.

## The preload-failure surface — a recorded deviation from the spec

The spec (§1.3) called for `vite:preloadError` → a sticky notice through the
existing notice slot. Live verification against the built bundle (the EditorPage
chunk file removed under a running tab — the real redeploy-under-an-open-tab
failure) proved that route **cannot work here**: the failed dynamic import makes
`React.lazy` throw to the ROOT boundary (ADR 0128), which unmounts the entire
provider tree — including the notice's own renderer — so the spec'd notice is never
seen. The shipped design instead: `main.tsx` wires the event to
`markPreloadError()` (a timestamp, 10 s window, so a stale flag cannot mislabel an
unrelated later crash), and the boundary's fallback names the real cause — "Part of
the studio could not load / The studio may have been updated since this page
opened" — plus the same safety sentence and Reload action. Still no automatic
reload, ever (ADR 0003/0011; Vite's own docs example reloads unconditionally and
was deliberately not copied). An installed PWA client is largely immune anyway —
its service worker precached its own deploy's chunks; this protects the plain
browser tab.

## Verification

- **Tests (1,755 studio, +4):** the boundary's two fallback variants; the
  `vite:preloadError` event really invoking the handler (jsdom can dispatch the
  event — only the network failure itself cannot be faked, which is why the live
  check below exists). Six integration files now wait for the lazy mount through
  ONE shared helper (`testLazyReady.ts`) — a bounded outcome-wait, the
  `PublishView.test.tsx` precedent. A global warm-the-modules setup was tried and
  REJECTED with the reason recorded in that helper's header: it silently defeats
  `vi.mock` for any module inside the warmed graph (proved on the pwaUpdate suite).
- **Live, built bundle (chromium via Playwright, 2026-08-26):** (1) the library
  fetches ONLY the entry chunk; (2) opening a project fetches the EditorPage chunk
  and the canvas renders; (3) opening Help fetches the HelpWindow chunk and the
  window renders; (4) with the EditorPage chunk file deleted, opening a project
  shows the fallback naming the update cause, the safety sentence, and Reload.

## Honest limits

- The one-line "Opening…" fallback is unstyled beyond the quiet status form; if the
  editor chunk ever grows a multi-second load on real connections, a richer skeleton
  is a look-pass question, not this unit's.
- `PreferencesWindow` (10.7 kB minified) stays eager — below the worth-it line;
  recorded so it is a decision, not an omission.
- The SW precaches lazy chunks too (globs unchanged), so an installed client's
  first project-open is served from cache — the split's network win applies to
  plain tabs; installed clients gain parse-less startup only.

# ADR 0127 — The performance & resilience phase, adopted and grounded

- **Status:** Accepted
- **Date:** 2026-08-26
- **Authority:** owner directive (session goal, 2026-08-26): ship the performance &
  resilience phase the deployment assessment's §8.13 names — "single bundle, no
  code-splitting … a ceiling later on mobile and on slow connections in the region
  you're targeting" — plus graceful degradation under a large project, a failed export,
  or storage pressure. One phase, no drift. Decisions in this phase are taken from
  research and measurement and recorded with "open to owner override," per the
  directive itself.
- **Grounding:** ONE batched research pass (per CLAUDE.md's ground-a-whole-phase rule),
  persisted as the binding build spec
  [`reference/perf-resilience-grounding-2026-08-26.md`](../reference/perf-resilience-grounding-2026-08-26.md)
  and three corpus entries (all checked 2026-08-26):
  [`research/code-splitting-and-bundle-budgets.md`](../research/code-splitting-and-bundle-budgets.md),
  [`research/editor-large-document-performance.md`](../research/editor-large-document-performance.md),
  [`research/error-boundaries-and-recovery-ui.md`](../research/error-boundaries-and-recovery-ui.md).

## Why this phase

The studio ships as ONE JavaScript chunk. Every writer downloads and parses the whole
editor — ProseMirror included — to see the library list; on the slow connections of the
studio's own target region that is a real ceiling (measured below: ~2.5 s to usable on a
throttled Fast-3G-class line). And the studio has **no React error boundary anywhere**:
a render fault in any component blanks the entire page, which for a writing tool is the
one failure mode the data-safety phase (ADRs 0111–0115) did not cover — the draft is
durable in IndexedDB, but nothing on screen says so, and the writer sees only white.

## The measured baseline (orchestrator's own numbers, HEAD `e073e81`, 2026-08-26)

Method recorded beside each number so the after-measurement repeats it exactly.

- **Bundle** (`pnpm --filter @katib/studio build`, Vite 6.4.3): one JS chunk
  **1,150.54 kB minified / 346.66 kB gzip**; CSS 187.17 kB (27.23 kB gzip); SW precache
  42 entries, 1,807 KiB. Vite's own >500 kB warning fires on every build.
- **Composition** (sourcemap VLQ attribution): pages/editor app code 289.8 kB (25%) ·
  react-dom 178.0 kB (15%) · @katib/core 176.7 kB (15%) · shared/app/features 134.4 kB
  (11%) · ProseMirror family 203.7 kB (18%) · pages/help 50.7 kB · @katib/packs 47.4 kB ·
  pages/library 13.5 kB · pages/preferences 10.7 kB. The editor-only weight (editor pages
  + ProseMirror + the core share only the editor pulls) is roughly half the bundle; the
  first screen is ALWAYS the library (`StudioProvider.tsx` — `useState<StudioView>('library')`).
- **First load** (Playwright Chromium, fresh context, no cache, median of 3, against
  `vite preview`; "usable" = the library's own content visible): no throttle **810 ms**
  (DCL 330 ms); Fast-3G-class (1.6 Mbps down / 150 ms RTT) + 4× CPU throttle
  **2,489 ms** (DCL 2,199 ms).
- **Error handling today:** zero `ErrorBoundary`/`componentDidCatch` in the tree.
  Async-failure surfacing EXISTS and is proven (`errorNotice()`, 20+ sites; quota
  handled at `StudioProvider.tsx:4109` since ADR 0114) — but
  `indexeddbRepo.ts`'s `save()` has no error handling at all, and the Hand-off
  `PublishView.tsx` contains no `catch` of its own.

## The units, in build order (each self-contained, gated, committed with its own ADR)

Order follows the spec's dependency reasoning (§0), not the directive's listing order:

1. **Error resilience (ADR 0128).** A hand-rolled top-level class boundary — the
   convergent real choice of BOTH Excalidraw (`TopErrorBoundary.tsx`) and tldraw
   (`RefreshErrorBoundary`), neither of which uses the `react-error-boundary` package —
   placed OUTSIDE both providers (the fallback must not depend on the thing that may
   have crashed), with an honest fallback: reload as the primary action plus the one
   factual sentence ADR 0011's durable-save contract makes true. Excalidraw's
   destructive "clear local data" escape hatch is NOT copied — a multi-project library
   is not a single-scene whiteboard; recorded as an owner question instead. Plus the
   one concrete async gap: `indexeddbRepo.save()` wired into the existing notice
   pattern with the quota-specific message.
2. **Bundle budget in the gate (ADR 0129).** `size-limit` + `@size-limit/file`
   (actively maintained; v13 published 2026-07-30) as its OWN gate step after `build`
   (vitest never builds, so a budget can never live inside `test`) — landed BEFORE the
   split so the split's own effect is provable by the gate, at the current measured
   size first, re-tightened in the split's own commit.
3. **Code-splitting + loading states (ADR 0130).** `React.lazy` at the app's one real
   seam — `AppShell.tsx`'s `studio.view` switch, the sole importer of everything
   ProseMirror — transcribed from tldraw's own non-router `React.lazy`+`Suspense`
   precedent; an immediate honest fallback (a full-screen deliberate navigation, so no
   delayed-spinner trick — that technique exists for sub-300 ms flashes); Vite's own
   documented `vite:preloadError` event wired to the studio's existing sticky-notice
   pattern (never an unannounced reload — ADR 0003/0011); `manualChunks` deliberately
   SKIPPED (tldraw ships none; first-load gains come from the lazy seam alone —
   open to owner override). **One addition beyond the spec, from the orchestrator's own
   composition measurement:** eager `HelpWindow` keeps `helpContent.ts` (50.7 kB
   minified) in the entry chunk even after the editor split, because an eager static
   importer pins the module to the entry graph — so `HelpWindow` becomes lazy too,
   mounted-on-first-open and KEPT mounted thereafter (close semantics, focus return,
   and ADR 0124's trap behavior unchanged). `index.html` stays empty — the confirmed
   real convention (Excalidraw's production `index.html` is equally bare); no splash
   screen is invented.
4. **Large-project performance (ADR 0131).** Measurement FIRST, against a seeded
   large synthetic project (many documents, a ~48-section mixed English/Arabic script,
   marks/comments/breath-marks at scale) in a real Chromium via the Playwright
   route — the browser pane is timing-blind (HANDOFF constraint 7). Fixes only for
   measured costs, each transcribing a pattern from the reference map in the spec's §2
   (decoration mapping through `tr.mapping`, viewport culling, `useDeferredValue` +
   `memo`); if measurement finds no real cost at realistic scale, that is recorded as
   the result — no premature optimization.

## What the gate gains

One new step: `pnpm --filter @katib/studio run size` immediately after
`pnpm --filter @katib/studio build` (unit 2 wires it and updates CLAUDE.md's gate
sequence). Everything else stays inside existing steps.

## Honest limits

- The load numbers are localhost-served medians on one machine — valid for A/B
  comparison before/after the split, not as field predictions.
- `vite:preloadError` recovery cannot be tested in jsdom (a real failed fetch of a real
  hashed chunk is required); it gets a recorded manual verification against
  `vite preview` instead, stated rather than faked.
- Unit 4 may legitimately ship zero fixes: its deliverable is the measurement and
  whatever the measurement genuinely demands, not a fix quota.

## Consequences

- The assessment's §8.13 row moves to "addressed" when units 2–3 land; §8's blank-page
  family (a component fault losing the screen) when unit 1 lands.
- No `FR-U###` row moves: performance and resilience are not recovered capabilities.
- No writer-facing vocabulary changes expected except the fallback's copy and the
  reload notice (each checked against the vocabulary table in its unit).

## Addendum — 2026-08-26: phase complete

All four units shipped the same day, each its own gated commit: ADR 0128 (error
resilience — with the audit's honest corrections to this ADR's own spec: the
`indexeddbRepo.save()` diagnosis was imprecise, the real gaps were the project-save
quota path, the Move-Undo path, and Hand-off's `run()`), ADR 0129 (the budget in the
gate, proved by breaking), ADR 0130 (the split — entry 346.66 → 174.58 kB gzip,
throttled usable −40%, live-verified; one recorded deviation: `vite:preloadError`
surfaces through the boundary's fallback because the crash unmounts the notice
renderer, proved by deleting a chunk under a running tab), ADR 0131 (typing
88 → 16 ms/key at 125k chars, zero long tasks, measured before and after).

What this phase deliberately did NOT do, named so nothing is lost by omission:
`manualChunks`/vendor splitting (tldraw precedent; open to owner override);
Excalidraw's "clear local data" escape hatch (OPEN-QUESTIONS §A16, owner);
`PreferencesWindow` lazy-loading (below the worth-it line); any fix to the 2–3
redundant `canvasSignature` passes per keystroke (each now cheap — ADR 0131's honest
limits); and any splash screen (no real precedent found). The assessment's §8.13 row
is marked addressed in place.

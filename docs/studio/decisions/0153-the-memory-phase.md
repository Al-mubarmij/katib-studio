# ADR 0153 — The tab stops swelling: the memory phase (three measured roots)

- **Status:** Accepted
- **Date:** 2026-08-31
- **Authority:** owner directive 2026-08-31 ("fix the issue but don't invent the
  implementation, ground it first"), adopting the verified investigation of the ~1.3 GB
  Safari-tab report. Decisions from real-engine measurement, open to owner override.
- **Grounding:** [`reference/memory-fix-grounding-2026-08-31.md`](../reference/memory-fix-grounding-2026-08-31.md)
  — the ONE batched grounding pass (per CLAUDE.md's grounding rule), holding every
  exact edit shape, call-site enumeration, byte budget, and test obligation; this ADR
  records the decisions and does not repeat the edit shapes. Corpus:
  [`research/react-closure-scope-retention.md`](../research/react-closure-scope-retention.md)
  (new) and [`research/editor-large-document-performance.md`](../research/editor-large-document-performance.md)
  (2026-08-31 addendum). Investigation report (method and numbers):
  `~/Downloads/katib-studio-memory-investigation-verified-2026-08-31.md` — outside the
  repo, so the measured facts this record depends on are restated below.

## The measured problem

The owner's production tab (app.katibstudio.com in Safari, an 8 GB machine) reached
~1.3 GB. An earlier hand-off report blamed Slate.js; that was false — the editor is
ProseMirror (ADR 0014), and the report's "slate" bundle string was a substring of
`doNotTranslate`. The investigation (2026-08-31) measured the production bundle at
HEAD in Chromium (forced-GC checkpoints, sampling heap profiler stopped after GC,
heap-snapshot retainer paths) and WebKit (OS-level process footprint), and found three
roots:

1. **A per-keystroke retention chain, unbounded: ~6.5 KB per keystroke, forever.**
   With content held constant (type x, Backspace, repeat — the caches saturated), the
   GC'd heap still climbed at a constant rate. Retainer paths: every render
   generation of `EditorPage`'s closure scope stays reachable. Two independent edges,
   both verified in source by the grounding pass: `commandBridge`'s `useMemo` depends
   on the live `selectedBody` string — which exists on the bridge ONLY so
   `edit.addTake`'s enabled check can ask `.trim().length > 0` — so the bridge and its
   ~15 closures are reborn every keystroke and round-trip through `AppShell` state;
   and `contextMenuSeam`'s four closures capture each render's `ctx`, re-minted every
   keystroke. One retained generation pins its whole render scope (V8 shares one
   Context per scope across sibling closures — corpus entry).
2. **The ADR 0131 derivation caches retain ~7.5–10 KB per character of the actively
   edited section.** Content-keyed caches fill with the last 300–500 whole-body
   versions of the section being typed in; the grapheme cache's `Set<number>` costs a
   measured 13.7 bytes per character — 46.7 MB alone at a 12k-character section,
   ~90–110 MB across the four, scaling linearly with section length. ADR 0131's own
   "Honest limits" said the bounds were "not derived from a formal working-set
   analysis"; this phase is that analysis, and the right unit is BYTES, not entries.
   Aggravator: `normaliseTextMarks` computed grapheme boundaries even for sections
   with no marks at all — the majority — on every pass of every keystroke.
3. **Three whole-document derivation passes per keystroke** (kept by ADR 0131 on
   purpose — it made each pass cheap in CPU and left the count). Measured in WebKit:
   450–650 MB of process footprint during active typing at only 2,000 keystrokes in a
   12k-character section, settling at +113 MB idle — the settled number matching
   roots 1+2 exactly.

## The decision — three units, each its own commit, in this order

Everything below is universal to every writer, format, and project type — app-shell
plumbing and core pure functions; nothing is gated in pack data because nothing is
type-specific (checked against the feature-availability rule).

**Unit 1 — the caches count bytes, and skip work that has no marks** (`packages/core`
only). (a) `normaliseTextMarks` returns `[]` before touching `graphemeBoundaries`
when there are no marks — traced behavior-identical. (b) The grapheme-boundary table
becomes a sorted `Uint32Array` (~4 B/char, down from 13.7) queried by binary search —
`hasGraphemeBoundary` / `nearestBoundaryAtOrBefore` / `nearestBoundaryAtOrAfter`,
transcribed from mozilla/source-map's shipped `GREATEST_LOWER_BOUND`/`LEAST_UPPER_BOUND`
pattern, verified against the Set implementation with 3,186 assertions before any code
changed; the six call sites repo-wide are enumerated in the grounding spec. This also
turns `normaliseTextMarks`' O(gap) snap walks into O(log n). (c) All four caches
evict on a running BYTE total (grapheme 4 MB · word-count 512 KB · runtime 256 KB per
wpm bucket · Arabic counts 512 KB — worst case ~6.25 MB combined, sized in the spec
against the measured data), oldest-first LRU exactly as today, still four local
copies per ADR 0131's own no-abstraction precedent.

**Unit 2 — the closure chain is cut at both edges** (`AppShell.tsx`,
`EditorPage.tsx`, `commands.ts`). Edge A: the bridge stops carrying the live body
string; `selectedSection` gains `hasContent` (a boolean that flips only when a
section first gains or last loses real words), and `edit.addTake`'s enabled check
reads it — so the bridge keeps its identity across ordinary typing. Edge B:
`contextMenuSeam`'s four builder closures are created once and read the live context
through the already-shipped `ctxRef` pattern (the keydown listener's own mechanism,
extended, not invented); `selectedSectionId`/`selectedMaterialId` stay REACTIVE as
primitive-keyed memo deps — the one-commit hold-back gate for tree-row menus
(the correctness trap the grounding pass resolved) keeps working, and gains its first
direct test.

**Unit 3 — the keystroke does one document walk, not three** (`useProseCanvas.ts`,
`sync.ts`). (i) `dispatchTransaction` computes ONE `snapshotProse` and derives both
the outgoing sections and the echo fingerprint from it (the second, redundant
snapshot call goes). (ii) The patch effect gains an identity fast path:
`canvasSnapshotsMatch`, a field-by-field comparison over the SAME field set
`canvasSignature` fingerprints — strings by `===` (content equality), marks by
`sameTextMarks` because `updateSection` re-normalises them into a new array on every
round trip — sitting strictly in FRONT of the unchanged signature check, so it can
only ever skip work it is sure about and falls through to today's exact code
otherwise. The trap the grounding pass caught: a naive fast path over
`proseToSections`' stripped shape carries no `role` and would silently reintroduce
the role-marker bug `sync.test.ts` already pins from ADR 0026 — resolved by sourcing
the fast path from the full snapshot, and pinned by new equivalence tests.

## Acceptance

Per unit, the full standing gate (typecheck · core tests · studio tests · lint ·
build · size budget · feature register · `git diff --check`), plus the
investigation's own probes re-run on the production build:

- Unit 1: the typing-retention plateau at a seeded 12k-character section falls from
  the measured ~90–110 MB to single-digit MB.
- Unit 2: the constant-content probe's slope falls from ~6.5 KB/keystroke to ~0.
- Unit 3: the patch effect provably skips `planCanvasPatch` on an ordinary keystroke
  (new integration test) while every enumerated outside-change path (replace, take
  swap, version restore, structural undo, role change) still patches; the WebKit
  footprint re-measured and recorded as observed, no number promised in advance.

Shipped markers (appended as each unit lands, with its real measured numbers —
nothing is written here before it is measured):

- Unit 1: SHIPPED 2026-08-31 — gate green (1217 core, +8 · 2085 studio · lint · build
  · size · register). Probe (production build, forced-GC Chromium, same seeded
  12k-char section): retention at 1,000 keystrokes **80.1 MB → 33.4 MB**; the grapheme
  `Set` term (46.7 MB) is gone entirely, and with the empty-marks early return the
  boundary cache is not even filled by an unmarked manuscript. The measured remainder
  is LINEAR (~33 KB/key) and was re-profiled to name it before claiming victory: the
  retained strings are each generation's `selectedBody` body-string object (flattened
  inside the word-count cache's `Map.get`, RETAINED by Root 1's render-scope chain) —
  i.e. the remainder is Unit 2's root, not a cache. Unit 1's own acceptance
  (cache plateau to single-digit MB) is therefore judged on the cache term it owns,
  which is now bounded at ~6 MB worst-case by construction and absent from the
  retained profile; the phase-level plateau number lands with Unit 2.
- Unit 2: SHIPPED 2026-08-31 — gate green (2086 studio, +1 · 1217 core · lint · build
  · size · register). Probes (production build, forced-GC Chromium): constant-content
  slope **~6.5 KB/key → ~0.26 KB/key** (flat after a ~3 MB warm-up); the full
  growing-body curve at a 12k-char section now **plateaus at Δ3.9 MB** after 1,000
  keystrokes (80.1 MB before the phase, 33.4 MB after Unit 1 alone, still climbing in
  both). Two build-time corrections to the grounding spec, recorded rather than
  silently absorbed: (1) the seam's `build` closure is invoked DURING EditorPage's
  render (the tree-row hold-back gate), where the spec's effect-written `ctxRef`
  would be one commit stale at exactly the catch-up commit — so `build` reads a
  render-written latest ref and the three event-time builders keep the committed
  `ctxRef` (the split is commented in place). (2) The new bridge-identity test
  immediately caught FOUR more same-class churn deps one level below the spec's two
  edges — `toggleBesidePane` and `runChecksNow` (each dep'd on `activeDocument` only
  for a call-time read → the new `activeDocumentRef`), `historyVersions` (re-keyed on
  id + `lastSavedAt` + the store's own identity, the provider's versionsRev memo-bust
  pattern), and `openHeldBeatComposer` (a boolean dep, not the section object). The
  test (`SmoothPage.integration.test.tsx`) pins the end property — the bridge keeps
  its identity across ordinary typing and rebuilds when `hasContent` genuinely flips
  — so any future dep of this class fails it on arrival.
- Unit 3: SHIPPED 2026-08-31 — gate green (2096 studio, +10 · 1217 core · lint ·
  build · size · register). `dispatchTransaction` now takes ONE snapshot per
  keystroke (the outgoing sections and the echo fingerprint both derive from it, via
  the new shared `canvasDocFromSnapshot` — one implementation, not the spec's inline
  copy), and the patch effect's `canvasSnapshotsMatch` fast path recognises the
  ordinary-typing echo without the third whole-document serialization. The
  equivalence property suite (`sync.test.ts`, 9 cases including the ADR 0026 role
  regression and the value-equal-marks-arrays case) pins that the fast path can never
  disagree with the signature it stands in for; the mounted-editor test
  (`SmoothPage.integration.test.tsx`) pins that an outside edit still lands in the
  canvas DOM.
- **Post-phase e2e correction (same day, its own fix commit):** the three-engine
  suite's first run caught a real one-commit-stale regression the jsdom gate could
  not see — a toolbar button that never armed on a real selection. The cause: Unit
  2's Edge B had classified `buildToolbarOverflow`/`buildAtMenu`/`buildSlashMenu` as
  event-time readers, but `FormattingToolbar` derives the bar's enabled/reason state
  from `buildToolbarOverflow()` on every RENDER, and `AtMenu` calls its builder
  during render too — so all four seam builders now read the render-written ref
  (the comment at the seam records why). After the fix the suite reads **187 passed
  · 2 skipped (by design) · 1 failed** — and the one failure
  (`toolbar.spec.ts:35`, WebKit, times out at first-load only when the suite runs in
  order, passes in isolation) was verified IDENTICAL at the pre-phase commit
  `a3a0643` in a fresh worktree: a pre-existing environment/order flake of B12's
  class, not this phase's.
- **Phase acceptance, measured on the final build (all three units):** Chromium
  typing retention at a 12k-char section, 1,000 keystrokes, forced GC —
  **80.1 MB climbing → 3.9 MB plateau**; constant-content slope **~6.5 →
  ~0.26 KB/keystroke**; WebKit (Safari's engine) footprint while typing —
  oscillation band **450–650 MB → 249–322 MB**, idle-settled **Δ+113 MB → Δ+5 MB**
  over baseline. The three measured mechanisms behind the owner's 1.3 GB tab are
  closed; whether the real Safari profile now stays flat is the owner's two-minute
  Web Inspector check in the investigation report.

## Honest limits and what this phase deliberately does not do

- The 1.3 GB figure itself was never reproduced against the owner's real Safari
  profile (no access); the fix targets the three measured mechanisms, and the probes
  above are the acceptance instrument. If the owner's tab still swells after this
  phase, the next measurement starts from the report's Safari Web Inspector check.
- The phase left two bounded churn sites: `buildMenus` made ~100+ `run` closures per
  keystroke, and `ProseCanvas.onChange` ran `sameTextMarks` for every section. Both
  were closed on 2026-10-09 by roadmap row D-B19: a row's `run` is made once and kept
  on `ctxRef`, and an untouched section's marks are compared as written. The probe,
  run again, still shows nothing retained (B19, in the open-questions archive).
- `StudioProvider`'s context value is reborn every keystroke by design (the
  persistent-immutable document model, ADR 0014); this phase stabilises what hangs
  off it, not the value itself.
- The byte budgets are recommendations sized against the measured worst case (the
  spec shows the arithmetic); tuning them later is a normal change recorded against
  this ADR, not a revert.
- `canvasSnapshotsMatch` must fingerprint the same field set as `canvasSignature`
  forever; both carry cross-referencing comments and an equivalence property test,
  the honest limit being that a future field added to neither comment nor test is
  caught only when a fixture happens to differ in it (stated in the spec, §3.6).

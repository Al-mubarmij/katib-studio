# ADR 0131 — Large-project performance: per-item memoization at the core seams

- **Status:** Accepted
- **Date:** 2026-08-26
- **Authority:** the performance & resilience phase (ADR 0127, unit 4), owner-directed
  2026-08-26. Decisions from real-browser measurement, open to owner override.
- **Grounding:** [`reference/perf-resilience-grounding-2026-08-26.md`](../reference/perf-resilience-grounding-2026-08-26.md)
  §2 (the reference map, row 3 in particular) and
  [`research/editor-large-document-performance.md`](../research/editor-large-document-performance.md)
  §1 (ProseMirror's own "touch only what changed" doctrine — see below). Unit 4's own
  measurement is the orchestrator's; this record's fix half was built and verified
  against it.

## The measured problem (orchestrator's real-Chromium profile, 2026-08-26)

Typing in a seeded 48-section / ~125k-character script (6-project library) cost
**p50 ≈ 88 ms per keystroke** — every keystroke a long task. CPU profile,
self-time, sourcemap-resolved:

| self-time | function | file:line |
|---|---|---|
| 45.6% | `graphemeBoundaries` | `packages/core/src/textRange.ts:54` |
| 18.3% | `arabicScriptShare` | `packages/core/src/searchNormalization.ts:77` |
| 3.9% | `manuscriptText`/`documentIsPredominantlyArabic` | `packages/core/src/document.ts:2357-2363` |
| 2.6% | `countWords` | `packages/core/src/runtime.ts:35` |
| 0.3% | `runtime.ts:46` (`inferBlockKind`) | `packages/core/src/runtime.ts:46` |

Save, lens switches, find and the library list were all separately measured fine —
untouched here. The one target was the per-keystroke recomputation.

## Verified call chains — who actually runs per keystroke

Read directly, not assumed, before any fix (the codebase's own standing rule: verify,
don't guess). Three independent whole-document passes run on **every** keystroke:

1. **`useProseCanvas.ts`'s `dispatchTransaction`** (`apps/studio/src/pages/editor/canvas/useProseCanvas.ts:561-598`),
   on every `tr.docChanged`: `proseToSections(next.doc)` and
   `canvasSignature(snapshotProse(next.doc))` (line 580) each call `snapshotProse`
   (`canvas/sync.ts:263`), which walks **every** section node in the ProseMirror
   document — not only the edited one — rebuilding each section's body string and
   calling `normaliseTextMarks(marks, body)` on it (`sync.ts:303`) regardless of
   whether that section carries any marks at all.
2. **The external-source-changed effect** (`useProseCanvas.ts:646-658`): after the
   provider's state round-trips back down as a new `wiring.doc` prop, `canvasSignature(source)`
   runs again over the STUDIO's own `doc.sections` (the echo guard's comparison
   half) — a third full pass, this time over the core `Section` objects rather than
   the ProseMirror snapshot.
3. **`canvasSignature`** itself (`canvas/sync.ts:343-367`) is the funnel all three
   passes go through: for **every** section, `normaliseTextMarks(s.marks ?? [], s.body)`
   → `textMarks.ts:192`'s `graphemeBoundaries(body)` — a fresh `Intl.Segmenter` walk
   of that section's **whole** body, every time, marked or not. This is the
   dominant 45.6%: not one whole-manuscript scan, but ~48 sections × up to 3 redundant
   per-keystroke passes of `graphemeBoundaries` over each section's full text.

Two further whole-document reads, unmemoized, on the RENDER path rather than inside
the canvas:

4. **`EditorPage.tsx`'s status bar** (`apps/studio/src/pages/editor/EditorPage.tsx:4126,4142`)
   calls `twoClocksMethod(activeDocument, activeFormat, twoClocks, pace)` inline in
   JSX — recomputed on every render, i.e. every keystroke, since `activeDocument` is a
   fresh object each time. `twoClocksMethod` → `speakingClockBasis` → (`document.ts:2165`)
   `documentIsPredominantlyArabic(doc)` → (`document.ts:2357-2363`, pre-fix)
   `arabicScriptShare(manuscriptText(doc))`, where `manuscriptText` **joined all 48
   section bodies into one ~125k-character string** before scanning it character by
   character with two regex tests each (`ANY_LETTER`, `ARABIC_SCRIPT` in
   `searchNormalization.ts`). This is the 18.3% + 3.9%.
5. **`StudioProvider.tsx:4445-4454`**: `wordCount`, `runtimeMinutes` and `twoClocks`
   are each `useMemo`'d keyed on `[activeDocument]` — and `activeDocument` is a new
   object reference on every `editSection` call (`document.ts`'s `updateSection`
   spreads a new `StudioDocument`), so all three recompute every keystroke.
   `documentWordCount`/`documentRuntimeMinutes` already `reduce` **per section**
   (no join) but re-ran `countWords`/`runtimeMinutesForText` on all 48 sections'
   full bodies every time regardless — the 2.6% + 0.3%.

**Traced but confirmed NOT on the per-keystroke path** (the task brief's own open
question): `breathMarks.ts:39` (`isValidBreathPosition`) runs only from
`captureBreathMark` (an explicit "add breath mark" action) and
`breathMarkPositionIssues` (`.ktb` validation) — neither fires on ordinary typing.
`durableTextRangeIntegrity`'s `ownerText` branch (`textRange.ts:205` pre-fix, now
`textRange.ts:246` after the cache was inserted above it) runs only from
`rangeCommentIntegrity`/`materialPassageLinkIntegrity`, which are called from
`restoreRangeComments`/`restorePassageLinks` (Cut-tray restore) and `ktb.ts`
import/export validation — not from `updateSection`'s own per-keystroke re-anchor
calls, which call `reanchorDurableTextRange` directly (no integrity check).

## Section identity IS preserved — confirmed, not fixed

`updateSection` (`document.ts:1218`) is the one funnel every body edit passes
through: `doc.sections.map((s) => { if (s.id !== sectionId) return s; … })` returns
the exact same `Section` object reference for every section that is not the one
being edited. Every reanchor step it calls afterwards —
`reanchorCommentsForSection`, `reanchorPassageLinksForSection`,
`reanchorScreenNotesForSection`, `reanchorShotRowsForSection`,
`reanchorDoNotTranslateForSection`, `reanchorPronunciationTermsForSection` — follows
the identical `.map()` pattern: an unrelated comment/link/note/row is returned by
reference, unchanged (each verified directly in `document.ts`, e.g.
`reanchorCommentsForSection` at line 892). So the premise the fix pattern assumed
held on inspection: **no identity-preservation fix was needed.** A new test
(`document.test.ts`, "keeps the exact object reference of every section it does not
touch (ADR 0131)") pins this directly with `.toBe`, since the caches below would
still be *correct* if this ever regressed, but would silently stop being *fast* —
nothing else would catch that.

## What shipped — content-keyed caches at the four leaf pure functions

Per-section object identity turned out not to be the useful cache key: `canvasSignature`'s
two ProseMirror-snapshot passes (chains 1–3 above) rebuild a **fresh POJO** for every
section on every call — `snapshotProse` walks the whole PM tree and concatenates each
section's body from scratch regardless of whether that section's node changed — so a
`WeakMap` keyed on those objects would never hit. What IS stable across all three
per-keystroke passes, and across consecutive keystrokes for the 47-of-48 sections the
writer did not just touch, is the **text itself**: JavaScript string equality
(`===`) is a VALUE comparison, not a reference comparison, so a freshly-concatenated
string with the same content as a previous call is `===` to it regardless of which
layer produced it. Each of the four hot pure functions therefore gained a small,
bounded, content-keyed cache (a `Map`, LRU by delete-then-reinsert on hit, evicting
the oldest entry only when adding a genuinely new key past the bound) — the same
`Map`-based shape used at all four sites, not shared as an abstraction:

- **`graphemeBoundaries`** (`packages/core/src/textRange.ts:88`, cache at line 77-78,
  bound 300 entries; the exported function was at line 54 pre-fix, now the cache's own
  doc comment). Every caller in this file, `textMarks.ts` and `breathMarks.ts` only
  ever reads the returned `Set` (`.has(...)`, spread into an array) — never mutates it
  — so sharing one cached `Set` instance across callers is safe. This is the fix for
  the dominant 45.6%: it sits underneath `normaliseTextMarks`, so it transparently
  fixes chains 1–3 above (`canvasSignature`, `snapshotProse`, `updateSection`'s own
  marks/comment re-anchoring) without touching `sync.ts`, `useProseCanvas.ts` or any
  ProseMirror plugin.
- **`arabicLetterCounts`** (`packages/core/src/searchNormalization.ts:97`, new
  export, bound 300 entries) — `arabicScriptShare` (line 130) is now a thin ratio over
  it (`letters === 0 ? 0 : arabicLetters / letters`), same signature, same output.
  Caching at the WHOLE-MANUSCRIPT-STRING granularity would have bought nothing (that
  joined string is a different value on every keystroke, by construction), so this
  requires the decomposition below as well.
- **`countWords`** (`packages/core/src/runtime.ts:54`, cache line 45, bound 500
  entries — a larger bound than the others because it is also called per-PARAGRAPH
  internally, not only per section; the exported function was at line 35 pre-fix).
- **`runtimeMinutesForText`** (`packages/core/src/runtime.ts:119`, cache line 114,
  bound 300 entries *per wpm bucket* — a `Map<wpm, Map<text, minutes>>`, since the
  result genuinely depends on tempo and a session queries only a handful of distinct
  wpm values: the reading and speaking clocks, occasionally a Format's own or a
  runtime target's).

## What shipped — decomposing the one real join

`document.ts`'s `documentIsPredominantlyArabic` (`document.ts:2368-2377` post-fix)
no longer builds `manuscriptText(doc)` (the `doc.sections.map(s => s.body).join('\n')`
that was chain 4's actual cost). It now sums `arabicLetterCounts(section.body)`
across sections and divides once:

```ts
export function documentIsPredominantlyArabic(doc: StudioDocument): boolean {
  let letters = 0
  let arabicLetters = 0
  for (const section of doc.sections) {
    const counts = arabicLetterCounts(section.body)
    letters += counts.letters
    arabicLetters += counts.arabicLetters
  }
  return letters > 0 && arabicLetters / letters > PREDOMINANTLY_ARABIC_SHARE
}
```

**Why this is provably identical**, not merely a fast approximation:

- `arabicScriptShare`'s original algorithm counted `ANY_LETTER`/`ARABIC_SCRIPT` over
  every code point of the joined string. The join separator is `'\n'`, which is never
  a letter (`\p{L}`), so it never affected either count — removing it changes
  nothing about what gets counted.
- Summing `{letters, arabicLetters}` across sections and dividing once is the
  identical fraction `(a₁+a₂+…)/(l₁+l₂+…)` a single scan of the concatenation would
  produce. This is a **ratio of sums**, not an average of per-section ratios — the
  two are different numbers whenever sections differ in length, and only the former
  matches the original single-scan formula. A regression test
  (`searchNormalization.test.ts`, "summing counts across pieces and dividing once is
  a DIFFERENT (and correct) number from averaging each piece's own share") pins this
  distinction directly: a long all-Arabic section plus a short all-English one, where
  the ratio-of-sums verdict and the wrong average-of-shares verdict disagree.
- `documentWordCount`/`documentRuntimeMinutes` needed no formula change at all — they
  already `reduce` per section (`s.body`), never joined — so caching `countWords`/
  `runtimeMinutesForText` themselves was sufficient; `runtimeMinutesForText`'s own
  per-wpm cache stores the exact number the uncached call would have returned (a
  literal memoization of that one function call), so there is no floating-point
  reassociation risk from combining terms in a different order.

## Why this is React's own doctrine, not a new pattern

The task brief's cited precedent (`reference/perf-resilience-grounding-2026-08-26.md`
§2 row 3) points at `useDeferredValue` + `memo` — the documented React mechanism for
an expensive DERIVED VIEW. This fix does not use it, deliberately: `useDeferredValue`
only re-prioritizes WHEN the expensive computation runs (deferring it to a lower
priority render); it does not reduce HOW MUCH computation happens, so it would not
have closed a 45.6%-dominant cost that was being **redundantly recomputed 2-3× per
keystroke for 47 sections that never changed**. The applicable half of the same
underlying doctrine is stated by ProseMirror's own guide (quoted directly in
`research/editor-large-document-performance.md` §1): the editor diffs the previous
document against the new one and "leave[s] the parts of the DOM that correspond to
unchanged nodes alone." This fix applies the identical principle one layer down, to
plain pure functions rather than to DOM nodes or React subtrees: skip recomputation
for a section whose TEXT did not change, keyed on the text itself since object
identity does not survive the ProseMirror-snapshot layer (see above). Per the task's
own instruction, the smaller, more direct core-side fix was tried first and
sufficient; no React-side `useDeferredValue`/`memo` change was needed or made.

## Deliberately NOT touched

- **`canvas/sync.ts`, `useProseCanvas.ts`, any ProseMirror plugin** — the three
  redundant per-keystroke passes (chains 1–3) are unchanged in shape and count; the
  fix makes each pass cheap rather than reducing how many run. Restructuring
  `canvasSignature`'s three-call pattern into fewer passes was out of scope (the task
  brief: "do NOT restructure sync.ts beyond what the caches need") and was not needed
  once the leaf functions were cheap.
- **`checks.ts`'s `findBidiHazards`** (`checks.ts:292-321`, per-paragraph
  `arabicScriptShare` calls for the pull-only Findings panel) — not on the
  per-keystroke path (Findings are pull-triggered, per the Charter's "optional,
  pull-only, post-hoc" rule), so it was not part of the measured problem. It
  transparently benefits from `arabicLetterCounts`' shared cache (same function,
  unchanged call site) but needed no direct change.
- **`reelWordCount`/`sectionPlayableRuntimeMinutes`** (`document.ts`) — scoped to the
  marked-for-reel subset or a single section, not the full 48-section reduce the
  profile measured; left untouched (they still call `countWords`/
  `runtimeMinutesForText` directly, so they inherit the same caches for free, but
  were not independently a measured cost).
- **`useDeferredValue`/`memo`** — considered (it is the reference map's own row 3
  precedent) and not used; see above.
- **Cache eviction policy correctness beyond a simple bound** — no cross-session
  persistence, no size-based (as opposed to entry-count-based) eviction. A writer
  editing many more than ~300-500 distinct section bodies in one sitting (not the
  measured 48-section/6-project scenario) would see the LRU bound reached and older
  entries evicted — correct (never a stale answer, per the tests below), only
  possibly slower than the best case. Not measured as a real scenario this phase.

## Tests

All new tests are in `packages/core` (pure-function level, no browser needed):

- `textRange.test.ts` — `graphemeBoundaries` cache correctness: same text in, same
  boundary set out (including a fresh copy of the same content); two different
  strings interleaved repeatedly never cross-contaminate; a target string survives
  400 distinct fillers pushing it out of the 300-entry bound and still recomputes
  correctly when asked again.
- `searchNormalization.test.ts` — `arabicLetterCounts` matches `arabicScriptShare`'s
  own ratio for every existing fixture; the ratio-of-sums-vs-average-of-shares
  distinction (above); the same interleaved/evicted-and-recomputed cache-correctness
  shape as `graphemeBoundaries`'.
- `runtime.test.ts` — `countWords` cache correctness (interleaved, evicted, still
  correct); `runtimeMinutesForText`'s per-wpm bucketing: the SAME text at two
  different tempos is never confused, and a text pushed out of its wpm bucket by 400
  fillers still recomputes correctly.
- `document.test.ts` — the section-identity-preservation pin (`.toBe`, above); a new
  `describe` comparing `documentWordCount`/`documentRuntimeMinutes`/
  `documentIsPredominantlyArabic` against an independently-reimplemented direct
  computation (not calling the cached functions) over three multi-section documents
  mixing Arabic and English content, one with an empty section, one entirely empty —
  called INTERLEAVED across documents and across three rounds, so a cache-key
  collision between two sections' or two documents' text would surface as a wrong
  number rather than passing silently.

**Gate status (this half): green.** `pnpm -r typecheck` · `pnpm --filter @katib/core
test` (1,113 tests, +12) · `pnpm --filter @katib/studio test` (1,755 tests, unchanged
— no `apps/studio` source file was touched) · `pnpm --filter @katib/studio lint` ·
`pnpm --filter @katib/studio build` · `pnpm --filter @katib/studio run size` (entry
174.55 kB / all-JS 352.38 kB / CSS 27.83 kB gzip, all under ADR 0129's budgets,
unchanged by this unit) · `pnpm run studio:feature-register` · `pnpm run studio:a11y`
· `git diff --check`. No `FR-U###` row moves (performance is not a recovered
capability, per ADR 0127's own "Consequences").

## Measured before → after (orchestrator's real-Chromium profile)

_Method identical to ADR 0127/0130's baseline: real Chromium via the Playwright
route, the same seeded 48-section / ~125k-character mixed-script script, the same
6-project library. Filled in by the orchestrator after re-running both the
measurement harness and the sampling profile against this fix, 2026-08-26._

| measure | before (2026-08-26) | after |
|---|---|---|
| typing, p50 per keystroke (Event Timing API) | 88 ms | **16 ms** |
| typing, p95 per keystroke | 88 ms | **16 ms** (max 96 → 24 ms) |
| long tasks during a 147-keystroke run | 147 (one per key, ~80 ms each) | **0** |
| profile idle share while typing at 25 cps | 17.7% | **78.0%** |
| `graphemeBoundaries` self-time | 45.6% | **absent from the top 22 frames** (`textRange.ts` residue ≤0.4%) |
| `arabicScriptShare` self-time | 18.3% | **absent** |
| `manuscriptText` join / `documentIsPredominantlyArabic` | 3.9% | **absent** (the join no longer exists) |
| `countWords` self-time | 2.6% | **absent** |
| save → version written | 65 ms | 39 ms |
| lens switches (Skim · Coverage · Preview · Teleprompter) | 96 · 83 · 102 · 204 ms | 39 · 36 · 62 · 148 ms |
| library usable (6 projects / 32 docs) | 221–297 ms | 231 ms (one post-rebuild outlier at 742 ms, not reproducible) |
| open the big project → canvas with content | 884 ms | 890 ms (unchanged — mount cost, not derivation) |

The remaining 16 ms per keystroke is frame-aligned work (ProseMirror view update +
React commit — the top mapped frames are `prosemirror-view` and `react-dom` at ≤0.6%
each); there is no derivation left to cut on this path.

## Honest limits

- The caches are content-keyed, not identity-keyed: correctness never depends on
  object identity being preserved anywhere (verified true today, pinned by a test),
  but the PERFORMANCE win does depend on the same text genuinely recurring across
  calls — a document type or editing pattern this phase did not measure (e.g. a
  workflow that never leaves the same handful of sections' text stable across a
  keystroke) would not benefit, though it would never regress below the pre-fix
  cost either, since a cache miss just falls through to the original computation.
- Bounds (300/300/500/300-per-wpm) were sized for the measured 48-section scenario
  with generous headroom, not derived from a formal working-set analysis; a
  meaningfully larger project is the natural next measurement if one is ever seeded.
- This fixes RECOMPUTATION, not the THREE redundant per-keystroke passes themselves
  (`canvasSignature` still runs 2-3× per keystroke) — each pass is now cheap, but a
  future change that made the underlying computation expensive again would pay that
  cost 2-3× per keystroke, same as before this unit. Collapsing the passes was out of
  scope (see "Deliberately NOT touched").

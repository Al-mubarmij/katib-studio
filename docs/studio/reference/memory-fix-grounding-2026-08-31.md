# Memory fix — grounding and build spec (2026-08-31)

_The ONE batched grounding pass for the memory-fix phase. The problem is already
root-caused and MEASURED — read
[`/Users/monzirbashir/Downloads/katib-studio-memory-investigation-verified-2026-08-31.md`](/Users/monzirbashir/Downloads/katib-studio-memory-investigation-verified-2026-08-31.md)
first; this file does not re-derive those numbers, it maps each of the three roots to
the exact shipped code and specifies the exact edit. New research is in two corpus
entries — [`../research/react-closure-scope-retention.md`](../research/react-closure-scope-retention.md)
(new, Unit 2) and the dated addendum on
[`../research/editor-large-document-performance.md`](../research/editor-large-document-performance.md)
(Unit 1's memory dimension) — read them for sources, dates and honest confidence
levels; this file is the build spec derived from them. Build from this file with NO
per-feature re-research. Nothing below has been implemented; do not treat any line as
already shipped._

_HEAD at grounding time: `a3a0643`. Every file:line below was read directly at this
commit, not assumed._

_Scope boundary (de-personalization rule): every fix below is universal to any writer
using the studio in any browser — none of it is YouTube-specific, Arabic-specific, or
project-type-specific (Unit 1's caches serve every Format equally; Unit 2's closure
chain is app-shell plumbing; Unit 3's echo guard is the one continuous-canvas seam
every document type shares). Nothing here needs a pack/format data gate._

---

## 0. Sequencing recommendation

Three units, independently gateable, in this order:

1. **Unit 1 (core caches, §1)** — smallest blast radius (four pure functions in
   `packages/core`, zero React/app-shell code touched), and it is a pure REFINEMENT of
   already-shipped ADR 0131 code, not new architecture. Do first.
2. **Unit 2 (closure chain, §2)** — self-contained to `AppShell.tsx` +
   `EditorPage.tsx` + `commands.ts`'s one enabled-check, no dependency on Unit 1.
   Independently gateable; do second only because it touches more call sites (test
   fixtures) than Unit 1 and benefits from Unit 1's gate being green first as a sanity
   checkpoint.
3. **Unit 3 (per-keystroke pass count, §3)** — **verdict: BUILD, not defer** — see §3
   for the full reasoning and the one correctness trap (the ROLE field) that a naive
   read of the candidate design would have reintroduced a real, already-once-fixed bug
   (`sync.test.ts:210`). Depends on nothing above; sequenced last because it is the
   deepest read of the three and benefits from the other two units' gates already
   being green.

Each unit is its own commit per `CLAUDE.md`'s "one commit per phase/unit" rule — these
are three independent units within one phase, not one unit split three ways.

---

## 1. Unit 1 — core caches (Root 2: ~7.5–10 KB/char retained, ~90–110 MB at a
   12k-char section)

### 1.1 Real source

- **ADR 0131** (`docs/studio/decisions/0131-large-project-performance.md`) — the
  caches this unit refines already exist; ADR 0131's own "Honest limits" section
  states the bounds were "sized for the measured 48-section scenario with generous
  headroom, not derived from a formal working-set analysis" — this unit IS that
  analysis, arriving at BYTES instead of entry-count as the right unit.
- **`docs/studio/research/editor-large-document-performance.md` §1** — ProseMirror's
  own "touch only what changed" doctrine (Marijn Haverbeke, quoted directly, fetched
  2026-08-26). Unit 1(b)'s Uint32Array replacement applies the identical principle one
  layer down from decorations to a plain per-character boundary table.
- **mozilla/source-map's `lib/binary-search.js`** — the real, shipped precedent for a
  sorted-index binary search with a directional bias (`GREATEST_LOWER_BOUND` /
  `LEAST_UPPER_BOUND`), fetched directly 2026-08-31, full detail and quote in
  `../research/react-closure-scope-retention.md`'s sibling entry — actually filed in
  the `editor-large-document-performance.md` addendum (§ below, Unit 1(b)) since it's
  this unit's own citation, not Unit 2's.
- **This investigation's own report** (`/Users/monzirbashir/Downloads/katib-studio-memory-investigation-verified-2026-08-31.md`)
  — the measured numbers (13.7 B/char Set, 46.7 MB filled cache) this unit's budget
  sizing is calibrated against.

### 1.2 Exact shipped code

- `packages/core/src/textRange.ts:54-102` — `graphemeBoundaries`, its cache
  (`graphemeBoundariesCache`, a `Map<string, Set<number>>`, bound
  `GRAPHEME_BOUNDARIES_CACHE_LIMIT = 300`).
- `packages/core/src/textRange.ts:126-140` — `rangePrefix`/`rangeSuffix`, both spread
  `graphemeBoundaries(text)` into an array and filter/find.
- `packages/core/src/textRange.ts:149,182,392` — `captureDurableTextRange`,
  `reanchorDurableTextRange`'s `validAt`, `durableTextRangeIntegrity` — all three call
  `boundaries.has(x)`.
- `packages/core/src/textMarks.ts:18,190-202` — `normaliseTextMarks`'s `snapDown`/
  `snapUp`, which walk one index at a time (`while (i > 0 && !boundaries.has(i)) i -= 1`)
  until they hit a boundary — the O(gap length) loop the binary-search replacement
  fixes directly.
- `packages/core/src/breathMarks.ts:25,36-40` — `isValidBreathPosition`:
  `graphemeBoundaries(body).has(position)`.
- `apps/studio/src/pages/editor/materials/MaterialReader.tsx:121,225-226` —
  `readSelection`: `boundaries.has(start) && boundaries.has(end)`.
- `packages/core/src/runtime.ts:45-68` (`countWords`, cache line 46, bound `500`),
  `runtime.ts:114-138` (`runtimeMinutesForText`, cache line 115, bound `300` per wpm
  bucket — a `Map<number, Map<string, number>>`).
- `packages/core/src/searchNormalization.ts:82-111` (`arabicLetterCounts`, cache line
  83, bound `300`).

**Every caller of `graphemeBoundaries` in the repo** (confirmed by `rg`, no others
exist): the six sites above. All of them only ever call `.has(x)` or spread-then-
filter/find — none mutate the returned collection, and none call `.size` or iterate
in an order-independent way — so a value type swap (`Set<number>` → sorted
`Uint32Array`) is a complete, closed set of call sites.

### 1.3 Exact edit shapes

#### (a) Early return in `normaliseTextMarks` for empty `marks` — quick-confirm, CONFIRMED SAFE

Read `packages/core/src/textMarks.ts:190-232` in full. With `marks.length === 0`: the
`for (const mark of marks)` loop (204) never executes, so `cleaned` stays `[]`; sorting
an empty array is a no-op; the merge loop over `cleaned` never executes, so `merged`
stays `[]`. The function returns `[]` regardless of what `graphemeBoundaries(body)`
would have returned. **Behavior-identical, confirmed by tracing the code, not
assumed.**

```ts
export function normaliseTextMarks(marks: readonly TextMark[], body: string): TextMark[] {
  if (marks.length === 0) return []
  const limit = body.length
  const boundaries = graphemeBoundaries(body)
  // ...unchanged...
```

This alone kills the dominant fill traffic ADR 0131 already named: `sync.ts:364`'s
`canvasSignature` calls `normaliseTextMarks(s.marks ?? [], s.body)` for **every**
section on **every** pass, and most sections in an ordinary manuscript carry no
formatting at all.

#### (b) `graphemeBoundaries`: `Set<number>` → sorted `Uint32Array` + binary search — DEEP, VERIFIED

**Precedent, fetched and quoted directly, 2026-08-31:**
[mozilla/source-map, `lib/binary-search.js`](https://github.com/mozilla/source-map/blob/c97d38b70de088d87b051f81b95c138a74032a43/lib/source-map-consumer.js)
ships exactly this shape for the same reason (a sorted position table, queried by
nearest-match, not exact-match): two bias constants —

```js
exports.GREATEST_LOWER_BOUND = 1
exports.LEAST_UPPER_BOUND = 2
```

— and a `search(needle, haystack, compare, bias)` function whose own comment states
the rationale directly: *"mappings between original and generated line/col pairs are
single points, and there is an implicit region between each of them, so a miss just
means that you aren't on the very start of a region."* That is the exact shape
`rangePrefix`/`rangeSuffix`/`snapDown`/`snapUp` already need today (find the nearest
grapheme boundary at-or-before / at-or-after an arbitrary offset) — this fix
transcribes the same GLB/LUB pattern under different names (`nearestBoundaryAtOrBefore`/
`nearestBoundaryAtOrAfter`), not a new invention.

**Why a `Uint32Array` and not a plain sorted `number[]`:** the measured cost is 13.7
bytes per character for the `Set` (V8's per-entry overhead dominates a `Set<number>`
of small integers); a `Uint32Array` stores each boundary as a raw 4-byte slot with no
per-element boxing or hash-table overhead — a ~3.4× reduction *before* the byte-bound
in (c) below does anything. `Uint32Array` (not a plain array) also removes the box:
`.add`/`.delete` do not exist on a typed array, so the "returns a Set every caller only
reads" mutation-safety concern ADR 0131's own test names (`textRange.test.ts:~320`,
below) becomes structurally impossible rather than merely conventionally avoided — a
strictly stronger guarantee than today's.

**Verified, not assumed:** a `node -e`-style script (kept at
`/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/f5581d8f-ad26-46e9-a7e6-139aea0a94ea/scratchpad/verify_boundaries.mjs`
this session; copy it into the implementer's own scratch space before running, it is
not part of the repo) ran **3,186 assertions** comparing the current Set-based
`rangePrefix`/`rangeSuffix`/`snapDown`/`snapUp`/`.has()` against the exact
Uint32Array + binary-search replacement below, across seven strings: empty, single
ASCII char, plain ASCII, Arabic with heavy diacritics (`مَرْحَبًا بِكَ فِي هَذَا
الِاخْتِبَارِ`), an emoji ZWJ family sequence, flag-emoji regional indicators plus
Arabic plus diacritics mixed, and a short mixed-script string — **0 failures**. This
is the exact API to ship:

```ts
// packages/core/src/textRange.ts

function computeGraphemeBoundaries(text: string): Uint32Array {
  const boundaries: number[] = [0]
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  for (const item of segmenter.segment(text)) {
    if (item.index !== boundaries[boundaries.length - 1]) boundaries.push(item.index)
  }
  if (boundaries[boundaries.length - 1] !== text.length) boundaries.push(text.length)
  return Uint32Array.from(boundaries)
}

export function graphemeBoundaries(text: string): Uint32Array {
  // ...same cache lookup/insert shape as today, see (c) below for the byte-bound...
}

/** Binary search: is `value` one of `boundaries` (sorted ascending)? O(log n). */
export function hasGraphemeBoundary(boundaries: Uint32Array, value: number): boolean {
  let lo = 0
  let hi = boundaries.length - 1
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1
    const v = boundaries[mid]
    if (v === value) return true
    if (v !== undefined && v < value) lo = mid + 1
    else hi = mid - 1
  }
  return false
}

/** The largest boundary <= `at`. `boundaries[0]` is always 0, so this is always
 *  defined for any `at >= 0` — every caller already clamps to that range. */
export function nearestBoundaryAtOrBefore(boundaries: Uint32Array, at: number): number {
  let lo = 0
  let hi = boundaries.length - 1
  let ans = boundaries[0] ?? 0
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1
    const value = boundaries[mid]
    if (value !== undefined && value <= at) { ans = value; lo = mid + 1 } else hi = mid - 1
  }
  return ans
}

/** The smallest boundary >= `at`. The last entry is always `text.length`, so this is
 *  always defined for any `at <= text.length` — every caller already clamps. */
export function nearestBoundaryAtOrAfter(boundaries: Uint32Array, at: number): number {
  let lo = 0
  let hi = boundaries.length - 1
  let ans = boundaries[boundaries.length - 1] ?? 0
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1
    const value = boundaries[mid]
    if (value !== undefined && value >= at) { ans = value; hi = mid - 1 } else lo = mid + 1
  }
  return ans
}
```

**Before/after, every call site:**

`textRange.ts` — `rangePrefix`/`rangeSuffix` (126-140):

```ts
// before
function rangePrefix(text: string, at: number): string {
  const boundaries = [...graphemeBoundaries(text)].filter((boundary) => boundary <= at)
  const floor = Math.max(0, at - TEXT_RANGE_CONTEXT)
  const start = boundaries.find((boundary) => boundary >= floor) ?? at
  return text.slice(start, at)
}
// after
function rangePrefix(text: string, at: number): string {
  const boundaries = graphemeBoundaries(text)
  const floor = Math.max(0, at - TEXT_RANGE_CONTEXT)
  const candidate = nearestBoundaryAtOrAfter(boundaries, floor)
  const start = candidate <= at ? candidate : at
  return text.slice(start, at)
}

// before
function rangeSuffix(text: string, at: number): string {
  const ceiling = Math.min(text.length, at + TEXT_RANGE_CONTEXT)
  const boundaries = [...graphemeBoundaries(text)].filter(
    (boundary) => boundary >= at && boundary <= ceiling,
  )
  const end = boundaries.at(-1) ?? at
  return text.slice(at, end)
}
// after
function rangeSuffix(text: string, at: number): string {
  const boundaries = graphemeBoundaries(text)
  const ceiling = Math.min(text.length, at + TEXT_RANGE_CONTEXT)
  const candidate = nearestBoundaryAtOrBefore(boundaries, ceiling)
  const end = candidate >= at ? candidate : at
  return text.slice(at, end)
}
```

`captureDurableTextRange` (149-153), `reanchorDurableTextRange`'s `validAt` (182-183),
`durableTextRangeIntegrity` (392-394) — every `boundaries.has(x)` becomes
`hasGraphemeBoundary(boundaries, x)`, no other change.

`textMarks.ts:190-202` (`normaliseTextMarks`'s snap loops), AFTER the (a) early
return:

```ts
// before
const snapDown = (at: number): number => {
  let i = Math.max(0, Math.min(at, limit))
  while (i > 0 && !boundaries.has(i)) i -= 1
  return i
}
const snapUp = (at: number): number => {
  let i = Math.max(0, Math.min(at, limit))
  while (i < limit && !boundaries.has(i)) i += 1
  return i
}
// after
const snapDown = (at: number): number =>
  nearestBoundaryAtOrBefore(boundaries, Math.max(0, Math.min(at, limit)))
const snapUp = (at: number): number =>
  nearestBoundaryAtOrAfter(boundaries, Math.max(0, Math.min(at, limit)))
```

(Import `nearestBoundaryAtOrBefore`/`nearestBoundaryAtOrAfter` alongside the existing
`graphemeBoundaries` import at `textMarks.ts:18`.) This is the O(1)-amortized
replacement for the O(gap length) walk the brief specifically flagged — a long run of
combining marks or a wide emoji cluster used to cost one loop iteration per UTF-16
unit crossed; it now costs `O(log n)` regardless of gap length.

`breathMarks.ts:36-40`:

```ts
// before
graphemeBoundaries(body).has(position)
// after
hasGraphemeBoundary(graphemeBoundaries(body), position)
```

(Import `hasGraphemeBoundary` alongside `graphemeBoundaries` at `breathMarks.ts:25`.)

`MaterialReader.tsx:225-226`:

```ts
// before
const boundaries = graphemeBoundaries(material.body)
return end > start && boundaries.has(start) && boundaries.has(end) ? { start, end } : null
// after
const boundaries = graphemeBoundaries(material.body)
return end > start && hasGraphemeBoundary(boundaries, start) && hasGraphemeBoundary(boundaries, end)
  ? { start, end }
  : null
```

(Import `hasGraphemeBoundary` alongside `graphemeBoundaries` at `MaterialReader.tsx:121`
— both come from `@katib/core`, re-exported automatically via
`packages/core/src/index.ts:6`'s `export * from './textRange'`, no index change
needed.)

**Any test that spreads the return value (`[...graphemeBoundaries(text)]`) needs NO
change** — `Uint32Array` is iterable and spreads into a plain `number[]` identically
to a `Set`; this was confirmed as part of the same verification run. Only tests that
call `.has(...)` directly on the return value need to switch to
`hasGraphemeBoundary(...)`.

#### (c) Byte-bounded caches, all four — DEEP

**The accounting formula** (approximate, a BUDGET not an exact byte-count — the same
honesty ADR 0131's own entry-count bound already claims: "generous headroom, not a
formal working-set analysis"):

```ts
// key: UTF-16 storage, 2 bytes/unit (a slight overestimate for latin1-only strings,
// which V8 sometimes stores at 1 byte/unit — the estimate is deliberately generous,
// biasing toward evicting SOONER, never toward over-retaining).
const keyBytes = (key: string) => key.length * 2
```

Per cache, the value cost added to `keyBytes`:

| cache | value shape | value cost formula | budget |
|---|---|---|---|
| `graphemeBoundariesCache` (`textRange.ts`) | `Uint32Array`, one 4-byte slot per boundary | `boundaries.length * 4 + 64` (typed-array/Map-entry overhead) | **4 MB** |
| `wordCountCache` (`runtime.ts`) | one `number` | `16` (Map-entry + boxed-number overhead; V8 Smis are cheaper but this stays a safe over-estimate) | **512 KB** |
| `runtimeMinutesCache` (`runtime.ts`), per wpm bucket | one `number` | `16` | **256 KB per bucket** |
| `arabicLetterCountsCache` (`searchNormalization.ts`) | `{letters, arabicLetters}` | `32` (two small numbers + object header) | **512 KB** |

**Why these numbers, sized against THIS investigation's measured data:** the report
measured 13.7 B/char for the OLD `Set`-based `graphemeBoundariesCache`, 46.7 MB filled
at a 12k-char section (300 entries × ~160 KB). With the Uint32Array switch in (b), the
per-character cost falls to ~4 B/char — a 12k-char entry now costs ~48 KB (down from
~160 KB) — so a 4 MB budget holds roughly 80+ such entries at the WORST-CASE 12k-char
section (vs. today's fixed 300, which is the number that produced 46.7 MB), and scales
DOWN automatically for realistic sections (a 500-char section costs ~2 KB/entry, so
the same 4 MB budget holds ~2,000 entries — more headroom than today for the common
case, less for the pathological one, which is exactly the point of a byte bound over
an entry-count bound). `wordCountCache`/`runtimeMinutesCache`/`arabicLetterCountsCache`
are all dominated by the KEY (the section body string itself, duplicated as a `Map`
key regardless of which of the four caches holds it) since their VALUES are tiny
fixed-size numbers — a 512 KB budget at a 12k-char key holds ~21 entries (down from
500/300 today at that pathological length, but again scales up for realistic
sections). **Combined worst case, all four caches simultaneously full at 12k-char
entries:** ~4 MB + 0.5 MB + ~1.25 MB (assuming ≤5 distinct wpm buckets, the report's
own "a session queries only a handful of distinct wpm values") + 0.5 MB ≈ **6.25 MB**
— solidly inside the investigation report's own stated acceptance target ("the
plateau... should fall from ~100 MB to a few MB"). These numbers are a recommendation,
not a law — the implementer may tune them, but should keep the WORST-CASE combined
total in the single-digit-MB range these were sized for, and should record any change
with the same reasoning shown here.

**The eviction shape** — identical in spirit to today's oldest-first LRU (delete-then-
reinsert on hit moves an entry to the newest position; `Map` preserves insertion
order), just evicting on a running BYTE total instead of a `size` count, and evicting
possibly MORE than one entry per insert (today's bound only ever evicts one, since one
insert always breaches an entry-count limit by exactly one; a byte budget can be
breached by one new large entry needing several old small ones evicted, or vice
versa):

```ts
// textRange.ts — the shape every one of the four caches repeats locally (ADR 0131
// deliberately did not abstract this; keep that precedent — four small copies, not
// one shared generic cache class).
const GRAPHEME_BOUNDARIES_BUDGET_BYTES = 4 * 1024 * 1024
const graphemeBoundariesCache = new Map<string, Uint32Array>()
let graphemeBoundariesCacheBytes = 0

function graphemeBoundariesEntryBytes(key: string, boundaryCount: number): number {
  return key.length * 2 + boundaryCount * 4 + 64
}

export function graphemeBoundaries(text: string): Uint32Array {
  const cached = graphemeBoundariesCache.get(text)
  if (cached) {
    graphemeBoundariesCache.delete(text)
    graphemeBoundariesCache.set(text, cached)
    return cached
  }
  const boundaries = computeGraphemeBoundaries(text)
  const bytes = graphemeBoundariesEntryBytes(text, boundaries.length)
  while (
    graphemeBoundariesCache.size > 0 &&
    graphemeBoundariesCacheBytes + bytes > GRAPHEME_BOUNDARIES_BUDGET_BYTES
  ) {
    const oldestKey = graphemeBoundariesCache.keys().next().value
    if (oldestKey === undefined) break
    const oldest = graphemeBoundariesCache.get(oldestKey)
    graphemeBoundariesCache.delete(oldestKey)
    if (oldest) graphemeBoundariesCacheBytes -= graphemeBoundariesEntryBytes(oldestKey, oldest.length)
  }
  graphemeBoundariesCache.set(text, boundaries)
  graphemeBoundariesCacheBytes += bytes
  return boundaries
}
```

One edge case to keep, matching today's behavior: a SINGLE entry larger than the
whole budget (a pathologically long section, larger than 4 MB of boundaries alone)
must still be cached — the `while` loop's `graphemeBoundariesCache.size > 0` guard
stops evicting once the cache is empty, so the oversized entry is inserted anyway
(the budget is then temporarily exceeded by exactly that one entry, and the NEXT
insert evicts it immediately if it's still the only/oldest one) — this mirrors
today's entry-count bound, which also always admits at least one entry regardless of
its size, and never throws or refuses to cache.

The same shape, with the numbers from the table, for `wordCountCache`
(`runtime.ts:45-68`), `runtimeMinutesCache` (`runtime.ts:114-138`, the byte total
tracked PER WPM BUCKET, i.e. `let bytes = 0` per inner `Map`, not one shared total
across buckets — matches today's per-bucket 300-entry bound), and
`arabicLetterCountsCache` (`searchNormalization.ts:82-111`).

**Tests that pin current cache behavior (`rg`-confirmed, exhaustive):**

- `packages/core/src/textRange.test.ts:287-` — `describe('graphemeBoundaries —
  bounded content-keyed cache (ADR 0131)')`, four `it`s: purity/re-hit (287),
  never-confuses-two-strings-interleaved (299), survives-400-fillers-past-the-bound
  (312), and one more asserting the returned collection is read-only-safe (title
  mentions "Set" — rename its description once the return type is `Uint32Array`,
  since the mutation-safety property becomes STRUCTURAL rather than conventional; the
  assertion itself, round-tripping through `captureDurableTextRange`, needs no
  change). The "survives 400 fillers past the bound" test needs updating **in
  substance**: today it pushes 400 DISTINCT short strings to prove entry-count
  eviction; under a byte bound the same test still works (400 short fillers exceed
  any of the entry counts a 4 MB budget would hold for short strings) but should
  additionally cover the BYTE-bound-specific case: one string long enough that adding
  it evicts SEVERAL older entries in one insert, not just one.
- `packages/core/src/runtime.test.ts:88-` — `describe('countWords /
  runtimeMinutesForText — bounded content-keyed caches (ADR 0131)')`, including
  `runtimeMinutesForText caches per wpm — the SAME text at two tempos is not
  confused` (105).
- `packages/core/src/searchNormalization.test.ts:156-` — `describe('arabicLetterCounts
  (ADR 0131)')`, including `the cache never confuses two different strings, even
  interleaved past its bound` (186).
- `packages/core/src/document.test.ts:463` — `keeps the exact object reference of
  every section it does not touch (ADR 0131)` — **unaffected by this unit** (it pins
  `updateSection`'s section-array identity preservation, nothing about the four
  caches' internal representation); listed here only to confirm it was checked and
  correctly found out of scope.
- `packages/core/src/document.test.ts:641` — the
  `documentWordCount`/`documentRuntimeMinutes`/`documentIsPredominantlyArabic`
  cross-check against an independently-reimplemented direct computation — this is the
  STRONGEST existing regression guard for Unit 1(c)'s correctness, since it compares
  cached output against a from-scratch computation across interleaved documents; it
  needs no change, only re-running.

**New tests this unit requires:**

- `graphemeBoundaries`/`hasGraphemeBoundary`/`nearestBoundaryAtOrBefore`/
  `nearestBoundaryAtOrAfter` parity: for a battery of strings (reuse the seven from
  the verification script above, committed as a fixture), assert the binary-search
  functions agree with a linear reference scan — the property test form of what the
  scratch script already proved ad hoc.
- Byte-eviction: insert one string long enough to consume most of a cache's budget by
  itself, then insert a second that would push the total over budget, and assert the
  FIRST is evicted even though only one entry was added (proving eviction is byte-
  driven, not count-driven) — plus a control asserting many SHORT strings still
  behave like a generous entry-count cache in practice (the common case shouldn't
  regress).
- Empty-marks early return: `normaliseTextMarks([], anything)` returns `[]` without
  needing `graphemeBoundaries` to have been called at all — assert via a spy/mock on
  `graphemeBoundaries` (or by checking the cache's `size` is unaffected by a call with
  empty marks) that the function genuinely short-circuits rather than merely
  happening to return the same value.

### 1.4 Risks and rollback

- **Risk:** a byte-accounting bug (miscounted eviction) could leave a cache
  unboundedly growing again, silently reintroducing Root 2. Mitigated by the new
  byte-eviction test above, which would fail loudly (a `while` loop that never
  terminates, or a total that only grows, is directly observable in a test asserting
  the cache never exceeds its budget after N insertions of varying sizes).
- **Risk:** `Uint32Array` cannot hold a boundary offset above `2^32 - 1` — irrelevant
  in practice (a `2^32`-character section is >4 billion characters; the studio's own
  measured worst case is ~50k characters, eight orders of magnitude below the limit).
  Not worth guarding.
- **Rollback:** each of the four caches is independently revertible (git revert the
  one function's diff) without touching the other three or any call site outside
  `packages/core` — the API surface (`graphemeBoundaries` returning something
  iterable/spreadable, `hasGraphemeBoundary` existing) is additive-compatible with a
  partial revert only if the revert also reverts the call-site changes in (b); do not
  revert (b) alone while keeping (c), since (c)'s value-cost formula assumes a
  `Uint32Array`.

### 1.5 Acceptance gate

Re-run the investigation's own typing probe (`memprobe.mjs` — the report names it as
reusable, kept in that session's scratchpad; copy it somewhere permanent before
running) against a seeded 12k-character mixed-script section: the cache-fill plateau
must fall from the report's measured ~90–110 MB to a few MB (§1.3(c)'s combined
worst-case estimate: ~6.25 MB). Plus the standing repo gate in full (`pnpm -r
typecheck` · `pnpm --filter @katib/core test` · `pnpm --filter @katib/studio test` ·
`pnpm --filter @katib/studio lint` · `pnpm --filter @katib/studio build` · `pnpm
--filter @katib/studio run size` · `pnpm run studio:feature-register` · `git diff
--check`).

---

## 2. Unit 2 — the closure chain (Root 1: ~6.5 KB retained per keystroke, forever)

### 2.1 Real source

- **Kevin Schiener, "Sneaky React Memory Leaks: How `useCallback` and closures can
  bite you"** (schiener.io, published 2024-03-03, fetched directly 2026-08-31) — the
  named mechanism: *"All closures share a common context object from the time they
  were created."* Quoted fix pattern: move large/long-lived captured values into a
  `useRef`. Full detail and quotes in the new corpus entry,
  `../research/react-closure-scope-retention.md`.
- **Vyacheslav Egorov (V8 team), "Grokking V8 closures for fun (and profit?)"**
  (mrale.ph, 2012-09-23, fetched directly 2026-08-31 — the mechanism it describes is
  V8's own closure/Context implementation and has not changed since; dated honestly,
  not claimed as current news) — the ENGINE-level confirmation: *"if `Context` is
  potentially needed it will be created eagerly when you enter the scope and will be
  shared by all closures created in the scope"* — and a worked example showing a
  closure that never touches a large captured value still retains it, because it
  shares that value's Context with a sibling closure that does. This is the "even
  closures not using certain variables retain them through the shared Context"
  mechanism named directly in the corpus entry.
- **This codebase's own precedent for the fix:** `AppShell.tsx:379-384`'s `ctxRef` —
  already built, already comment-documented ("The keyboard listener reads the context
  through a ref, so it is attached ONCE for the life of the app instead of being torn
  down and rebuilt on every keystroke") — this unit extends the SAME pattern to the
  seam that does not yet use it.

### 2.2 The churn, mapped edge by edge from the current source (not assumed)

Two INDEPENDENT churn sources, both confirmed by reading the exact dependency arrays,
not inferred:

**Edge A — `EditorPage.tsx`'s `commandBridge` (the true root).**
`EditorPage.tsx:3449-3639` — `const commandBridge = useMemo<EditorCommandBridge>(...,
deps)` and its `deps` array includes `selectedBody` (line 3575). `selectedBody =
selectedSection?.body ?? ''` (line 3447), and `selectedSection` (line 2474-2480) is
`useMemo(() => activeDocument.sections.find(s => s.id === selectedSectionId), [
activeDocument, selectedSectionId])`. `activeDocument` is `StudioProvider.tsx`'s own
state, and `packages/core/src/document.ts:1298-1318`'s `updateSection` — the ONE
funnel every body edit passes through — returns a **new** `Section` object (`const
next: Section = { ...s }`) for the section being typed in, on **every** call, i.e.
every keystroke. So: **every keystroke → `activeDocument` new reference →
`selectedSection` new reference → `selectedBody` a new string value → `commandBridge`'s
`useMemo` deps changed → `commandBridge` is a brand-new object, with ~15 freshly
allocated inline closures (`toggleSections: () => setShowNavigator((v) => !v)`,
`toggleFocusLens: pressFocusLens`, `toggleSkimLens: () => pressReadLens('skim',
skimLens)`, … — every arrow function literal written inside the factory at
3450-3571), every keystroke.** This matches the investigation report's own named
retained closures (`toggleSkimLens`, `toggleSections`) exactly — they are
`commandBridge`'s own inline closures, not `contextMenuSeam`'s.

`EditorPage.tsx:3640-3642` — `useEffect(() => { onCommandBridge?.(commandBridge) },
[commandBridge, onCommandBridge])` fires on every one of those fresh `commandBridge`
objects, calling `AppShell`'s `setEditorBridge` (the prop AppShell passes as
`onCommandBridge`) with a new value every keystroke.

**`selectedBody`'s ONLY reason for existing on the bridge, confirmed by an exhaustive
repo grep (`rg -n "\.selectedSection\." apps/studio/src`) — it is read in exactly ONE
place, repo-wide:** `apps/studio/src/app/commands.ts:1126` —
`enabled: (c) => (c.editor?.selectedSection?.body ?? '').trim().length > 0` — the
`edit.addTake` command's enabled check (pinned by
`apps/studio/src/app/CommandPalette.test.tsx:400`, `'drops Edit ▸ Add take when the
selected section has no words yet'`, using `body: '   '` to test the trim). **No other
command, menu row, or context-menu row anywhere in the app reads `.selectedSection.body`
or `.selectedSection.title`'s live content on every keystroke** — `.title` is read by
several rows (`commands.ts:1090,1102,1120,1139,1367`) but only for a LABEL string that
changes when the writer renames the SECTION HEADING, not on every body keystroke.

This is the load-bearing finding: **the whole per-keystroke object churn exists to
keep one boolean (`.trim().length > 0`) fresh for one command's `enabled` check.**

**Edge B — `AppShell.tsx`'s `contextMenuSeam`.**
`AppShell.tsx:114` — `const [editorBridge, setEditorBridge] = useState<...>(null)`
receives Edge A's fresh `commandBridge` every keystroke (via
`onCommandBridge={setEditorBridge}`, wired where `EditorPage` is rendered).
`AppShell.tsx:255-346` — `const ctx = useMemo<CommandContext>(..., [studio, formats,
projectTypes, formatsAtLimit, exportEntries, editorBridge, promiseRows, materialRows,
shortPromotion])` — `editorBridge` is a dep, so `ctx` is a new object every keystroke
**via Edge A alone**. `AppShell.tsx:366-377` — `const contextMenuSeam =
useMemo<ContextMenuSeam>(() => ({ build: ..., buildToolbarOverflow: ...,
buildAtMenu: ..., buildSlashMenu: ..., entryActIds: ENTRY_ACT_IDS, selectedSectionId:
ctx.editor?.selectedSection?.id ?? null, selectedMaterialId: ... }), [ctx])` — deps
`[ctx]`, so this recomputes every keystroke too, minting four fresh closures
(`build`/`buildToolbarOverflow`/`buildAtMenu`/`buildSlashMenu`) that each close over
`ctx` — matching the report's other two named retainers exactly.

**A second, independent reason `ctx` churns every keystroke, found by this pass and
NOT eliminated by fixing Edge A alone:** `apps/studio/src/features/session/
StudioProvider.tsx:4511-` — the ENTIRE `StudioValue` returned by `useStudio()` is one
`useMemo` whose factory includes `activeDocument` directly (line 4556), and
`activeDocument` is — as established above — a new reference every keystroke
regardless of anything `EditorPage` does. So `studio` (the first entry in `ctx`'s own
deps array) is **also** a new object every keystroke, independent of Edge A. **This
means `ctx` cannot be made keystroke-stable by fixing Edge A alone** — it is an
architectural fact of the persistent-immutable-document model (ADR 0014), the same
fact ADR 0131 already worked around rather than fought ("Deliberately NOT touched").
Unit 2's fix does not try to change this — it makes the SPECIFIC closures that don't
need to change every keystroke stop doing so, `ctx`'s own object identity churning
underneath them notwithstanding.

### 2.3 The candidate design, evaluated against the code, and the correctness trap resolved

**Both edges need a fix; fixing only one leaves the other producing fresh, retained
closures every keystroke.**

**Edge A fix — stop exposing the live body string; expose the one boolean it's for.**

Change `EditorCommandBridge.selectedSection`'s shape
(`EditorPage.tsx`, the `export interface EditorCommandBridge` block) from:

```ts
selectedSection: { id: string; title: string; body: string; reel: boolean } | null
```

to:

```ts
/** `hasContent` replaces the live `body` string (ADR-pending memory fix): the ONE
 *  consumer repo-wide (`commands.ts`'s `edit.addTake` enabled check) only ever asked
 *  "does this section have real words yet", never the text itself — exposing the
 *  live string forced this whole bridge to be rebuilt, with ~15 fresh closures, on
 *  every keystroke, since the body changes every keystroke and a boolean does not
 *  (except on the one keystroke that empties or first fills a section). */
selectedSection: { id: string; title: string; hasContent: boolean; reel: boolean } | null
```

At the construction site (`EditorPage.tsx:3450-3453`):

```ts
// before
const selectedBody = selectedSection?.body ?? ''
// ...
selectedSection: selectedId
  ? { id: selectedId, title: selectedTitle, body: selectedBody, reel: selectedReel }
  : null,
// deps: [..., selectedBody, ...]

// after
const selectedHasContent = (selectedSection?.body ?? '').trim().length > 0
// ...
selectedSection: selectedId
  ? { id: selectedId, title: selectedTitle, hasContent: selectedHasContent, reel: selectedReel }
  : null,
// deps: [..., selectedHasContent, ...]  (selectedBody removed from the deps array entirely)
```

`selectedHasContent` is still recomputed every render (a cheap `.trim().length > 0`
read off the section object — not itself a problem, since RE-COMPUTING a primitive is
free; the expensive part was always the OBJECT ALLOCATION `useMemo` triggers when its
deps compare unequal). Since booleans compare by value, `commandBridge`'s `useMemo`
now only recomputes when `selectedHasContent` genuinely FLIPS — the first character
typed into an empty section, or the last character deleted from one — not on every
keystroke of ordinary typing. This is the change that stops Edge A's ~15 closures
being reallocated every keystroke.

**Consumer update — `commands.ts:1126`:**

```ts
// before
enabled: (c) => (c.editor?.selectedSection?.body ?? '').trim().length > 0,
// after
enabled: (c) => c.editor?.selectedSection?.hasContent === true,
```

**Test fixture updates required (mechanical, TS-checked — `pnpm -r typecheck` will
name every remaining site):** every literal `selectedSection: { id, title, body,
reel }` in a test file needs its `body: '...'` replaced with `hasContent:
<boolean>` (a non-empty/non-whitespace `body` string becomes `hasContent: true`; `''`
or whitespace-only becomes `hasContent: false`). Confirmed sites, `rg`'d directly:
`apps/studio/src/app/contextMenus.test.ts:56`, and eight sites in
`apps/studio/src/app/CommandPalette.test.tsx` (lines 285, 360, 379, 393, 404, 417,
429, 455) — line 404's `body: '   '` (whitespace-only) is the exact case pinning the
`.trim()` semantics and must become `hasContent: false`, not `true`. Also
`apps/studio/src/app/readAndRecordCommands.test.ts:229,259`'s local `section` const.
`apps/studio/src/app/vocabulary.test.ts:662` already omits `body` — leave as-is,
`hasContent` can stay undefined/defaulted there since that test does not exercise
`edit.addTake`.

**Edge B fix — the brief's own candidate design, confirmed against the code, with the
one correctness trap resolved.**

Move `ctxRef` above `contextMenuSeam` (it already exists, just below it today —
`AppShell.tsx:381`); give the seam's four closures a STABLE identity (created once,
reading `ctxRef.current` at call time, matching the keydown listener's own established
pattern); keep `selectedSectionId`/`selectedMaterialId` REACTIVE by computing them
from PRIMITIVE fields of `ctx` (which `useMemo`'s `Object.is`-per-element dependency
comparison treats as unchanged when the underlying id genuinely hasn't changed, even
though `ctx` itself is a fresh object reference every keystroke per §2.2's second
finding):

```tsx
// AppShell.tsx — reorder: ctxRef must exist before contextMenuSeam uses it.
const ctxRef = useRef(ctx)
useEffect(() => {
  ctxRef.current = ctx
}, [ctx])

// Created ONCE for the life of the app — same justification as the keydown listener's
// own ctxRef comment: these four are called well after the render that created them
// (from a later click), so they must read the CURRENT context through the ref, not
// close over the birth-render's ctx.
const stableSeamActions = useMemo(
  () => ({
    build: (kind: ContextMenuKind) => buildContextMenu(kind, ctxRef.current),
    buildToolbarOverflow: () => buildToolbarOverflowMenu(ctxRef.current),
    buildAtMenu: () => buildAtMenu(ctxRef.current),
    buildSlashMenu: () => buildSlashMenu(ctxRef.current),
  }),
  [],
)

// Reactive per render, but keyed on PRIMITIVE ids — not on `ctx` itself — so this
// object is only reallocated when the SELECTED section/material actually changes,
// not on every keystroke `ctx`'s own identity churns for unrelated reasons (§2.2).
const selectedSectionId = ctx.editor?.selectedSection?.id ?? null
const selectedMaterialId = ctx.editor?.selectedMaterial?.id ?? null
const contextMenuSeam = useMemo<ContextMenuSeam>(
  () => ({
    ...stableSeamActions,
    entryActIds: ENTRY_ACT_IDS,
    selectedSectionId,
    selectedMaterialId,
  }),
  [stableSeamActions, selectedSectionId, selectedMaterialId],
)
```

**Why this resolves the correctness trap named in the brief (`AppShell.tsx:358-365`'s
own comment, the gate at `EditorPage.tsx:3415-3423`, and the 120 ms bail effect at
`EditorPage.tsx:3433-3437`):** `selectedSectionId`/`selectedMaterialId` exist so
`EditorPage` can hold a tree-row context menu back for exactly one commit while the
shell catches up with the section a right-click just picked
(`EditorPage.tsx:3415-3423`'s `builtContextMenu` compares
`contextMenuAt.forSectionId === contextMenu.selectedSectionId`). If these two fields
were folded into `stableSeamActions` (created once, never updated), they would go
STALE forever after the first render — breaking exactly the gate the comment
describes, and the 120 ms bail effect (`EditorPage.tsx:3433-3437`) would then always
fire (since `builtContextMenu` would never resolve once `selectedSectionId` stopped
tracking new picks), silently breaking every tree-row and material-row context menu.
Keeping them OUTSIDE `stableSeamActions`, as two freshly-read primitives on every
`AppShell` render, is what keeps them reactive; wrapping the whole `contextMenuSeam`
object in a `useMemo` keyed on those primitives (not on `ctx`) is what stops the
FUNCTIONS from being reallocated on renders where the picked section/material hasn't
changed — the two concerns (which VALUES must stay live vs. which CLOSURES must stay
stable) are cleanly separable because ids are primitives and `Object.is` compares
primitives by value.

**Verify EditorPage's own consumption still fires correctly** (per the brief's ask —
`rg` every use of the `contextMenu` prop): `EditorPage.tsx:3406`'s
`onEditorContextMenu` `useCallback` deps `[contextMenu, canAddComment,
preferences.rightClick, activeDocId]` — since `contextMenuSeam` (the `contextMenu`
prop) is now referentially STABLE across ordinary keystrokes (only changing when
`selectedSectionId`/`selectedMaterialId` actually change, or when `stableSeamActions`
would — never, since its deps are `[]`), `onEditorContextMenu` itself stops being
reallocated on every keystroke too — a second-order win, not just a wash.
`EditorPage.tsx:4014-4017`'s `toolbarOverflow={contextMenu?.buildToolbarOverflow}`
etc. pass THROUGH the now-stable function references unchanged — any child component
that memoizes on these props (none currently do per a direct read of
`FormattingToolbar`'s prop handling — not `React.memo`-wrapped) will, if ever wrapped
in `memo` later, correctly skip re-rendering on ordinary typing, which it could not do
before this fix regardless.

### 2.4 Sweep results — Unit 2(b), other long-lived closure holders

Every `useState`/`useRef`/`addEventListener` in `AppShell.tsx` and
`EditorPage.tsx` was read directly (not sampled) and classified:

| holder | file:line | verdict |
|---|---|---|
| `editorBridge` (`useState`) | `AppShell.tsx:114` | **chain edge — fixed by Edge A above.** The only object-valued state in `AppShell`; every other `useState` there is boolean/string/null (`paletteOpen`, `preferencesOpen`, `helpOpen`, `helpTopic`, `aboutOpen`, `helpEverOpened`) — clean. |
| `menus` / `shortcuts` (`useMemo(() => buildMenus(ctx), [ctx])` / `buildShortcutRows`) | `AppShell.tsx:350,355` | **churns every keystroke, NOT part of the confirmed retention chain — bounded, lower priority.** `buildMenus` (`commands.ts:2162-`) allocates one fresh `run: () => { if (commandEnabled(command, ctx)) command.run(ctx) }` closure PER REGISTRY COMMAND (100+) on every call, and since `ctx`'s identity churns every keystroke regardless of the Edge A/B fixes (§2.2's second finding, traced to `StudioProvider`'s own `activeDocument`), this WILL keep reallocating ~100+ closures per keystroke even after both fixes above land. It is flagged, not fixed, here because — unlike `contextMenuSeam`/`commandBridge` — nothing round-trips `menus`/`shortcuts` back through STATE: they are consumed once (passed as a prop to `MenuBar`/used by `CommandPalette`) and never fed back into anything that would pin a PREVIOUS generation alive, so each keystroke's ~100 closures become ordinary, immediately-collectible garbage rather than a retained chain — consistent with the investigation's own measured count (~10,000 retained plain objects over 800 keystrokes ≈ 12.5/keystroke, far below the ~100+/keystroke `buildMenus` alone would produce if THOSE were the ones being retained). Recommended as a fast-follow, not part of this phase: the fix shape would mirror Edge B exactly — split each row's STRUCTURE/labels (legitimately recomputed every render, since `disabled`/`label`/`checked` must reflect live state) from its `run` closure (stabilize via the same `ctxRef` read-at-call-time pattern). |
| `paletteOpenRef`, `windowOpenRef`, `menuOpenRef` (`useRef<boolean>`) | `AppShell.tsx:215,239,388` | clean — booleans, overwritten in place, never capture closures. |
| `ctxRef` (`useRef(ctx)`) | `AppShell.tsx:381` | clean — the existing, correct pattern this unit extends; overwritten every render via its own effect, never accumulates. |
| `keydown` listener (`window.addEventListener`) | `AppShell.tsx:429`, deps `[]` | clean — attached once, reads `ctxRef.current`, the model this unit copies. |
| `resizeCleanup` (`useRef`), pointermove/pointerup listeners | `EditorPage.tsx:1604-1611` | clean — added and removed within ONE drag gesture (`stop()` calls both `removeEventListener`s before clearing `resizeCleanup.current`), not tied to render/keystroke cadence. |
| `pulseAnimations` (`useRef(new Map())`), `animation.addEventListener('finish', ...)` | `EditorPage.tsx:1664-1707` | clean — one `Animation` per explicit locator-pulse gesture, self-removes on `'finish'`, and a cleanup effect (1701-1707) cancels/clears all on unmount. Not per-keystroke. |
| `scroller.addEventListener('scrollend', ...)` | `EditorPage.tsx:1685-1696` | clean — one-shot per pulse, removes itself in its own handler. |
| `focusin` listener (`document.addEventListener`) | `EditorPage.tsx:1916-1925`, deps `[]` | clean — attached once; its closure only calls `setPickedSectionId`, capturing no per-keystroke state. |
| `useProseCanvas.ts` — `wiringRef`, `chromeBox`, `echoRef`, `invalidRedoRef`, `registeredRef`, `selectedRef`, `historyHandle`, `historySignature`, `activeMarksSignature`, `atMenuSignature` (all `useRef`) | `useProseCanvas.ts:487-523,557,575` | **clean, already the model to copy.** Every one of `dispatchTransaction`'s callbacks (`publishHistory`, `publishBodySelection`, `publishActiveMarks`, `publishAtMenu`, `publishSectionElements`) is a `useCallback` with an EMPTY deps array that reads current values through `wiringRef.current`/`viewRef.current` — this file already fully follows the ref-not-closure discipline Unit 2 is extending to `AppShell`/`EditorPage`; it needed no changes and none are proposed. |
| `StudioProvider.tsx`'s `value` (`useMemo<StudioValue>`) | `StudioProvider.tsx:4511-4815` | **architectural churn source, out of scope for this unit.** Confirmed to include `activeDocument` directly, which is why `studio`/`ctx` cannot be made keystroke-stable without changing this — but nothing inside `StudioProvider` itself was found accumulating past generations (its own action functions — `editSection`, `addSection`, etc. — are `useCallback`s with stable deps, defined once; only the CONTAINING `value` object is rebuilt every keystroke, which is expected and correct for a context provider whose job is to hand out the live document). Not a retention chain by itself; recorded because it's the reason Edge B's fix must key on primitives rather than trying to make `ctx` itself stable. |

**No other `setState`-with-an-object-or-function-value call, and no other
`addEventListener` inside an effect with a non-empty/per-render-changing dependency
array, were found in `AppShell.tsx` or `EditorPage.tsx`.**

### 2.5 Test obligations

- `apps/studio/src/app/contextMenus.test.ts` — update the one `selectedSection`
  fixture (§2.3), and add a new test asserting `contextMenuSeam`'s four action
  functions are the SAME reference across two `ctx` values that differ only in an
  unrelated field (e.g. `studio.dirty` toggling) — the direct regression pin for this
  unit's Edge B fix.
- `apps/studio/src/app/CommandPalette.test.tsx` — update the eight fixtures (§2.3);
  the existing `'drops Edit ▸ Add take when the selected section has no words yet'`
  test (line 400) becomes the direct regression pin for the `hasContent` semantics —
  no new test needed there, only the fixture's field renamed.
- New: a `commandBridge`-identity test in `EditorPage`'s own test surface (check for
  an existing `EditorPage.test.tsx` or add to `SmoothPage.integration.test.tsx`) —
  render, type a character that does NOT change `hasContent`'s value (i.e. type into
  an already-non-empty section), and assert the `onCommandBridge` callback's most
  recent argument's REFERENCE is unchanged from the previous call — the direct
  regression pin for Edge A.
- The `120ms bail effect` and the tree-row/material-row context-menu gate
  (`EditorPage.tsx:3415-3437`) have no dedicated existing test found by `rg` for
  "forSectionId"/"forMaterialId" — this phase should add one if none exists:
  right-click a tree row, assert the menu shows the RIGHT section's name even when
  `selectedSectionId` takes one extra render to catch up (the exact race the comment
  describes) — this is the test that would have caught the correctness trap in §2.3
  had it been missing before this fix, and protects it going forward.

### 2.6 Risks and rollback

- **Risk (Edge A):** a future command that genuinely needs the LIVE body content
  (not just "has content") would need a different field added back — this is a
  narrowing of the bridge's surface area to what is actually used today, not a
  permanent ceiling; adding a live field back later is a normal, small change, not a
  revert of this fix.
- **Risk (Edge B):** the correctness trap in §2.3 (stale `selectedSectionId`) is the
  main risk; the new test in §2.5 (tree-row menu shows the right name across the
  one-commit gate) is the direct guard. If that test cannot be made to pass cleanly,
  do not ship Edge B's split — fall back to `contextMenuSeam` staying `[ctx]`-keyed
  (Edge A's fix alone still delivers real, measurable benefit, just smaller).
- **Rollback:** Edge A and Edge B are independently revertible; reverting one does not
  require reverting the other (Edge B's `ctxRef` read-through pattern works correctly
  regardless of whether `commandBridge` is stable, and vice versa).

### 2.7 Acceptance gate

Re-run the investigation's constant-content probe (type `x` then Backspace repeatedly,
holding section length constant, 2,000 keystrokes, forced GC, production build): the
slope must drop from the report's measured ~6.5 KB/key to ~0. Plus the standing repo
gate in full (same list as §1.5).

---

## 3. Unit 3 — the per-keystroke pass count (Root 3: 3 whole-document passes/keystroke)

### 3.1 Verdict: BUILD, not defer

The identity-fast-path candidate design IS buildable and safe, once the reference
snapshot used for comparison is `snapshotProse`'s own full shape (title + per-section
id/title/body/role/marks) rather than the STRIPPED `CanvasDoc` shape `proseToSections`
hands to the provider — using the stripped shape, as a literal reading of "matches...
by reference (id, title, body, role, marks)" might suggest, would **silently
reintroduce a real, already-fixed, regression-tested bug**: `proseToSections` does not
carry `role` through at all (confirmed by reading `sync.ts:315-327`), so a fast path
keyed on its output could never see a role-only change and would skip the patch that
draws the new marker — exactly the bug `sync.test.ts:210`'s own comment describes
being caught in a "fresh-browser walkthrough of ADR 0026." This is the correctness
trap the brief asked this pass to resolve, not soften; it is resolved in §3.3 below by
sourcing the fast path's reference from `snapshotProse`'s own snapshot, which does
carry role.

### 3.2 The object flow, mapped file:line

1. `useProseCanvas.ts:656-696` — `dispatchTransaction`, on `tr.docChanged` and not an
   echo (`tr.getMeta(SYNC_META) !== true`): calls `proseToSections(next.doc)` (671) —
   which internally calls `snapshotProse(next.doc)` once (`sync.ts:317`) — and THEN,
   separately, `canvasSignature(snapshotProse(next.doc))` (675) — **a second,
   independent `snapshotProse` call over the identical `next.doc`, redundant with the
   one `proseToSections` already ran.** Both are full walks of every section in the
   ProseMirror document, not only the one just edited.
2. `useProseCanvas.ts:754-766` — the patch effect, on ANY change to `wiring.doc`
   (which happens after every keystroke, since the round trip through
   `StudioProvider` produces a new `activeDocument` per §2.2's Edge A finding): `if
   (canvasSignature(source) === echoRef.current) return` — a THIRD full-document
   pass, this time `JSON.stringify`-serializing the STUDIO's own `Section[]` (a
   different shape than the ProseMirror snapshot, same asymptotic cost).
3. `ProseCanvas.tsx:358-390` — `onChange`, called from `wiringRef.current.onChange(out,
   meta)` inside step 1: iterates `next.sections` (ALL sections, not only the touched
   one) and for each, calls `sameTextMarks(marksOf(old), section.marks,
   section.body)` (line ~373) UNCONDITIONALLY — not gated on `old.body !==
   section.body` first — meaning `normaliseTextMarks` runs (at least) twice per
   section, every keystroke, regardless of whether that section changed. **This is a
   fourth redundant pass, smaller than the three above (comparisons, not JSON
   serialization) and already substantially cheapened by Unit 1's `graphemeBoundaries`
   cache (since `normaliseTextMarks` is the caller) — flagged in §3.6 as a follow-up,
   out of THIS unit's scope** (the brief's Unit 3 is specifically about the
   `canvasSignature`-shaped passes in `useProseCanvas.ts`).
4. Only sections whose `id` matches get patched: `StudioProvider.tsx`'s `editSection`
   → `packages/core/src/document.ts:1298-1318` `updateSection` — confirmed by ADR
   0131 and re-confirmed this pass: `doc.sections.map((s) => { if (s.id !==
   sectionId) return s; ... })` returns every UNTOUCHED section by the exact same
   object reference. **The edited section's `body` string, however, keeps VALUE
   (not object) equality through the round trip** — `next.body = patch.body` is a
   direct assignment (`document.ts:1305`), and `patch.body` is literally
   `out.sections[i].body` from step 1's `proseToSections` — JS string `===` is
   content comparison for primitives, so `nextSection.body === out.sections[i].body`
   is `true` whenever the content is unchanged, regardless of which layer built the
   string. **The edited section's `marks` array does NOT keep reference equality**:
   `updateSection:1307-1312` calls `normaliseTextMarks(patch.marks, body)` again —
   even though `patch.marks` (== `out.sections[i].marks`) was ALREADY normalised once
   inside `snapshotProse` (`sync.ts:303`) — producing a structurally-equal but
   REFERENCE-DIFFERENT array every time. **This is the reason a naive
   reference-equality fast path on `marks` would never fire for any section carrying
   real formatting** — resolved in §3.3 by comparing marks with the existing
   `sameTextMarks` (value equality), not `===`.

### 3.3 The exact fix

**(i) De-duplicate `dispatchTransaction`'s own redundant double-snapshot — safe,
zero-risk, do regardless of (ii):**

```ts
// useProseCanvas.ts:656-696, inside dispatchTransaction — before:
if (tr.getMeta(SYNC_META) !== true) {
  const meta = canvasChangeMeta(tr)
  if (!meta.historyNavigation) invalidRedoRef.current = 0
  const out = proseToSections(next.doc)              // calls snapshotProse once, internally
  echoRef.current = canvasSignature(snapshotProse(next.doc))  // a SECOND, redundant snapshotProse call
  wiringRef.current.onChange(out, meta)
}

// after — compute the ONE snapshot once, reuse it both ways, and stash it for (ii):
if (tr.getMeta(SYNC_META) !== true) {
  const meta = canvasChangeMeta(tr)
  if (!meta.historyNavigation) invalidRedoRef.current = 0
  const snapshot = snapshotProse(next.doc)
  const out: CanvasDoc = {
    title: snapshot.title,
    sections: snapshot.sections.map((section) => ({
      id: section.id || crypto.randomUUID(),
      title: section.title,
      body: section.body,
      marks: section.marks,
    })),
  }
  echoRef.current = canvasSignature(snapshot)
  lastSnapshotRef.current = snapshot
  wiringRef.current.onChange(out, meta)
}
```

This inlines `proseToSections`'s own post-processing (its full body, `sync.ts:315-327`,
is exactly this map — `mint = opts.mintId ?? (() => crypto.randomUUID())`; no `opts`
is ever passed at this call site today, confirmed by `rg -n "proseToSections("` — so
the default mint function is the only behavior to preserve) over the ALREADY-COMPUTED
`snapshot`, instead of calling `snapshotProse` a second time. Cuts dispatchTransaction
from 2 full-document walks to 1, independent of whether (ii) below ships.

**(ii) The patch effect's identity fast path — the new `lastSnapshotRef`:**

```ts
// useProseCanvas.ts — a new ref, beside echoRef (line 503):
const lastSnapshotRef = useRef<CanvasSnapshot | null>(null)
```

```ts
// sync.ts — a new, directly-testable pure function beside canvasSignature:

/**
 * A cheap, EXACT (not approximate) equivalent of `canvasSignature(a) ===
 * canvasSignature(b)`, without building or serializing the whole document. Field by
 * field, in the SAME set canvasSignature fingerprints — title, and per section id/
 * title/body/role/marks — so this can never disagree with the signature it stands in
 * for. Primitives compare by `===` (exact for strings — JS string equality is
 * content, not reference, so this is not an approximation); marks compare by
 * `sameTextMarks` (both sides normalised first) because `updateSection`
 * (`document.ts:1307-1312`) re-normalises the canvas's own already-normalised marks
 * on every round trip, so the marks ARRAY is never reference-equal even on a true
 * echo — only its VALUE is.
 *
 * A section-count or title mismatch, or any per-section mismatch, returns false
 * immediately (fall through to the real signature check) — this function only ever
 * says "definitely unchanged" when it is SURE; anything it is not sure about it
 * leaves to the existing, already-correct canvasSignature comparison, so it can never
 * cause a needed patch to be skipped.
 */
export function canvasSnapshotsMatch(
  a: CanvasSnapshot,
  b: { title: string; sections: readonly { id: string; title: string; body: string; role?: string; marks?: readonly TextMark[] }[] },
): boolean {
  if (a.title !== b.title) return false
  if (a.sections.length !== b.sections.length) return false
  for (let i = 0; i < a.sections.length; i += 1) {
    const left = a.sections[i]
    const right = b.sections[i]
    if (!left || !right) return false
    if (left.id !== right.id || left.title !== right.title || left.body !== right.body) return false
    if ((left.role ?? '') !== (right.role ?? '')) return false
    if (!sameTextMarks(left.marks, right.marks ?? [], left.body)) return false
  }
  return true
}
```

```ts
// useProseCanvas.ts:754-766 — the patch effect, before:
useEffect(() => {
  const view = viewRef.current
  if (!view || !source) return
  if (canvasSignature(source) === echoRef.current) return
  const plan = planCanvasPatch(snapshotProse(view.state.doc), source, { marker })
  const tr = buildCanvasPatch(view.state, plan, { marker })
  if (tr) view.dispatch(tr)
  echoRef.current = canvasSignature(snapshotProse(view.state.doc))
  publishSectionElements()
}, [source, marker, publishSectionElements])

// after:
useEffect(() => {
  const view = viewRef.current
  if (!view || !source) return
  const last = lastSnapshotRef.current
  if (last && canvasSnapshotsMatch(last, source)) return
  if (canvasSignature(source) === echoRef.current) return
  const plan = planCanvasPatch(snapshotProse(view.state.doc), source, { marker })
  const tr = buildCanvasPatch(view.state, plan, { marker })
  if (tr) view.dispatch(tr)
  const snapshot = snapshotProse(view.state.doc)
  echoRef.current = canvasSignature(snapshot)
  lastSnapshotRef.current = snapshot
  publishSectionElements()
}, [source, marker, publishSectionElements])
```

The fast path (`canvasSnapshotsMatch`) sits STRICTLY in front of the existing,
unmodified signature check — it can only SKIP the `canvasSignature(source)` call in
the common case where it is confident nothing changed; on any mismatch, or the first
call before `lastSnapshotRef.current` is ever set, control falls straight through to
the exact code that runs today. **This can never skip a patch that was actually
needed** — a false "match" would require `canvasSnapshotsMatch` itself to be wrong
about a field `canvasSignature` also checks, and it checks the identical field set.

**Reset `lastSnapshotRef` at mount, alongside `echoRef`** (`useProseCanvas.ts:700`,
inside the mount effect): `echoRef.current = canvasSignature(source)` stays; add
`lastSnapshotRef.current = null` right beside it (not a snapshot of `source`, since
`source` is the `CanvasSource` shape, not a `CanvasSnapshot` — leaving it `null` after
a document switch is safe by the fallthrough argument above: the very next patch-effect
run simply falls through to the real signature check, exactly as it does today, for
that one document-open event only).

### 3.4 Paths that MUST still take the slow path — enumerated from the code, and why the design keeps them slow

All four are safe by the SAME general argument: none of them go through
`dispatchTransaction`'s echo-setting branch (§3.3(i)), so `lastSnapshotRef.current`
is either `null` (just after a mount) or stale from the LAST canvas-originated
keystroke — in either case it will not `canvasSnapshotsMatch` the new `source`, so
`canvasSnapshotsMatch` returns `false` and control falls through to the existing,
unmodified `canvasSignature` check, which is exactly what runs for these cases today.

- **Replace / Replace-all from the find bar** — calls `editSection`/`updateSection`
  directly (`StudioProvider`'s find-and-replace action), supplying only `patch.body`
  (marks remapped conservatively via `remapTextMarks`, per `updateSection`'s own doc
  comment at `document.ts:1277-1284`: "anything else... supplies only `body`"). The
  resulting `source.sections[i].body` differs from whatever `lastSnapshotRef` last
  held (that's the whole point of a replace) — mismatch, falls through.
- **Take swap** — swaps which alternate occupies a section, changing `body`/`marks`
  (and potentially other section fields) wholesale for that section, outside the
  canvas. Mismatch, falls through.
- **Version restore** — replaces the document's `sections` array wholesale (likely a
  different section count/order too). `canvasSnapshotsMatch`'s own
  `a.sections.length !== b.sections.length` check (or an id-order mismatch even at
  equal length) fails fast. Falls through.
- **Undo of a structural move** (add/remove/reorder a section via the studio's own
  undo stack, not ProseMirror's) — same as version restore: section membership/order
  changes outside the canvas's own echo-setting branch. Falls through.
- **A section `role` change** (`setSectionRole`, a provider action, not a canvas
  edit) — THE case this pass's own reading caught as a trap: `role` is compared
  explicitly in `canvasSnapshotsMatch` (unlike a naive reference check on
  `proseToSections`'s stripped output, which carries no `role` field at all). A
  role-only change leaves `id`/`title`/`body`/`marks` all matching
  `lastSnapshotRef`, but `role` mismatches → falls through → the existing
  `canvasSignature` check (which DOES already handle role correctly, per
  `sync.test.ts:210-214`) runs and produces the correct patch. **This is the specific
  scenario that made this design non-trivial to get right; it is directly tested by
  the new test in §3.5.**

### 3.5 Test obligations

- **`sync.test.ts`** — add a `describe('canvasSnapshotsMatch', ...)` mirroring the
  EXISTING `canvasSignature` describe block's own four cases exactly (188-221), each
  asserting `canvasSnapshotsMatch(a, b) === (canvasSignature(a) === canvasSignature(b))`
  — i.e. prove EQUIVALENCE with the function it stands in for, not just hand-picked
  cases: (1) body changed → both say "not equal" / not-a-match; (2) an unrendered
  field (`threads`) changed → both say "equal"/match; (3) round-trip through
  `docToProse`/`proseToSections` → both agree; (4) **the exact `sync.test.ts:210`
  role-change regression** — `canvasSnapshotsMatch` must return `false` for the same
  before/after pair that test already pins, proving this unit does not reopen that
  bug; (5) role blank-vs-absent → both agree (match). Add a marks-specific case not
  in the original block: two mark lists that are DIFFERENT ARRAY OBJECTS but
  equal VALUE (simulating `updateSection`'s re-normalisation) must still match — the
  direct pin for why `sameTextMarks` and not `===` is used on the marks field.
- **`useProseCanvas` integration** (extend `canvas.dom.test.ts` or add a new
  `useProseCanvas.dom.test.ts` if the existing one doesn't already drive a real
  `EditorView` + dispatch cycle) — type a character, then assert
  `planCanvasPatch`/`buildCanvasPatch` were NOT invoked on the immediately-following
  patch-effect run for that same keystroke (spy on `planCanvasPatch`, or assert via a
  side-channel counter) — the direct regression pin for the fast path actually firing
  in the ordinary-typing case. Then, in the SAME test file, one case per §3.4 bullet
  (a role change via the provider action, a Replace via the find action) asserting
  the patch DOES still run — the direct regression pin for the fallthrough safety.
- No existing dedicated "echo guard skips the patch" integration test was found by
  `rg` (checked `patch.test.ts`, `canvas.dom.test.ts`,
  `SmoothPage.integration.test.tsx` — none). The guard's correctness today rests on
  `canvasSignature`'s own unit tests (`sync.test.ts:188-221`); this unit's new tests
  above are the FIRST tests to exercise the guard's skip-vs-patch behavior directly
  against a live `EditorView`, which is a genuine coverage improvement independent of
  this fix.

### 3.6 Risks and rollback

- **Risk:** the correctness trap in §3.1/§3.4 (role) is the main one; resolved by
  design (compare `snapshotProse`'s full shape, not `proseToSections`'s stripped
  one) and pinned by the new tests in §3.5. Do not ship without the role-change test
  passing.
- **Risk:** any FUTURE field added to what `canvasSignature` fingerprints (the
  comment at `sync.ts:329-341` shows this has happened once before, for role) must
  also be added to `canvasSnapshotsMatch` — otherwise the fast path would silently
  stop matching what the slow path actually checks, reopening the SAME bug class in a
  new field. Recommend a code comment on `canvasSignature` cross-referencing
  `canvasSnapshotsMatch` (and vice versa) so the two are kept in step by the person
  editing either one, not by convention alone. The new equivalence-property tests in
  §3.5 (assert the two functions always AGREE, not just hand-picked cases) are the
  mechanical guard for this — a new field added to one but not the other would fail
  the property test the next time a fixture happens to differ only in that field, but
  is NOT guaranteed to be caught for every possible future field without that
  fixture existing — record this as the honest limit of the design.
- **Rollback:** (i) (the snapshot de-duplication) and (ii) (the fast path) are
  independently revertible — (i) alone is a safe, isolated cleanup; (ii) depends on
  (i) having stashed `lastSnapshotRef` but could instead call `snapshotProse` a third
  time to populate it if (i) were reverted while keeping (ii) — not recommended, ship
  them together.

### 3.7 Acceptance gate

Re-run the investigation's WebKit footprint probe (12k-char section, 2,000 typed
characters): the 450–650 MB active-typing oscillation should shrink measurably (the
report attributes this range to "allocator high-water behavior" racing three
redundant passes; cutting to one full pass plus a cheap comparison should narrow the
oscillation band, though the report does not commit to a specific target number for
this root alone — record whatever the re-measurement shows rather than asserting a
number this pass did not itself measure). Plus the standing repo gate in full (same
list as §1.5), plus Unit 1 and Unit 2's own gates already green (§0's sequencing).

---

## Appendix: files this spec expects the implementer to touch

- `packages/core/src/textRange.ts` (Unit 1a, 1b, 1c)
- `packages/core/src/textMarks.ts` (Unit 1a, 1b)
- `packages/core/src/breathMarks.ts` (Unit 1b)
- `packages/core/src/runtime.ts` (Unit 1c)
- `packages/core/src/searchNormalization.ts` (Unit 1c)
- `apps/studio/src/pages/editor/materials/MaterialReader.tsx` (Unit 1b)
- `packages/core/src/textRange.test.ts`, `runtime.test.ts`, `searchNormalization.test.ts` (Unit 1, new/updated tests)
- `apps/studio/src/app/AppShell.tsx` (Unit 2, Edge B)
- `apps/studio/src/pages/editor/EditorPage.tsx` (Unit 2, Edge A)
- `apps/studio/src/app/commands.ts` (Unit 2, `edit.addTake`'s `enabled`)
- `apps/studio/src/app/contextMenus.test.ts`, `CommandPalette.test.tsx`,
  `readAndRecordCommands.test.ts` (Unit 2, fixture updates + new tests)
- `apps/studio/src/pages/editor/canvas/useProseCanvas.ts` (Unit 3)
- `apps/studio/src/pages/editor/canvas/sync.ts`, `sync.test.ts` (Unit 3, new
  `canvasSnapshotsMatch`)

Nothing in `document.ts`, `ProseCanvas.tsx`'s `onChange` loop, or
`StudioProvider.tsx`'s own `value` memo is touched by this spec — each was
deliberately left alone after being read (§2.2's `StudioProvider` finding, §3.2 point
3's `ProseCanvas.tsx` finding), matching ADR 0131's own precedent of naming what was
checked and left untouched rather than silently not mentioning it.

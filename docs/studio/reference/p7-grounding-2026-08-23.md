# Phase 7 — timeline, rundown & delivery marks: RE-GROUNDED against current HEAD (2026-08-23)

**What this is.** A fresh re-grounding of Phase 7 (`roadmap.md`'s P7, Atlas Theme 4),
replacing the stale file:line references in
[`p7-grounding-2026-08-22.md`](./p7-grounding-2026-08-22.md) (still correct on the ARCHITECTURE
calls — feature C is TextMark-shape, not a sixth anchored record — but written before ADRs
0076–0083 reshaped `preview.ts`, `TeleprompterLens.tsx`, `PreviewLens.tsx`, Packaging and
Deliverables). Every file:line below was read directly off the working tree at commit
`d0ddbd7` (one docs-only commit past the brief's stated `9aa1c0b`; nothing P7-relevant changed
between them — confirmed by `git log`). P7's foundation, the OTIO-shaped interval primitive and
`shotCoverage`, already shipped in ADR 0078 and is verified below, not re-derived.

**Research base.** Reused without re-buying: `research/broadcast-rundowns-status-and-delivery-marks.md`
(rundown columns, production-status vocabulary, pause/emphasis marking conventions — checked
2026-08-22), `research/editorial-time-models-and-markers.md` (OTIO/WebVTT/EDL instant-vs-interval
standard, checked 2026-08-23), `research/timing-runtime-and-position.md` (front-time is a
word-count-derived cumulative sum, checked 2026-08-20), and `reference/time-model-grounding-2026-08-23.md`
(the full time-model inventory behind ADR 0078). **New this pass, for §A9 specifically**: four
web searches run 2026-08-23 into whether script pause/breath marks feed timing calculations
(sources and dates below, in §A9). **New this pass, for the code**: `Section.marks` field,
`TextMark`'s zero-length-span-drop behaviour, the `Decoration.widget` point-marker precedent
(delivery marker + pronunciation guide), the `TEXT_MARK_KINDS`-driven command/menu generation,
and three real vocabulary-collision risks (`Pause`, `Emphasis`, `Cue` already carry a DIFFERENT
writer-facing meaning today) — none of this was checked at the code level in the 2026-08-22 pass.

---

## §A9 — does a pause/breath mark inject real clock silence? (the owner's reserved decision)

**FLAGGED, not decided here.** OPEN-QUESTIONS.md §A9 reserves this call for the owner. What
follows is evidence and a recommendation, not a build authorization.

### The question

Does a pause/breath mark (a) inject real silence into the runtime clock — an authored interval,
mechanically a mini Held Beat — or (b) stay display-only on the teleprompter, a reading cue that
never touches any clock?

### Evidence gathered this pass (web search, 2026-08-23)

1. **Teleprompter.com, "How to Time Your Script"** (fetched 2026-08-23): *"Account for Pauses
   and Breathes: Remember that speaking isn't just a constant stream of words – you'll have
   natural pauses for breath, emphasis, or transitions. A good rule is to allow an extra 10–15%
   time for pauses and non-speaking moments."* Pauses are handled as a **blanket percentage
   margin added on top of the word-count estimate** — never as a per-mark duration summed from
   the script's own annotations. <https://www.teleprompter.com/blog/how-to-time-your-script>
2. **Search-aggregated finding, same domain family** (2026-08-23): *"In practice, you'll add 30
   to 60 seconds of pauses, visual holds, and natural breath gaps that never appear in the word
   count... The most accurate way to time a script before recording is to read it aloud through
   a teleprompter, which captures your actual delivery pace — pauses, emphasis, natural rhythm —
   rather than just dividing word count by an average WPM estimate."* Two converging points:
   pauses are outside the word-count math, and the professional fix for accuracy is a **live
   read-through**, not counting the marks. <https://www.teleprompter.works/blog/script-timer/>,
   <https://www.teleprompter.com/blog/script-speed-tips-for-teleprompter-delivery>
3. **Wikipedia, "Woodshedding"** (fetched 2026-08-23): defines woodshedding a broadcast script as
   *"the act of practicing... annotating a news script to denote which words should be spoken
   with emphasis"* — a personal rehearsal/annotation practice, with no mention of feeding a
   rundown's timing math. <https://en.wikipedia.org/wiki/Woodshedding>
4. **DINFOS "Back Timing" and the ENPS backtiming guide** — both blocked (403 / unreadable PDF
   encoding) on direct fetch, same as the 2026-08-22 pass's experience with this domain family;
   held at the confidence the corpus already recorded, not re-verified higher.
5. **Reused from the existing corpus** (`timing-runtime-and-position.md`, CONFIRMED 2026-08-20):
   broadcast rundown Front Time/Back Time is a **cumulative sum of word-count-derived
   durations** (`Timing 101 — Rundown Creator`, ENPS's own guide) — no source anywhere describes
   a rundown timing engine that reads a talent's personal pause marks as data.

### Verdict and recommendation

**Display-only. No clock injection. Confidence: MEDIUM-HIGH**, not certain — no single source
directly states "a pause mark never changes the rundown clock," because no source frames the
question that way at all; the marks are described purely as the READER's own annotation. But
four independent angles converge on the same shape: (a) real timing tools price pauses as a
flat percentage margin, not a per-mark duration; (b) the professional way to get an accurate
number is a live read-through, which is the opposite of trusting the marks as data; (c)
woodshedding is described everywhere as a personal, disposable annotation with no identity or
lifecycle (echoing the 2026-08-22 pass's own C2 finding); (d) the studio's own front-time math
is already word-count-only and has no consumer that reads anything BUT `frontTimes`/
`runtimeMinutesForText`. This matches the conservative default the brief named, and this pass's
new evidence supports it rather than overturning it.

**What this decides for the build, concretely.** If confirmed: pause/breath needs NO change to
`preview.ts`'s clock derivation, `previewChapters`, `derivedChapters`, or the two speaking-clock
functions (ADR 0015) — the whole build stays isolated to the canvas/marks layer (see §Build
order below). If the owner instead wants pause to inject real silence, it becomes a THIRD
authored-duration precedent beside Held Beats (§8 of the time-model inventory) and
`ScreenNote.holdSeconds` (ADR 0078) — but unlike both of those, it would need a specific
IN-TEXT position (not section-level like Held Beats, not anchor-based like ScreenNote), which is
a materially bigger build: `previewChapters`/`derivedChapters` would need to sum pause durations
into a section's runtime the same way held beats already do (`document.ts:232-238` /
`preview.ts:62-76`), and every consumer of a section's spoken length (captions, chapters,
front-time, the two clocks) would need to agree on the new number. **This is why §A9 gates the
whole feature's cost class, not just its rendering** — raise it before any Feature C code is
written.

---

## Feature A — pre-shoot rundown view (LIVE-013)

**Unchanged from the 2026-08-22 spec's scope cut and Status fork** (a pre-production planning
table, never a live desk; Status has no clean pre-production analogue and stays a named,
undecided fork). Re-verified against current code:

| Column | Shipped control it reuses | Verified at |
|---|---|---|
| Section | `doc.sections` in document order | same spine `TimelineLanes.tsx` already walks for every other lane |
| Front-time | `sectionFrontTimeSeconds(doc, section, wpm, format)` | `packages/core/src/document.ts:2335` |
| Front-time display | `formatFrontTime(totalSeconds)` (the `~` honesty label) | `packages/core/src/packaging.ts:523` |
| Linked assets | `MaterialPassageLink` filtered to the section's range | `packages/core/src/document.ts:270` (ADR 0020); the same array `Shelf.tsx`'s `sourceLinks` prop already threads to Findings (`Shelf.tsx:64-65`) |
| Coverage readout (NEW option, not in the 2026-08-22 spec) | `shotCoverage(doc, chapters, wpm)` — already returns each shot's `TimeSpanSeconds` coverage, ordered by front time | `apps/studio/src/pages/editor/preview.ts:212-227` (ADR 0078) |

**Where it lives — CONFIRMED, not just recommended.** Read `Shelf.tsx` directly: the Shelf's tab
budget really is TWO (`findings` / `rhythm`, `Shelf.tsx:28-33`), and `TimelineLanes` is already
mounted **inside** the `rhythm` tab, stacked under `RhythmTab`'s sentence strip in one
`.ed-shelf-rows` wrapper (`Shelf.tsx:181-197`). `Shelf.tsx` already receives `format?.timelineLanes`
and passes it straight through (`Shelf.tsx:186`) — **no Shelf.tsx code change is needed at all**,
only a new `TimelineLane` value and a new render branch in `TimelineLanes.tsx`. This corrects the
2026-08-22 spec's file footprint, which listed `Shelf.tsx` as needing "prop threading" — that
threading already exists.

**The exact seam, verified:**
- `TimelineLane` union: `packages/core/src/types.ts:32-45` (`'sections' | 'threads' | 'promises'
  | 'curves' | 'reels' | 'held-beats' | 'takes'` today — 7 values. Adding `'rundown'` is one more
  union member).
- Per-Format declaration: `packages/packs/src/formats.ts` — **only `format.long-video`**
  (line 84) declares `timelineLanes: ['threads', 'promises', 'held-beats', 'curves', 'takes']`.
  `format.short-video` (line 136) omits `held-beats`/`curves`. This is the live example of the
  feature-availability-is-data rule already in force — the rundown lane should join
  `format.long-video`'s list only, mirroring exactly how `held-beats`/`curves` are scoped there
  and absent from every other Format.
- Render branch: `apps/studio/src/pages/editor/TimelineLanes.tsx` — `LANE_LABELS` (line 17-25)
  and the `if (lane === '...')` chain (starting line 164) that `TimelineLanes()` walks
  (line 143-160). A new `if (lane === 'rundown')` branch reads `document.sections` the same way
  the `'sections'` branch already does (line 164-184), adding a front-time/asset-count/coverage
  readout to each `SectionCard`'s `meta` prop (the same `meta` slot `'threads'` already uses for
  its thread-name chips, line 203).

**Form fork, re-verified.** Every existing lane (`Lane` component, `TimelineLanes.tsx:129-136`)
is a horizontal card TRACK — `SectionCard`, width-encodes-duration
(`TimelineLanes.tsx:44-58`). There is no table-shaped lane anywhere in the Shelf today. The 2026-08-22
spec's two options stand: (a) a card lane, matching the other six lanes' look and costing nothing
new visually, or (b) a table sub-view matching the shot list's own AV-script table
(`documentDeliverables.ts:79-104`, the trade-named `Visual`/`Footage type`/`Source`/`Notes`/
`Delivery` columns) but shipped in the Deliverables container, not the Shelf, today. **Recommendation
for the build to weigh**: (a), because a table crammed into the Shelf's narrow horizontal strip
would be the FIRST hand-rolled non-card lane in the whole Timeline instrument, working against
ADR 0046's "one pattern, one implementation" — the rundown's front-time/assets/coverage read
comfortably as a card's `meta` line the same way every other lane's supporting facts already do.

---

## Feature B — exposure-plan readiness grid (ANIM-003)

**Unchanged scope from 2026-08-22**: a `TimelineLane` value, per-Format, cells of
`ready`/`reusable-hold`/`not-yet-made`. Re-verified and STRENGTHENED by ADR 0078, which shipped
exactly the reader this feature needs:

- **`shotCoverage(doc, chapters, wpm): ShotCoverage[]`** — `apps/studio/src/pages/editor/preview.ts:212-227`.
  Returns `{ id, coverage: TimeSpanSeconds, row: ShotRow }` for every shot row with a section
  clock, sorted by front time. `TimeSpanSeconds` is `{ start, duration }`, half-open, derived end
  (`packages/core/src/runtime.ts:140-159`) — the OTIO-shaped interval primitive named in the P7
  foundation. **This is already the exact data Feature B's "existing representation" cell state
  needs — it did not exist on 2026-08-22 and now does.**
- **The pack seam for a status vocabulary, confirmed identical in shape to `footageType`/
  `delivery`**: `DeliverablesProfile` (`packages/packs/src/deliverableSpecs.ts:187-227`) already
  carries `footageTypes: readonly FootageTypeOption[]` and `deliveryMarks: readonly
  DeliveryMarkOption[]` as sibling readonly arrays, each just `{ id, label }[]` pairs (verified at
  `deliverableSpecs.ts:364-386`). A new `exposureStatuses: readonly ExposureStatusOption[]` field
  on the same interface, declared only for `deliverables.long-video` (`deliverableSpecs.ts:306`),
  is the exact same shape, zero new mechanism.
- **`ShotRow`** (`packages/core/src/documentDeliverables.ts:79-104`) already carries
  `anchor: RangeAnchor` — so "does a passage have existing representation" is already answerable
  by "is there a `ShotRow` (or `ScreenNote`) anchored here," the same presence check
  `Shelf.tsx`'s Findings panel already runs for detached anchors.

**The reusable-hold fork stands, unchanged** — confirmed again this pass that no production-status
vocabulary surveyed (CAVE Academy, Autodesk Flow, Netflix Flow) has a status meaning "an asset
that exists elsewhere and could be reused here" as opposed to paused work. Fork (a) — derive it
from `doc.materials` not yet linked via `MaterialPassageLink` — costs nothing new; fork (b) — a
writer-set cell state — needs a new small record. Recommendation unchanged: (a) for
existing-representation/not-yet-made, (b) only if "reusable-hold" specifically is wanted, since
(a) cannot express it.

**Where it lives:** identical seam to Feature A — a second new `TimelineLane` value, same
`Format.timelineLanes` declaration (long-video only), a second render branch in
`TimelineLanes.tsx`. **Genuinely new visual work**: this is the ONE place in Phase 7 that needs a
render shape the Shelf has never shown — a lane-per-voice/asset GRID rather than a card track,
because the Atlas's own wording ("rows for parts/voices/sounds/captions/assets, cells for
readiness") is a 2-D grid, not a 1-D card list like every other lane. Flagged plainly: **this is
the one sub-feature of Phase 7 that has no existing Shelf pattern to transcribe exactly**, closest
is the shot list's table (a different container). Build brief should treat the grid's own visual
form as a small, separate research/precedent check before coding it (per the precedents guard,
below) rather than improvising a grid layout.

---

## Feature C — delivery/breath/emphasis/cue marks over the script (PERF-028 + STAGE-001)

**The 2026-08-22 architecture call is CONFIRMED, deeper this pass**: span/point extension of
`TextMark`, not a sixth anchored record. Re-verified directly against `packages/core/src/textMarks.ts`
(the whole file read this pass) and its two live render sites.

### C1. Emphasis — cheaper than the 2026-08-22 spec assumed

`TextMarkKind` today (`textMarks.ts:20`): `'bold' | 'italic' | 'underline' | 'strikethrough' |
'highlight' | 'color'` — six kinds, declared once in `TEXT_MARK_KINDS` (`textMarks.ts:23-33`).
Adding a seventh, `'emphasis'`, is a **pure data addition**, and three consumers pick it up for
free, verified by reading each:

1. **The formatting toolbar** — `FormatMarkControls.tsx` builds its whole row by mapping over
   `TEXT_MARK_KINDS` (`FormatMarkControls.tsx:175`); a new kind needs only a face/glyph
   (`MARK_FACE`/`MARK_GLYPH`, lines 70-80) and a label/shortcut in `shared/commandFacts.ts`
   (`FORMAT_MARK_LABELS`/`FORMAT_MARK_SHORTCUTS`, lines 125/144).
2. **The Edit menu and its shortcut** — `commands.ts:406`, `FORMAT_COMMANDS = TEXT_MARK_KINDS.map(...)`,
   generates one `edit.mark.${kind}` command per kind automatically (`menu: ['Edit'], group:
   'formatting'`). Nothing to write by hand here either.
3. **Rendering, everywhere the writer's words are shown** — `textRuns()`/`markClassName()`
   (`textMarks.ts:391-416`) are used generically by **all four** read surfaces: the canvas
   (`ProseCanvas`), `TeleprompterLens.tsx`'s `Runs` component (`TeleprompterLens.tsx:110-126`,
   confirmed: `run.marks.map(markClassName).join(' ')`, no per-kind branch), `PreviewLens.tsx`
   line 105 (identical pattern), and `MarkedText` (used by `ReelsLens.tsx:190` and
   `HandoffView.tsx:115`). **A new `TextMarkKind` needs ZERO code changes in any of these four
   files** — only a new `.w-mark-emphasis` CSS rule in `marks.css`. This corrects the 2026-08-22
   spec's file footprint, which listed `TeleprompterLens.tsx` as a file the build must edit for
   rendering — it is not, for a range-shaped mark.

**The one thing that DOES need real design work: the CSS voice**, and the collision risk is
confirmed, not just theorized. Reading `marks.css` in full: three underline treatments are
already claimed by the anchored-mark ladder (solid `--w-chart-2` = source passage, dotted
`--w-chart-6` = screen note, dashed `--w-chart-3`/`--w-chart-4` = shot passage / do-not-translate,
lines 63-230), and the writer's OWN underline (rung 6, `.w-mark-underline`, lines 315-323) is
explicitly `2px solid currentcolor` — deliberately un-tinted, deliberately not shared with any
anchored rung's colour. **`text-decoration-line: underline` in ANY style is fully spent** in this
codebase; even `wavy` is explicitly refused elsewhere ("the browser's own error language").
**`text-decoration-line: overline` is the one treatment genuinely unclaimed** by any existing
rung — checked by reading the whole file: no rule anywhere sets `overline`. Recommendation for
the build to weigh (a real design fork, not decided here): a plain overline in one of the
unclaimed-for-underlines chart tokens, following "treatment first, colour second" — the position
(over vs. under the baseline) tells emphasis apart from every underline rung without relying on
colour at all, which is the ladder's own stated rule (`marks.css:21-23`).

### C2. Pause/breath — the point-shape problem is REAL, verified in code, not just theorized

The 2026-08-22 spec flagged "does not fit `TextMark`'s `{start,end}` shape as-is" as a concern.
This pass verified it is **structurally true, not just awkward**: `normaliseTextMarks`
(`textMarks.ts:163-205`) drops every mark where `end <= start`
(`textMarks.ts:181`, `if (end <= start) continue`) — a zero-width mark is silently discarded by
the SAME function every other mark's toggle/render/remap path depends on. A pause literally
cannot exist as an ordinary `TextMark` today without changing that shared, heavily-relied-on
function.

**Two real paths, both grounded in shipped code, presented as a fork for the build brief:**

- **(1) Special-case `TextMark` itself.** Teach `normaliseTextMarks`/`textRuns` that a declared
  set of "point kinds" may have `start === end`, and render a widget at the cut. Reuses the ONE
  field (`Section.marks`), the ONE remap function (`remapTextMarks`, with a point-aware branch),
  and the ONE `.ktb` read site (`ktb.ts:705`, `readTextMarks(value.marks, section.body)` —
  confirmed this is where `Section.marks` is validated on load). Touches shared, well-tested
  machinery every formatting mark depends on.
- **(2) A sibling lightweight array**, e.g. `Section.deliveryPoints?: { position: number; kind:
  'pause' | 'pause-long' }[]` — its own small remap function (a simplified, single-position
  version of `remapTextMarks`'s head/tail-delta algorithm, `textMarks.ts:338-376`), its own
  `.ktb` field beside `marks` at `ktb.ts:705`, no change to any of bold/italic/underline's shared
  code. **A real, already-shipped rendering precedent exists for this shape**: the delivery
  marker (camera/angle) and the pronunciation guide are BOTH point widgets standing at a text
  offset, drawn via `Decoration.widget` — verified at `apps/studio/src/pages/editor/canvas/chrome.ts:433-491`.
  The delivery marker stands at `range.from` with `side: -1` (chrome.ts:444-454); the
  pronunciation guide stands at `range.to` with `side: 1` (chrome.ts:464-491). Both are
  `stopEvent`/`ignoreSelection` chrome, not part of the writer's selectable text. A pause widget
  would draw the same way, at a remapped OFFSET rather than a `RangeAnchor`'s quote-matched
  range (the anchored-record family this feature is explicitly NOT joining, per C2's own
  weight argument) — needing a plain-offset-to-position resolver rather than `matchRanges`'s
  quote-and-context re-anchoring.

**Recommendation for the build to weigh**: (2). It keeps the change out of `textMarks.ts`'s
shared, load-bearing normalisation/render path (which bold/italic/underline/strikethrough/
highlight/color and their tests all depend on) and has TWO real shipped precedents to transcribe
the render mechanism from, at the cost of one small new remap function and one new `.ktb` field.
This is a genuine architecture fork, not a decided call — flagged for the build.

### C3. Cue — confirmed zero new code, AND a naming collision to avoid

Unchanged finding: STAGE-001's "cue" (a directorial note like "cue graphic") is exactly what
`RangeComment` (`document.ts:256-263`: `id`, `anchor`, `body`, `state`, `createdAt`,
`updatedAt`) already is, reached via the existing `edit.addComment` command
(`contextMenus.ts:124`, already in the "Selection" right-click menu). **No new mark kind, no new
code** — a documented convention (e.g., Help copy suggesting a "Cue:" prefix) is the entire
build.

**New this pass — a naming risk worth flagging, not blocking.** `apps/studio/src/pages/editor/PreviewLens.tsx:343`
and `TeleprompterLens.tsx:787-806` already use `cue`/`tp-cue`/`pv-cue`/`tp-cue-open` as their
CLASS-NAME convention for "the currently active line/section" indicator in the two player-style
lenses. This is not writer-VISIBLE text today (the rendered content is `[{block.header}]`, not
the word "Cue"), so it is not a live `vocabulary.test.ts` collision — but if a "Cue:" comment
convention becomes documented Help copy, it introduces a SECOND meaning of "cue" into the
studio's vocabulary (a directorial note vs. "the line currently playing"). Worth a sentence of
care in the Help copy so the two meanings do not sit on the same page.

### C4. Delivery/breath naming — a REAL vocabulary collision, found this pass, not in 2026-08-22

Checked directly against the live code (the 2026-08-22 pass did not check this): **"Pause" is
already a writer-facing word with a different meaning.** `PreviewLens.tsx` sets
`aria-label={playing ? 'Pause' : 'Play'}` (line ~417) on its play/pause transport control, and
`TeleprompterLens.tsx` carries the same Play/Pause control. If Feature C's mark is writer-labelled
"Pause," a writer would see "Pause" mean two different things in the SAME lens (stop the preview
player vs. a mark in the script). **Recommendation**: keep the internal id `pause` (an id, never
read by a writer — exactly the precedent ADR 0030 already set for `reel`, whose STORED id is
`reel` while the writer's word is "Short"), and give the writer-facing label something else —
"Breath mark" reads well against the research (`breath` is unclaimed as writer-facing text today,
confirmed by grep across `apps/studio/src` and `packages/core/src`) and matches the corpus's own
finding that pause and breath are the same mark read two ways.

**A second, smaller collision, also found this pass**: `helpContent.ts:1017`'s FORMATTING help
page already lists `'emphasis'` as a search KEYWORD pointing at the bold/italic/underline/
strikethrough/highlight/colour page. If Feature C ships a genuinely distinct "Emphasis" mark, a
writer searching Help for "emphasis" would land on the WRONG page (or an ambiguous one). The build
needs to either fold the new mark into that same Help page's own section, or give the new mark a
name that does not reuse "emphasis" as a keyword collision (e.g. keep the internal `TextMarkKind`
id as `emphasis` but consider whether the writer-facing label needs to say "delivery emphasis" or
similar to read as distinct in Help search — a small, real design decision for the build, not
resolved here).

### C5. Where marks show — confirmed, corrected from 2026-08-22

ADR 0035 §6's render/drop table still governs: canvas + teleprompter render marks, `.txt`/`.md`/
captions/CSV drop them. **Correction**: rendering for a RANGE-shaped mark (emphasis) needs no
per-surface code (§C1 above) — the 2026-08-22 spec's file footprint over-counted this. A
POINT-shaped mark (pause) genuinely does need new render code in each surface that shows text at
all: the canvas (`chrome.ts`, a new widget branch beside the delivery marker/pronunciation guide),
`TeleprompterLens.tsx` (its own `Runs`/line-building logic would need to know where to insert the
widget), and, if the owner wants it, `PreviewLens.tsx`/`MarkedText`. Whether pause needs to show
on the read-only surfaces (`MarkedText`, `PreviewLens.tsx`) or only the canvas + teleprompter (the
two surfaces a WRITER/READER actually delivers from) is an open scope question for the build
brief, not decided here — the pre-production/read-lens precedent (ADR 0035 §6) suggests canvas +
teleprompter is the honest minimum; Preview lens is a video mockup, not a delivery aid, so pause
may not belong there at all.

---

## Guard-table obligations (verified against the live guard files, not assumed)

**`apps/studio/src/app/vocabulary.test.ts`** — read in full this pass. Only three reserved words
exist today: `reel`, `thread`, `youtube` (lines 99, 112, 143). None of "rundown", "exposure",
"breath", "cue", "pause", "emphasis", "status" are in the table yet, so there is no BUILD-TIME
collision today — but three of them are live NAMING risks the build must actively avoid (§C4/§C3
above: "Pause" already means Play/Pause; "Emphasis" is already a Help search keyword for a
different page; "Cue" is already a class-name convention). The build should add a row for
whichever new noun becomes a genuinely reserved, reused writer-facing word (most likely
`rundown` and/or `exposure` if Feature A/B ship, each with a `means:` statement naming the
Timeline lane) — and, if the writer-facing label for the pause/emphasis marks reuses any of
`pause`/`emphasis`/`cue`, the row must carry the existing collision as an explicit exception the
way `thread`'s row already does (`vocabulary.test.ts:112-125`).

**`apps/studio/src/app/patterns.test.ts`** — read in full this pass. Any single-choice control
(e.g. a writer-set exposure-cell state, Feature B fork (b)) must be a real `<input
type="radio">` group, not a hand-rolled `role="radio"`; any tab strip must be the shared
`TabStrip`; any hand-drawn glyph must live in `shared/icons.tsx`. None of Feature A/B/C's
recommended shapes above (card lanes, `Decoration.widget` points, the existing `TEXT_MARK_KINDS`
toolbar) introduce a new interactive pattern — they all reuse ones already in the table — so no
NEW pattern row is anticipated unless the build picks Feature B fork (b) with a hand-rolled
selector.

**`apps/studio/src/app/precedents.test.ts`** — read in full this pass. The guard only requires a
`Precedent:` head-comment on files whose name matches `/(View|Lens|Window|Page|Panel|Dock|Reader|
Tab)\.tsx$/` (line 112). Checked directly: `TeleprompterLens.tsx` and `PreviewLens.tsx` are
**already in the CENSUS** (lines 65/69) with existing `Precedent:` citations — extending them
with Feature C's new marks does not by itself require a new row, but the build should extend
their existing head-comment citation to also name `broadcast-rundowns-status-and-delivery-marks.md`
if the new UI (the pause widget specifically) is a materially new form. `TimelineLanes.tsx` and
`FormatMarkControls.tsx` do **not** match the suffix pattern and carry no census/exception entry
today — Feature A/B's new lane branches and Feature C's new toolbar entry need no new
`precedents.test.ts` row **as long as no new file matching the suffix pattern is created**. If
Feature B's exposure grid becomes its own new component file (likely, given §Feature B's "no
existing pattern to transcribe" finding) and that file's name matches the suffix pattern, it DOES
need a `Precedent:` line citing a real production-tracking grid precedent — flagged as a build
obligation, not yet satisfiable from the existing corpus (the corpus's CAVE Academy/Autodesk/
Netflix sources describe the VOCABULARY, not a specific grid LAYOUT to transcribe).

**Standing-prose guard** — not read line-by-line this pass; any conditional hint text the build
adds (e.g., a blank-state hint on a new "Breath mark" insertion) should follow the same
"renders only while the condition is true" rule ADR 0078's own hold-seconds hint already
demonstrates (`time-model-grounding` §"Guard-table outcomes" precedent, ADR 0078 changelog).

---

## Build order + collision notes

**File-touch map, verified:**

| Feature | Core files | Studio files |
|---|---|---|
| A — rundown | `types.ts` (`TimelineLane` +1) | `packs/formats.ts` (long-video only), `TimelineLanes.tsx` (new branch + `LANE_LABELS`) |
| B — exposure grid | `types.ts` (`TimelineLane` +1) | `packs/formats.ts`, `deliverableSpecs.ts` (`exposureStatuses` field), `TimelineLanes.tsx` (new branch, possibly a new grid component file) |
| C — emphasis (range) | `textMarks.ts` (`TextMarkKind` +1, `TEXT_MARK_KINDS`, `swatchesFor` no-op) | `marks.css` (one new overline rung), `commandFacts.ts` (label/shortcut) — **no** `TeleprompterLens.tsx`/`PreviewLens.tsx`/`chrome.ts` change needed |
| C — pause (point) | `textMarks.ts` OR a new sibling module (fork, §C2); `document.ts` (`Section` field); `ktb.ts:705` area | `chrome.ts` (new widget branch), `TeleprompterLens.tsx` (line-building), `commands.ts`/`contextMenus.ts` (new insertion command) |
| C — cue | none | Help copy only |

**Collision notes for parallel work:**

- **A and B collide on `TimelineLanes.tsx` and `packs/formats.ts`** — both add a `TimelineLane`
  union member and a render branch in the same file. Build sequentially, or in one pass together
  (they are cheap and share context), not in parallel worktrees.
- **C's emphasis half touches `textMarks.ts`, `marks.css`, `commandFacts.ts` — disjoint from A/B's
  files.** Safe to build in parallel with A/B.
- **C's pause half is the one with real collision risk**, and only if the owner's §A9 answer is
  "inject real silence": that path touches `document.ts`'s section-duration derivation and
  `preview.ts`'s `previewChapters`/`derivedChapters` — the SAME functions Feature B's
  `shotCoverage` and Feature A's front-time column read. **Do not build pause-as-timed-interval
  concurrently with A or B** if §A9 resolves that way; build it first (it changes the clock every
  other Phase 7 feature reads) or last (after A/B are verified against the CURRENT clock, so a
  clock change doesn't retroactively invalidate their own verification). If §A9 resolves
  display-only (the recommendation above), pause has zero clock overlap with A/B and all three
  features are fully parallelizable.
- **`TeleprompterLens.tsx` is touched by C (pause widget) only**, if built — A/B do not touch it.
  `PreviewLens.tsx` is touched by C only if the build brief decides pause should also show there
  (open question, §C5).

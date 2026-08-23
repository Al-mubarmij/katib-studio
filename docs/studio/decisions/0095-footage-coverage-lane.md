# ADR 0095 — The footage-coverage bar (P7 Feature B: Exposure)

- Status: accepted
- Date: 2026-08-23
- Phase: P7 Feature B only (Atlas Theme 4, `roadmap.md`). Feature A (the pre-shoot
  rundown lane, LIVE-013) and Feature C (delivery/breath/emphasis/cue marks, PERF-028 +
  STAGE-001) are **not** built here — see "What was deferred" below.
- Grounding: `reference/p7-grounding-2026-08-23.md` (Feature B) and
  `research/coverage-and-exposure-views.md` (the discovery pass that settled the VIEW
  question — a 1-D bar, not the grid an earlier internal grounding had guessed).
- Relates: ADR 0078 (the time-model root fix — `shotCoverage`'s own derivation, reused
  verbatim here, not re-derived), ADR 0051 (a position on the runtime is a proxy and
  carries `~`), ADR 0004 (no fake scores; a gap is absence, not a warning), ADR 0002
  (pack data, not hardcoded config), ADR 0039/ADR 0046 (the vocabulary and pattern
  guards this build adds a row to).

## In plain terms

The Shelf already has instruments for threads, promises, held beats and takes — readings
of the script that exist nowhere else. It had nothing that answered "have I actually
planned footage for every part of this video, or are there stretches with nothing shot
or shoot-planned yet?" This ADR adds that reading: a new Shelf lane, **Exposure**, drawn
as one bar across the video's own estimated runtime. Wherever a shot is marked, the bar
shows a filled block; wherever nothing is marked, the bar is simply blank. Nothing new is
computed — the block positions come from `shotCoverage`, which ADR 0078 already built and
tested.

## The form — settled by research, not invented

The research pass (`research/coverage-and-exposure-views.md`) went wide rather than
confirming a guess, and came back with a clear, converging answer across five unrelated
domains:

- **NLE timelines** (Premiere, Final Cut, Resolve, Avid) — a clip is a block positioned
  on a shared clock; empty track is visibly blank, and Final Cut even reifies the blank
  stretch as a first-class "Gap" object you can select or close.
- **SponsorBlock's segment overlay on YouTube's own seek bar** — the single closest,
  most literal precedent: coloured bands drawn directly on the progress bar, one colour
  per category, with the plain unmarked bar standing for "nothing submitted here."
- **Subtitle-editor waveforms** (Subtitle Edit, Aegisub) — cue blocks positioned on a
  waveform track; a gap is bare waveform.
- **Code-coverage tooling** — the one domain that uses the word "coverage" as precisely
  as this feature does. Its time/position-like axis (inline source highlighting) is
  1-D; its one genuinely 2-D form (Codecov's Sunburst) crosses a FILE/FOLDER hierarchy,
  never a time axis. This is a direct, citable data point against a grid.
- **Broadcast rundown camera-grids and AI rough-cut "missing footage" flows** — checked
  and found a WEAK fit (one camera per segment; a plain gap-plus-note), not a coverage
  visualisation.

**Verdict, applied directly:** a **1-D positioned bar over one shared clock**
(SponsorBlock/NLE-shaped), never a 2-D grid — no real precedent for a time × category
matrix was found anywhere, including inside the one trade that uses "coverage" most
rigorously. **A gap is shown as absence** — the bar's own resting, unmarked state —
never a red overlay, a warning badge, or a second drawn object; every precedent checked
agrees on this, from NLE blank track to SponsorBlock's plain bar to code coverage's
red-only-on-the-covered-span convention. If a later pass wants footage TYPES visually
distinguished, the precedented way is **stacked 1-D lanes sharing one clock** (the NLE
multi-track shape), not cells — not built here (see "What was deferred").

## The name — "Exposure," not "Coverage"

The studio already ships a lens literally named **Coverage**
(`apps/studio/src/pages/editor/CoverageView.tsx`, wired at `EditorPage.tsx`'s lens
toggle row) — which sections are linked to a research Material, "presence, not a score"
per its own header. Under ADR 0039 (one word, one thing), a second "coverage" meaning
cannot reuse that word. The grounding's own suggestion, **"Exposure,"** was checked
against the live `vocabulary.test.ts` table and against every other writer-facing string
in the studio (`apps/studio/src`, `packages/core/src`, `packages/packs/src`) — zero
existing occurrences, so it collides with nothing shipped. "Footage" (the brief's own
named fallback) was considered and set aside: it is already load-bearing prose
throughout the footage-type vocabulary (`packages/packs/src/deliverableSpecs.ts`'s
`footageTypes`, the shot list's "Footage type" column) and Help copy, so reserving it
would either ban a great deal of existing, correctly-used text or force a wide `homes`
carve-out for no real benefit — "Exposure" needed neither. A new `vocabulary.test.ts`
row reserves it: the internal `TimelineLane` id `'exposure'` is a technical literal
(wherever the id is written as a plain string — `types.ts`, `formats.ts`, the lane
registry), and the writer-facing label "Exposure" is homed to the one file that renders
it, `TimelineLanes.tsx` — the same two-shape pattern (`thread`, ADR 0039) already
established for a word that both has a stored id AND a legitimate writer-facing meaning.

## The data — nothing new derived

`shotCoverage(doc, chapters, wpm)` (`apps/studio/src/pages/editor/preview.ts`, ADR 0078)
already returns, for every shot row with a section clock, a `{ start, duration }`
`TimeSpanSeconds`, in front-time order. This ADR reads that function; it adds no second
one. The chapter list it needs is built locally inside `TimelineLanes.tsx` with
`derivedChapters` (`@katib/core`), mirroring `previewChapters`'s own construction
(`./preview`) exactly — held silence folds in only when `held-beats` is also among the
lanes this Format declared, read off the already-computed `declared` list rather than a
new `format` prop, since the Shelf already threads exactly the lanes the active Format
declared and nothing else was needed. The total runtime the bar spans is the last
chapter's own `startSeconds + durationSeconds` — the same number every other runtime
reading in the studio would compute.

## What was built

**A new `TimelineLane` value, `'exposure'`** (`packages/core/src/types.ts`), declared
only for `format.long-video` (`packages/packs/src/formats.ts`) — the one Format with
footage/shots to cover in the first place; a plain-text Format (Thread, Article,
Newsletter) has no shot list and so nothing for this lane to read (the
feature-availability-is-data rule, sharpening ADR 0002).

**One new render branch in `TimelineLanes.tsx`.** Exactly as the grounding spec
predicted, `Shelf.tsx` needed no change at all — it already threads `document`,
`format?.timelineLanes` and `tempoWpm` straight through. The branch:

- Shows **"No footage marked yet."** when nothing has been shot-marked (or the
  document has no runtime) — the same plain, empty-state sentence shape every other
  lane already uses.
- Otherwise draws `.ed-exposure-bar`, one absolutely-positioned `.ed-exposure-segment`
  button per `shotCoverage` entry, `left`/`width` set from `coverage.start` /
  `coverage.duration` as percentages of the total runtime. A segment carries no visible
  text of its own — most spans are too narrow to hold a label — so the same sentence
  rides in both `aria-label` and `title` (the pattern `ProjectBar.tsx`'s own back
  button already uses: "the label is also the tooltip"). Clicking a segment jumps to
  its shot's section, the one `onJump` seam every lane already uses.
- **Honesty, matching the studio's own established split.** The segment's POSITION
  carries the `~` (`formatFrontTime`, ADR 0004/0051 — a cumulative estimate); its own
  LENGTH does not, matching how every other card in this file already states a spoken
  duration (`formatSeconds`, no tilde) — a length is not a compounding position.
- **Time runs physically left to right**, never mirrored for Arabic — the same rule
  this file's own rhythm/opening strips already state ("sections running left to
  right," `tension.css`): a timeline is a clock face, not prose.

**CSS transcribed from the Shelf's own existing lanes**, not invented
(`apps/studio/src/pages/editor/tension.css`, the one file every `.ed-timeline-*` class
already lives in, loaded unconditionally via `TensionStrip.tsx`'s side-effect import).
The bar's resting background is `--w-surface-sunken` — the exact token
`.ed-timeline-card` already sits on, so an empty bar reads as the same "recessed, not
yet filled" surface every other lane's cards use. A covered segment reuses
`--w-accent-nile` at partial opacity — `.ed-tension-block`'s own colour, the closest
existing "a measured span drawn as a soft-filled rectangle" in this file, rather than a
new colour invented for the same idea.

## Guard-table outcomes

- **`vocabulary.test.ts` (one word, one thing).** New row added for `exposure` (above).
  Verified clean against the live table and a full-tree grep before adding it.
- **`patterns.test.ts` (one pattern, one implementation).** Unaffected — a plain
  `<button type="button">` positioned by CSS custom properties, no ARIA role, no
  hand-rolled tab/radio/splitter pattern, no `<svg>`.
- **`precedents.test.ts` (one surface, one named precedent).** Unaffected —
  `TimelineLanes.tsx` does not match the guard's suffix net
  (`/(View|Lens|Window|Page|Panel|Dock|Reader|Tab)\.tsx$/`), the same finding the
  grounding spec recorded for Feature A/B's branches.
- **`studio:a11y` (jsx-a11y strict + patterns).** Green, no new exception.

## `PUBLISH_BUILDER_REVISION`

**Unchanged.** This is a Shelf lane — a read-only view inside the editor — and touches
no exporter or serializer in `packages/core/src/publish.ts`. Confirmed by reading the
file after this build: `PUBLISH_BUILDER_REVISION` still reads `'2026-08-23g'`.

## Feature Register

No `FR-U###` row moves. `ANIM-003`/`LIVE-013` are `STUDIO-IDEA-ATLAS.md` ids, not
Feature Register ids — this is a new idea adopted into the roadmap, not a recovery.

## What was deferred, not built

- **Feature A — the pre-shoot rundown lane (LIVE-013).** Fully grounded
  (`reference/p7-grounding-2026-08-23.md`) but left for the owner to pick its form: a
  card lane (matching every other Shelf lane) or a table sub-view (matching the shot
  list's own AV-script columns, but shipped in a container that isn't the Shelf today).
  Not decided here.
- **Feature C — delivery/breath/emphasis/cue marks (PERF-028 + STAGE-001).** Fully
  grounded, including the owner's own §A9 resolution (display-only, no clock
  injection) — but a materially larger, `TextMark`-adjacent build that stalled twice in
  prior sessions on unrelated infrastructure hangs. Untouched by this ADR.
- **Footage-TYPE distinction on the bar itself** (colour or stacked lanes per
  `footageType`). The research names stacked 1-D lanes as the precedented way to do
  this (the NLE multi-track shape), but it needs a `DeliverablesProfile` threaded into
  `TimelineLanes.tsx`, which this build's footprint deliberately stayed out of — a
  named, natural follow-up, not lost by omission (ADR 0008).

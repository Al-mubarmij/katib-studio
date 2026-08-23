# Overlay timing + shot-list start/end times — assessment (2026-08-23)

**What this is.** A diagnosis-and-assessment pass on two owner reports: (1) overlays in the
Preview lens "don't disappear at the right time in the video," and (2) the shot list should
show each shot's estimated start and end time, not just its section. Read-only — no code
touched. Verified against the working tree at commit `189caad` (2026-08-23).

**Corpus read first, per the research-first rule.** `research/shot-lists-av-scripts-and-paper-edits.md`,
`research/coverage-and-exposure-views.md`, `reference/p7-grounding-2026-08-23.md`,
`reference/time-model-grounding-2026-08-23.md`, and `decisions/0078-time-model-intervals.md`
(the ADR the grounding produced). Nothing new was web-searched for this pass — the existing
corpus already answers both questions; this document only applies it to the two reports and
reads the current code to confirm or refute against it.

---

## 1. Overlays don't disappear at the right time — root cause

### Verdict: a real BUG, not the known section-granular limit, and not a bad default hold

ADR 0078 (shipped earlier today, 2026-08-23) already did the root-level work the owner asked
for: it replaced the old hardcoded `GRAPHIC_WINDOW_SECONDS = 5` guess with an honest model —
graphic holds are now **authored** (`ScreenNote.holdSeconds`, optional, defaulting to
`DeliverablesProfile.defaultGraphicHoldSeconds`, pack data, still 5s) — and it correctly
clamps every **derived** interval (a caption cue, a shot's coverage span) to its own
section's end. That part of the fix is confirmed shipped and correct; it is not what the
owner is still seeing.

**What was missed: the graphic hold's END is never clamped to its own section.** Read
`graphicOverlays` exactly as it stands (`apps/studio/src/pages/editor/preview.ts:163-189`):

```
const start =
  section.start +
  withinSectionSeconds(bodyOf.get(note.anchor.sectionId) ?? '', note.anchor.start, wpm, section.duration)
const hold = note.holdSeconds ?? defaultHold
out.push({
  id: note.id,
  startSeconds: start,
  endSeconds: start + hold,     // <- line 184, no clamp
  note,
})
```

`endSeconds` is `start + hold`, full stop. Nothing checks whether `start + hold` runs past
`section.start + section.duration` — the boundary where the NEXT section's captions, camera
cut and frame cut all take over. If a note is anchored close enough to the end of its
section (or its hold is long enough) that `start + hold` crosses that boundary, the lower
third or quote card keeps rendering into the next section's footage, captions, and camera
angle — visually, an overlay authored for one part of the script sitting on top of unrelated
later content, disappearing later than the moment it belongs to.

**This is confirmably an oversight, not a decision.** Two facts establish this:

1. **Every DERIVED interval in the same file already clamps to its own section**, and the
   pattern sits four lines above the bug: `spanWithinSection` (`preview.ts:118-131`) computes
   `const cap = Math.max(0, sectionDurationSeconds)` (line 125) and returns
   `duration: Math.max(0, Math.min(spoken, cap - start))` (line 130) — a shot's coverage or a
   caption cue's spoken length can never run past its section. `captionCuesWithTiming`
   (`preview.ts:362-386`) does the same for the caption tail. The AUTHORED interval
   (`graphicOverlays`) is the one case in the file that skips this clamp — an asymmetry, not
   a considered choice.
2. **ADR 0078's own decision record never discusses this boundary.** It classifies the
   graphic hold as "a design choice, not a spoken-time fact" (correct) and cites broadcast CG
   practice ("an AUTHORED window, 3–7s, comes up and goes down") — but broadcast graphics
   don't answer to a script "section" the way this studio's chapters do; the ADR's own
   grounding never asks "what happens when the authored hold outlives the section it was
   anchored in." Nothing in the decision, the guard-table outcomes, or the test suite
   (`apps/studio/src/pages/editor/preview.test.ts:82-127`) exercises or asserts this case —
   the existing test for the default-hold path (`preview.test.ts:83-96`) happens to use a
   note anchored near the START of a 20-second section, so `20 + withinB + 5` never
   approaches the section's own end and the gap never surfaces.

This is **distinct from the honest, known section-granular limit** (ADR 0074/0051 — that
within-section START positions are estimates, rougher the further into a section they sit).
That limit is about *precision*; this is about *scope* — the overlay is not merely
approximately timed, it is actively shown during content it was never authored for.

### Concrete worked example

Take a "Hook" section that runs `[0s, 12s)` on the estimated clock (a short, punchy opener —
completely ordinary for this format), followed by a "Context" section starting at `12s`. The
writer adds a lower third naming a guest, anchored near the end of the Hook's last sentence,
so its within-section start lands at `9s` (`section.start + withinSectionSeconds(...) = 0 + 9
= 9`). No authored `holdSeconds` is set, so the pack default of `5s` applies
(`deliverableSpecs.ts:513`).

- `startSeconds = 9`
- `endSeconds = 9 + 5 = 14` (current code, `preview.ts:184`)
- The Hook section itself ends at `12`; Context's own captions, camera cut and frame cut all
  become active starting at `12`.

**What should happen:** the lower third disappears at `12`, when the Hook ends — or earlier,
if the writer wants it to clear before the section's last words. **What the code does:** the
lower third keeps rendering from `12` to `14` — two full seconds stacked over Context's own
captions and frame, naming a guest from a sentence in the PREVIOUS section while the viewer
is already reading the next one. Scrub the Preview lens to `13s` and `isActiveAt` (`preview.ts:99-101`)
still returns `true` for this window; `activeLowerThirds` (`PreviewLens.tsx:268`) still
includes it. This reproduces for any note whose within-section start sits within `hold`
seconds of its section's own end — routine for short sections (Hooks, CTAs) with the default
5s hold, and worse for any writer-authored longer hold.

### Fix direction: LOGIC, one line, mirrors an already-shipped pattern

Clamp `endSeconds` to the note's own section boundary, the same way `spanWithinSection`
already clamps `duration` two functions above it in the same file:

```
endSeconds: Math.min(start + hold, section.start + section.duration),
```

This is a narrow logic fix, not a data change (`defaultGraphicHoldSeconds` stays 5, pack data
untouched) and not a granularity change (it doesn't touch the honest within-section
estimate). It makes the AUTHORED interval behave exactly like every DERIVED interval already
does in this file — consistent with ADR 0078's own stated goal ("the studio now has ONE
interval concept"). The visible effect: a hold that would outlive its section gets honestly
truncated at the section's own end, the same way the caption tail fix (ADR 0078 §4) already
chose to truncate rather than overrun. Two secondary, smaller notes worth carrying into the
fix, not blocking it:

- **Same-section overlap.** Two lower thirds anchored close together in one section can
  still have overlapping windows and both render at once (`activeLowerThirds` maps every
  active item, `PreviewLens.tsx:419-426`) — a separate, smaller concern from "wrong time,"
  not diagnosed further here; worth a glance once the clamp lands, since fixing the
  cross-section bleed may make same-section overlaps more visible by removing the larger bug.
- **Test coverage gap.** `preview.test.ts`'s existing fixtures (three 20-second chapters,
  `preview.test.ts:37-41`) never anchor a note within `hold` seconds of a section's end —
  whoever fixes this should add that case explicitly, or the clamp could regress silently
  again.

---

## 2. Shot list start/end times

### The data already exists — confirmed

`shotCoverage(doc, chapters, wpm)` (`apps/studio/src/pages/editor/preview.ts:212-227`, ADR
0078) already returns, per shot row:

```
export interface ShotCoverage {
  id: string
  coverage: TimeSpanSeconds   // { start: number; duration: number } — end = start + duration
  row: ShotRow
}
```

walked in front-time order, one entry per `ShotRow` that has a section clock. `TimeSpanSeconds`
is the OTIO-shaped interval this session's own root grounding added
(`packages/core/src/runtime.ts`, per `reference/time-model-grounding-2026-08-23.md` §4a) — a
derived end (`start + duration`), never stored separately. This is a genuine DERIVED
estimate (the spoken length of the exact words the shot's anchor spans), correctly clamped to
its section (§1 above confirms this clamp is honest and already shipped for this function,
unlike the graphic-hold bug). **Confirmed: the data the owner is asking for is already
computed, tested (`preview.test.ts:129-…`, the `spanWithinSection`/`shotCoverage` describe
block) and sitting one function away from the shot-list view — nothing needs to be derived
that doesn't already exist.**

What's missing is only the SURFACE: `ShotRow` itself carries no time field
(`packages/core/src/documentDeliverables.ts:79-104` — `visual`, `footageType`, `source`,
`notes`, `delivery?`, an anchor, nothing else), `shotListRows`/`ShotListRow`
(`documentDeliverables.ts:1370-1438`) carries none either, and the on-screen table
(`apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx`'s `ShotList`, rows
382-391 for the header, 410-498 for each row) has no time column. Neither does the CSV/HTML
export (`shotTable`, `packages/core/src/deliverableExports.ts:103-141`). This matches the
shot-list research corpus's own "Found along the way" flag from 2026-08-20: *"Duration is not
optional... This studio's shot list has no duration column at all... a real, separately-
citable gap"* (`research/shot-lists-av-scripts-and-paper-edits.md`, "Found along the way").
That flag is now directly actionable: the derivation it was waiting on shipped today as ADR
0078.

### What real shot lists / rundowns show, and what to recommend

The corpus's own verdict (`research/shot-lists-av-scripts-and-paper-edits.md`) is that the
classic camera shot list has an *"estimated shoot time"* column — a different fact (how long
filming will take), not a script-timeline position — so the camera-shot-list literature does
not itself supply a start/end-on-runtime convention. **The load-bearing precedent is the
broadcast rundown's Front Time / Back Time pair** (cited by both `p7-grounding-2026-08-23.md`
and `time-model-grounding-2026-08-23.md`, and already the convention this studio's own code
implements): a rundown positions each item on the show's estimated clock with a start and an
end, both derived from cumulative durations, both understood as estimates. This studio
already ships that exact convention in two places — `formatFrontTime`
(`packages/core/src/packaging.ts:523-525`, prints `~04:10`, the leading `~` an explicit
honesty label per ADR 0004/0051) and the Inspector's own "Appears at" row for a marked Short
(`apps/studio/src/pages/editor/InspectorTab.tsx:893-900`, the same `~` stamp with a
plain-English label rather than trade jargon). Recommendation: reuse this — not invent a new
convention — for the shot list's two new columns.

**Recommended columns:** two new cells per shot row, both derived, both carrying the `~`:

- **Start** — `formatFrontTime(coverage.start)`
- **End** — `formatFrontTime(coverage.start + coverage.duration)`

Plain, short table-head labels ("Start" / "End") match this studio's established plain-
English voice (the "Appears at" precedent) over the broadcast trade's own "Front Time / Back
Time" jargon; the exact wording is pack DATA (`shotColumns` already is, see below) so this is
a small call for whoever builds it, not something this assessment fixes in place. Whichever
wording is picked, it should say plainly that this is a position on the estimated runtime
sourced from the shot's own words at the writer's pace — never a shoot-day time estimate, and
never implying real footage exists (pre-production identity, ADR 0004/0051).

### The exact seams to change (assessment only — not built here)

**On-screen table** (`apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx`):

- `ShotList` (lines 292-507) does not currently compute `chapters`/`wpm`. It would need
  `previewChapters(doc, format, wpm)` and `shotCoverage(doc, chapters, wpm)`, both already
  pure functions in `../preview` (no React dependency — confirmed by reading the file; its
  own header comment states "this module holds only the data derivations... the drawing
  lives in `PreviewLens.tsx`," meaning nothing prevents a second consumer). `wpm` is not
  currently threaded into this component; `Captions`/`Shorts` in the same file already
  resolve it via `usePreferences()` + `spokenWpm(doc, format, pace)`
  (`DeliverablesView.tsx:511-512, 541`, `:1305, 1316`) — `ShotList` would follow that same,
  already-shipped pattern.
- Build a `Map<shotId, TimeSpanSeconds>` from `shotCoverage(...)`, keyed by `ShotRow.id`, and
  read it per row when rendering (`entry.id`, `DeliverablesView.tsx:410-498`) — two new `<td>`
  cells beside the existing seven/eight (`rowColumns`, line 311, becomes +2), with new header
  cells beside `columns.passage` (line 385) reading a new `columns.start`/`columns.end` pair.
- **Pack data.** `shotColumns` (`packages/packs/src/deliverableSpecs.ts:233-242`, populated
  for `deliverables.long-video` at `:438-451`) already holds every shot-list column label as
  trade-named DATA (ADR 0002) — `start`/`end` join it the same way `delivery` already did.

**Export** (`packages/core/src/deliverableExports.ts`):

- `shotTable`/`shotListCsv`/`shotListHtml` (lines 103-249) are pure core functions with no
  React or app-layer dependency — by design (the file's own header: "a pure serializer... no
  download, no clock, no DOM"). `shotCoverage`'s derivation, however, currently lives in
  `apps/studio/src/pages/editor/preview.ts` (app layer) — `packages/core` cannot import it
  without inverting the dependency direction (core is the foundation `apps/studio` builds on,
  never the reverse).
- **Recommended seam, honoring "never a second formula" (ADR 0051):** do NOT re-derive
  coverage inside core. Instead thread it in as already-computed data, the exact posture
  `DeliverableExportLabels` already uses for pack-supplied words ("Passed in so core imports
  no pack," `deliverableExports.ts:48`). Concretely: `DeliverablesView.tsx`'s `DownloadButton`
  callers (lines 364-365) already have `shotCoverage(...)` in scope once the on-screen table
  above is built; pass a `coverage: ReadonlyMap<string, TimeSpanSeconds>` (or a plain
  `{id, start, duration}[]`) into `shotListCsv`/`shotListHtml`, and have `shotTable` read
  `coverage.get(entry.id)` the same way it already reads `entry.row.delivery` per row (line
  128). This keeps `shotCoverage` defined in exactly ONE place (`preview.ts`, ADR 0078's own
  canonical location) and keeps core pure — the same "compute once, pass the answer down"
  shape already used for labels.
- `formatFrontTime` is already exported from `@katib/core`'s public surface (it's how
  `preview.ts`, `InspectorTab.tsx`, `ReelsLens.tsx` all reach it) — importable directly into
  `deliverableExports.ts` with no new dependency.

**Data model** — no change needed. `ShotRow` itself should NOT gain a stored time field: the
whole point (confirmed by `shotCoverage`'s own doc comment, `preview.ts:191-193`) is that this
is a DERIVED estimate recomputed from the current script and pace every time, exactly like a
caption cue or a chapter stamp — storing it would create a second, staleness-prone copy of a
number that already has one honest source.

**Per-project-type gating — already correct, nothing to add.** `deliverable.shot-list` is
declared only on `deliverables.long-video` (`packages/packs/src/deliverableSpecs.ts:306-310`)
— confirmed this is the only profile with a shot-list node today, so a text-document project
type already carries no shot list and would carry no start/end columns either, automatically,
with no new gating code (ADR 0002's rule already holds here).

---

## 3. How this relates to P7 (the exposure/coverage work)

**They are the same foundation, two different surfaces — shipping (2) does not replace P7's
coverage/exposure work, and it substantially de-risks it.**

- `p7-grounding-2026-08-23.md` (Feature A, the pre-shoot rundown lane) already names
  `shotCoverage(doc, chapters, wpm)` as the exact reader its "coverage readout" column would
  use, in the Shelf's Timeline (`TimelineLanes.tsx`), grouped by SECTION, sitting beside the
  other six lanes (threads, promises, held-beats, etc.) — a glanceable planning view, not the
  operational shot-list document.
- `p7-grounding-2026-08-23.md` (Feature B, the exposure-readiness grid) also names
  `shotCoverage` as "already the exact data" its "existing representation" cell state needs —
  answering a DIFFERENT question than issue (2): not "when does this shot happen" but "is
  every passage of the script covered by SOME shot, and where are the gaps."
  `research/coverage-and-exposure-views.md` (this session's own discovery pass) grounds the
  VIEW for that question: a 1-D positioned bar/track over the runtime (the SponsorBlock/NLE
  precedent), gaps shown as plain absence, never a 2-D grid — reusing the SAME `{start,
  duration}` intervals `shotCoverage()` already produces.

**So the relationship is additive, not competing:**

1. Issue (2) puts `shotCoverage`'s numbers directly on the operational shot-list document
   itself (the CSV/HTML a producer takes into the shoot) — per-ROW precision, in the
   deliverable's own table.
2. P7 Feature A puts a coarser, per-SECTION summary of the same numbers into the Shelf's
   Timeline, for planning at a glance, beside the script's other rhythm lanes.
3. P7 Feature B asks a presence/absence question (is anything covering this stretch at all)
   across the WHOLE runtime, recommended as a positioned bar, not a table.

Building (2) does not make Feature A or B unnecessary — a producer reading the shot list
still wants per-row start/end; a writer scanning the Shelf for "is Act 2 thin on coverage"
still wants a glanceable lane, not a table to read row by row. But building (2) first
**substantially reduces the cost and risk of both**, because it exercises `shotCoverage()` in
a real, visible, exported surface before either P7 feature's view work begins — any bug in
the coverage math (there don't appear to be any; see §2's clamp confirmation) would surface
here first, on the simpler of the three surfaces. In that sense issue (2) is P7's own
foundation, applied one surface early.

---

## Summary for the owner

**(1) Overlay timing.** Root cause: `graphicOverlays()` (`preview.ts:163-189`) computes an
overlay's end as `start + hold` with no clamp to its own section's end — the one interval in
the file that skips the clamp every derived interval already has. When a note's hold outlives
the remaining time in its section (routine for short sections at the default 5s hold), the
overlay bleeds into the next section's content and disappears later than it should. This is a
genuine bug, not the known section-granular estimate limit and not a bad default value. Fix
direction: a one-line logic clamp — `Math.min(start + hold, section.start + section.duration)`
— mirroring the pattern `spanWithinSection` already uses four lines above it in the same
file. Low risk, no data change, no granularity change.

**(2) Shot-list start/end.** The data already exists: `shotCoverage(doc, chapters, wpm)`
(`preview.ts:212-227`, ADR 0078) returns each shot's `{start, duration}` today, correctly
clamped to its section, tested, and unused by the shot list. Recommend two new derived
columns — Start / End — reusing the studio's own already-shipped `formatFrontTime` `~`
convention (`packaging.ts:523-525`) rather than inventing a new one. Seams: thread `wpm` +
`previewChapters`/`shotCoverage` into `ShotList` in `DeliverablesView.tsx` for the on-screen
table; thread an already-computed coverage map into `shotTable`/`shotListCsv`/`shotListHtml`
in `deliverableExports.ts` for the export (core must not re-derive it — pass the answer
down, the same pattern already used for pack labels). `shotColumns` (pack data) gains
`start`/`end` labels the same way `delivery` already joined it. No `ShotRow` schema change;
no gating change (already correctly scoped to `deliverables.long-video` only).

**Needs an owner decision:** none blocking — both fixes are narrow and low-risk. The only
open call is cosmetic: the exact column wording for (2) ("Start"/"End" vs. the rundown's own
"Front time"/"Back time" vs. something else), which is pack data and easy to change later
without touching any logic.

**Relationship to P7:** additive. (2) is P7's own coverage foundation landing on the shot
list first; it does not replace P7 Feature A's Shelf rundown lane or Feature B's coverage
bar, and it de-risks both by proving `shotCoverage()` in a real, exported surface first.

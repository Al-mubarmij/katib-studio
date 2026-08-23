# ADR 0089 — Estimated Start/End times on the shot list

- Status: accepted
- Date: 2026-08-23
- Phase: a self-contained capability addition to an already-shipped deliverable (the
  shot list, ADR 0025 §"Deliverables"), not a numbered roadmap phase — the same
  "self-contained addition to a shipped surface" shape ADR 0083/0084 already used.
- Grounding: `reference/overlay-timing-and-shot-list-times-assessment-2026-08-23.md`
  §2 (the owner's own report, diagnosed against the working tree at `189caad`/`933ec03`)
  and the corpus it cites — `research/shot-lists-av-scripts-and-paper-edits.md` (the
  camera shot list's own "estimated shoot time" column is a DIFFERENT fact; it does not
  itself supply a start/end-on-runtime convention) and the broadcast rundown's Front
  Time / Back Time pair, already the convention this studio implements twice
  (`formatFrontTime`, `packaging.ts`; the Inspector's "Appears at" row).
- Relates: ADR 0078 (the time-model root fix — `shotCoverage`'s own derivation, and its
  `TimeSpanSeconds` primitive, both reused verbatim here), ADR 0051 (front time is a
  point/span, never a second formula), ADR 0004 (no fake precision — every value here
  carries `formatFrontTime`'s own `~`), ADR 0002 (pack data, not hardcoded config),
  ADR 0025 (the shot list's own identity and columns).

## In plain terms

The shot list already has a row per marked passage — what's on screen, what kind of
footage, where it's from. It did not say WHEN, on the video's own estimated clock, each
row happens. The owner asked for it. The number the shot list needed already existed,
computed and tested, one function away (`shotCoverage`, ADR 0078) — it was simply never
read by the shot-list table or its exports. This ADR wires that existing number onto two
new columns, **Start** and **End**, on the on-screen table and on both the CSV and the
readable HTML page the shot list already exports. Every value carries the studio's own
`~` estimate mark, because it is a position on an ESTIMATED runtime at an ESTIMATED
speaking pace — never a shoot-day time, and never a claim that any footage exists yet.

## The data already existed — nothing new derived

`shotCoverage(doc, chapters, wpm)` (`apps/studio/src/pages/editor/preview.ts`, ADR 0078)
already returns, for every shot row with a section clock, a `{ start, duration }`
`TimeSpanSeconds` — correctly clamped to its own section, in front-time order, tested
(`preview.test.ts`'s `spanWithinSection`/`shotCoverage` describe block, and this ADR's
own commit adds the graphic-overlay clamp fix from the same assessment beside it). This
ADR reads that reader; it does not add a second one. `spanEndSeconds(span)` (`runtime.ts`)
derives the end — `start + duration`, never stored — the same OTIO-shaped primitive every
other ADR 0078 consumer already uses.

## What was built

**Two new columns, "Start" and "End" — plain, broad-audience wording.** Not the
broadcast rundown's own trade jargon ("Front time"/"Back time"): this studio's own
precedent for the SAME fact, the Inspector's "Appears at" row (`InspectorTab.tsx`), is
already plain English, and the shot list is read by a wider audience than a broadcast
newsroom. The wording is pack DATA (`shotColumns`, `packages/packs/src/
deliverableSpecs.ts`) — a later production type could choose different words without
touching any logic, exactly as `delivery`/`footageType`/every other shot-list label
already does.

**Where they sit: right beside the Passage they time.** On the on-screen table
(`ShotList`, `DeliverablesView.tsx`) and in the CSV/HTML export (`shotTable`,
`deliverableExports.ts`), Start/End are inserted immediately after Passage and before
Delivery — the fact of WHEN comes right after WHAT, before HOW it is performed. This
mirrors the CSV's own existing rule that Delivery sits "right after the passage, before
what is seen over it" (the comment already in `shotTable`): Start/End are a second,
earlier-sitting instance of the same principle. `rowColumns` (the table's colspan for
its section-banner row) becomes 9/10 (was 7/8, ADR 0058's Delivery column).

**Every value is `formatFrontTime`'s own estimate stamp — reused, not reinvented.**
`formatFrontTime(seconds)` (`packages/core/src/packaging.ts:523`) already prints `~mm:ss`
(or `~h:mm:ss`); it is the ONE studio convention for "a position on the estimated
runtime," already used by the Preview lens's scrub readout, the Inspector's "Appears at"
row and the Reels lens. No second formatter was written.

**A row with no coverage entry shows a dash, never a fabricated time.** A shot anchored
to a section the document no longer has (an orphaned anchor, kept rather than dropped —
ADR 0025's own rule) has no clock to read; `shotCoverage` correctly omits it, and both
the on-screen table and the CSV/HTML print a blank cell (the em dash "—" on screen,
matching the shot-list's own `<option value="">—</option>` "no value" convention;
an empty CSV/HTML cell, matching how a row with no delivery already prints blank there).

## The seams, exactly as the assessment named them

- **On-screen table** (`apps/studio/src/pages/editor/deliverables/
  DeliverablesView.tsx`, `ShotList`). It did not compute chapters/wpm before this;
  it now resolves `speakingWpm` via `spokenWpm(doc, format, pace)` — `usePreferences()`
  for `pace`, the exact pattern `Captions`/`Shorts` in the same file already use — then
  `previewChapters(doc, format, speakingWpm)` and `shotCoverage(doc, chapters,
  speakingWpm)`, both pure functions imported from the sibling `../preview` module (no
  React dependency; that module's own header states "this holds only the data
  derivations... the drawing lives in `PreviewLens.tsx`," so a second consumer was
  always intended). The coverage list is folded into a `Map<string, TimeSpanSeconds>`
  keyed by the shot row's own id, read per row at render time.
- **Export** (`packages/core/src/deliverableExports.ts`). Core cannot import the
  app-layer `preview.ts` — `shotTable`/`shotListCsv`/`shotListHtml` instead take an
  **optional** `coverage?: ReadonlyMap<string, TimeSpanSeconds>` parameter and read
  `coverage?.get(entry.id)`, exactly the "pass the answer down" posture
  `DeliverableExportLabels` already uses for pack-supplied words ("Passed in so core
  imports no pack," the file's own header comment). `DeliverablesView.tsx`'s
  `DownloadButton` callers already have the coverage map in scope once the on-screen
  table above is built, and now pass it through. The parameter is optional (defaults to
  producing blank Start/End cells) rather than required, which matters for one reason
  below.
- **Pack data.** `shotColumns` (`packages/packs/src/deliverableSpecs.ts`) gains
  `start`/`end` string fields, joined the same way `delivery` already joined it —
  `DeliverableExportLabels.shotColumns` (core) grows the matching two fields, and
  `exportLabelsFor` (`apps/studio/.../exportLabels.ts`) needed **no code change**: it
  already passes `profile.shotColumns` straight through.
- **No `ShotRow` schema change.** The whole point (`shotCoverage`'s own doc comment,
  `preview.ts`) is that this is a DERIVED estimate recomputed from the current script
  and pace every time — storing it would create a second, staleness-prone copy of a
  number that already has one honest source.
- **Per-project-type gating — already correct, nothing added.** `deliverable.shot-list`
  is declared only on `deliverables.long-video`
  (`packages/packs/src/deliverableSpecs.ts`), the profile's own `shotColumns` is the
  only one that exists, and a text-document project type already carries no shot list
  and therefore no Start/End columns either — automatically, with no new gating code
  (ADR 0002's rule already holds here, confirmed rather than assumed).

## The Hand-off packet is deliberately NOT threaded with real coverage here

`publish.ts`'s two shot-list serializers (`publish.deliverables.shot-list-csv`/`-html`)
call `shotListCsv(document, labels)`/`shotListHtml(document, labels)` with **no third
argument** — they still print blank Start/End cells in a hand-off packet, exactly as an
unset Delivery cell already does. This is a deliberate scope line, not an oversight:
`publish.ts` is core, has no access to the app-layer `shotCoverage`/`previewChapters`
readers, and a separate agent was concurrently working in the same file on unrelated
readiness-checklist work at the time this ADR was built — threading a coverage map
through `PublishContext` and its app-layer construction site is real, additional
plumbing that was out of this ADR's own scope and risked colliding with that other work.
Making `coverage` **optional** rather than required on the export functions is what
makes this line possible without breaking the export's own signature contract: the
on-screen table and its own two download buttons already get real Start/End times
today; the Hand-off packet's shot-list CSV/HTML gaining the same times is a natural,
low-risk follow-up, named here so it is not lost by omission (ADR 0008), not built here.

## `PUBLISH_BUILDER_REVISION`

**Bumped:** `2026-08-23c` → `2026-08-23d` (`packages/core/src/publish.ts`). Even with no
coverage map threaded through the Hand-off path (above), `shotListCsv`/`shotListHtml`'s
own header and row shape changed — two more cells per row, always present — so the
hand-off packet's `shot-list.csv`/`.html` bytes change for every Video script/Short
document's packet, whether or not the writer has marked any passage. ADR 0021 §5 is
explicit that a revision must track behaviour whether or not every writer sees the
difference; this is the fourth same-day behaviour change, so the revision takes the
next `d` suffix.

## Guard-table outcomes

- **`vocabulary.test.ts` (one word, one thing).** No collision: the reserved-word table
  holds only `reel`, `thread`, `youtube`. "Start" and "End" are plain field/column
  labels, not a reused Format/lens/writer-facing noun.
- **`patterns.test.ts` (one pattern, one implementation).** Unaffected — two plain
  `<th>`/`<td>` table cells, no new interactive control, no hand-rolled pattern.
- **`precedents.test.ts` (one surface, one named precedent).** Unaffected —
  `DeliverablesView.tsx` stays in the exceptions table (a pre-rule surface); adding
  columns to an existing table is not a new surface.
- **`standingProse.test.ts`.** Three unrelated `.w-note` line-number rows in
  `DeliverablesView.tsx` (the overview blurb, Captions' node summary, the two
  pace-basis method lines under Shots/Shorts) shifted downward by the new imports and
  the `ShotList` component's added lines; all four rows were re-pointed to their new
  lines in this same commit, text and reason unchanged.
- **`studio:a11y` (jsx-a11y strict + patterns).** Green, no new exception. The two new
  `<th scope="col">`/`<td>` pairs follow the same shape every other shot-list column
  already uses.

## Feature Register

No `FR-U###` row moves. This is an addition to an already-shipped capability (the shot
list, Bucket-B history under ADR 0025), not a recovery or a disposition change.

## How this relates to P7 (the coverage/exposure work, not built here)

The assessment (§3) traces the same foundation into two later, different P7 surfaces —
neither built by this ADR, and this ADR does not replace either:

1. **P7 Feature A** (the Shelf's pre-shoot rundown lane, `TimelineLanes.tsx`) would put
   a coarser, per-SECTION summary of the same `shotCoverage` numbers into the Shelf, for
   glancing at rhythm alongside threads/promises/held beats — a planning view, not a
   table to read row by row.
2. **P7 Feature B** (the exposure-readiness grid) asks a different question — not "when
   does this shot happen" but "is every passage of the script covered by SOME shot, and
   where are the gaps" — recommended as a positioned bar over the runtime
   (`research/coverage-and-exposure-views.md`), not a table.

This ADR puts the numbers directly on the OPERATIONAL shot-list document itself — the
CSV/HTML a producer takes into the shoot — per-row precision, additive to both later
features rather than a substitute for either. It also substantially de-risks both: it
exercises `shotCoverage()` in a real, visible, exported surface before either later
view's own work begins.

## What was deferred, not built

- **Real coverage in the Hand-off packet's own shot-list CSV/HTML** (above) — the cells
  print blank there today; threading `PublishContext` with a real coverage map is a
  small, named follow-up, not built here to keep this ADR's diff to `publish.ts` to the
  one-line revision bump while another agent worked in that same file.
- **P7 Feature A (the Shelf rundown lane) and Feature B (the exposure bar).** Both
  named above, neither built here — see the assessment's own §3 for their full shape.

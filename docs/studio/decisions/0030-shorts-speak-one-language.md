# ADR 0030 — Shorts speak one language

- **Status:** Accepted. Amended by ADR 0258 (2026-12-26): Reel is Instagram's name for one kind of Campaign post. The video's word stays Short. Part 5 amended by ADR 0243 §5 (2026-12-30): a long name is whole on the outer folder, and a file begins with its first words.
- **Date:** 2026-08-17
- **Phase:** N3 of the next build sequence (`roadmap.md`; `docs/_archive/2026-09-11/next-phases-proposal-2026-08-17.md`, archived 2026-09-11 §N3)
- **Builds on:** ADR 0002 (packs are DATA), ADR 0004 (honest labelled values, never a verdict), ADR 0007 (formats are peers; a short is marked IN PLACE), ADR 0008 (complements ship together), ADR 0013 (one fact, one home; greyed never hidden), ADR 0015 (Two Clocks), ADR 0017 (held silence is exact), ADR 0024 (the mock-frame law), ADR 0025 (the Deliverables records and the words-not-pictures rule), ADR 0027 (the Hand off archive), ADR 0029 (one project is one video's job)
- **Supersedes:** nothing. No persistence model, no container and no undo route changes.

## Why this needed an ADR

The roadmap's N3 row asks for "a small ADR for the pack-data additions", and it earns
one for a narrow reason: **three new declared vocabularies enter the packs** (a short's
column names, a short's own preview surface, and a project type's document limit), and
one **rule about words** is written down so it can be enforced by a test rather than by
attention. Everything else in the phase is a fix.

## Part 1 — one word for a Short (D5)

**Decided already, only partly executed.** The ledger recorded it on 2026-08-16 —
*"Reel = Short. Unified… UI word is 'Short'; the internal code id stays `reel` (don't
rename symbols)"* — and the shipped build kept both halves of the split alive at once.
QA finding 13 confirmed it precisely: **the MARKING surfaces all said "Reel" and the
CONSUMING surfaces all said "Short"**. A writer marked a moment through a control
saying "reel" in every one of its four entry points, then had to find it again under
"Shorts to cut".

**The rule:** every writer-facing string reads **Short / Shorts**. `section.reel`,
`edit.toggleReel`, `view.lens.reels`, `reelSections`, `reelRuntimeMinutes`, the
`reels` timeline lane id and the `ed-reel-*` class names are untouched — this is the
same label-only move ADR 0023 made for the "Video script" Format and ADR 0027 made
for "Hand off".

**And the rule is guarded, because a rule nobody enforces drifts back.** A test parses
the writer-facing sources with the TypeScript compiler, collects every string literal,
template literal and JSX text node, and fails on `reel`/`reels` as a word. Technical
literals — ids, class names, coalesce keys, lane ids — are named in one explicit
allowlist, so a new writer-facing "Reel" cannot appear without somebody deliberately
adding it to a list that says what it is for. The same test builds every registered
command and checks its label and its menu path, because a command label is computed
rather than written and a source scan alone would miss it.

Nine surfaces changed: the Inspector's mark row, the Edit-menu's four dynamic labels,
the View-menu lens name, the masthead lens chip, the canvas per-section chip, the
lens's own empty state and header, the Timeline lane and its empty state, and the
Clips panel's empty state and count.

## Part 2 — a Short has its own estimated duration

QA 17 and GAP 12: the lens showed **one aggregate figure** across every marked short,
the export view showed no duration at all, and the only per-section runtime was the
Inspector's — framed as part of the whole script, never as "this Short's length", and
reachable only by clicking into that one section. A writer with four marked shorts of
different lengths could not compare them.

**The decision: no new number and no new formula.** The per-short figure is the
studio's existing speaking clock run over the marked span — `runtimeMinutesForText`
plus that section's own exact held silence (ADR 0017), which is `reelRuntimeMinutes`'s
own per-section basis. `reelRuntimeMinutes` is rewritten to reduce over the new
per-section function, so the parts provably add up to the whole rather than being two
implementations of the same arithmetic.

**The pace is the Format's labelled speaking clock, or the writer's own override where
they set one** — `targetWpm(runtimeTargetOf(doc), format)`, the same resolution ADR
0026's target readout already uses. Nothing is invented: the Video-script Format's 150
wpm is a published, cited figure (R6), and the writer's own pace wins where it exists.

**It is shown as `m:ss`, not as minutes.** `formatMinutes` renders a 41-word hook as
"0 min", which is the shape QA 17 found useless; `formatSeconds` renders it as `0:41`.
A short is a sub-minute object and its clock should say so.

Three surfaces carry it: the Clips panel rows, the Shorts lens per item, and a column
in the Shorts export CSV. **A recorded divergence, stated rather than fixed in
passing:** Packaging's chapters and the status bar's speaking clock still count at the
Format's pace and ignore a writer's own override. That predates this phase and
changing it would move numbers nobody asked to move; it is named here so nobody
re-discovers it as a bug.

## Part 3 — a Short's own title and cover line (pack + document data)

`ShortPlan` was `{ hook, caption }`. R9 found exactly two things that recur across
every cited source, are easy to skip, and had no home:

- **A per-short title.** YouTube's data model keeps a Short's title separate from its
  description, and both separate from the parent video's Packaging title. Nothing in
  the studio represented "this short's own title".
- **A cover line.** YouTube documents a per-Short **frame picker** — cover selection is
  genuinely per-short in the platform's own model, not inherited from the parent video.
  This studio does not make pictures (ADR 0025), so what it holds is the **textual
  decision**: which line or moment is the intended cover. It is the same words-not-pixels
  move Packaging already makes for thumbnail text.

Both are plain strings keyed by the marked section, blank = unset, residue-free — the
exact shape `hook` and `caption` already use. They join the existing two fields in the
record, in the CSV, on the editor-handoff page and in the frame.

**Hashtags are deliberately NOT added,** and this is a decision, not an omission. Every
platform researched folds hashtags into the caption itself — YouTube's own guidance
puts them in the description field, not in a separate list — so a second hashtag field
would duplicate what caption already holds. ADR 0024 already refused hashtags for
Packaging; this refuses them per short, for a different and better reason.

**The column names become pack DATA**, beside `shotColumns` on the deliverables
profile, for the reason ADR 0025 gives for the shot list: they are words a trade owns,
and a second destination is a second record rather than a second panel.

## Part 4 — a 9:16 labelled mock frame

Packaging's preview law (ADR 0024) applied to a short, unchanged and deliberately not
re-argued: **the value of a preview is the surrounding chrome**, truncation shows
itself by being drawn at the real width, **nothing false is drawn** (no image — an
obvious grey plate stands where one would be), every frame **says it is a drawing**,
and **a frame is data that never becomes a file**.

What is new is only the aspect: 9:16 rather than 16:9, because that is the shape a
short is met in. The frame carries the title, the cover line inside the plate, the
caption beneath it and the duration badge in the corner — the four things this phase
gives a short — and one selected short at a time, the same aside-beside-the-fields
shape Packaging uses.

**It is declared as a surface in the pack**, so a second destination declares its own
rather than a component growing a case.

## Part 5 — the Hand off archive's filenames carry the project (R8, GAP 17)

Inside the archive every generated name was generic — `shot-list.csv`,
`teleprompter.txt` — under a project-named folder. **Folders get discarded and files
get forwarded individually**, and once unpacked, `shot-list.csv` carries no identity
at all.

Netflix's delivery specification is the strict end of this: every asset filename must
carry `[Project Title]_[Season & Episode]_[Asset Type]…` and *"deviation from their
naming convention — even a single character out of place — will cause the file to fail
automated ingestion"*, because files are expected to travel and be identified
independent of their folder. That machinery is far heavier than a one-person handoff
needs, and the load-bearing principle underneath it is what MASV and Frame.io
recommend for small crews: **the project's own name goes in the filename**, as the
first token.

**The decision:** every entry inside the archive is prefixed with the same ASCII slug
that already names the top-level folder — `{project}-shot-list.csv`. Three
constraints hold it in place:

- **`publishRecipes.ts` stays pack DATA and is not edited.** The recipe declares the
  leaf name; the prefix is joined on at assembly, exactly as the FOLDER already is.
- **The packet engine (ADR 0021) is not modified.** It still approves every leaf name
  before anything is joined to it — the guard that refuses a separator in a filename
  is precisely what makes joining outside it safe.
- **`00-START-HERE.html` keeps its name**, because it is the one file meant to be
  found by its own name, and R8 says so explicitly.

The index page's manifest and the Hand off view both print the prefixed names, so the
`shasum -a 256` a recipient runs matches the file they are looking at. The publish
builder revision moves with the behaviour, which is ADR 0021's own rule.

## Part 6 — one Script per Long-video project

ADR 0029's enforcement half, built here and described there. `ProjectType` gains
`singleDocumentFormatIds` (pack DATA); `File ▸ Add document ▸ Video script` greys
itself once the project holds a Script; every other Format is still offered; nothing on
disk is rewritten and an existing project holding two Scripts keeps both.

## Consequences

- **No persistence model changes.** `ShortPlan`'s two new fields live inside the
  existing document-owned `StudioDocument.deliverables` record (ADR 0025), so undo, the
  dirty mark, crash backup, explicit Save, History, Cuts, Duplicate/Trash/Move and
  `.ktb` all carry them with no new code. **ADR 0011 is untouched — still no autosave.**
- **A document written before this reads forward unchanged:** an absent `title` or
  `coverLine` reads as `''`, and a plan holding only blanks still stores no key.
- **The archive's paths change**, which is visible: a recipient's file list reads
  `why-chernobyl-exploded-shot-list.csv`. That is the intent.
- **`FR-U059`'s preflight report is still unbuilt** and this phase does not begin it.

## Not included, deliberately

- **Per-short hashtags, tags or a separate description** — the caption carries them
  (R9's evidence, above).
- **Any image, cover frame picker, thumbnail or rendered graphic.** ADR 0025's rule is
  unchanged: the studio makes words, data and specs.
- **Publishing anywhere.** Nothing here uploads, schedules or connects to a platform.
- **Promoting a short into its own document** — ADR 0029's N8 work.
- **A settings home for a default speaking pace.** R6 named the gap (`target.wpm` needs
  a minutes goal to exist before an override has anywhere to live); `FR-U066` names the
  row and N6 is where it lands.
- **An Arabic speaking-clock default.** R6's peer-reviewed figures span 104–142 wpm
  across two dialects, which is too wide to state as a silent default; nothing is
  hardcoded here and the existing labelled 150 wpm is unchanged.
- **Changing Packaging's chapter clock** to honour the writer's pace override — named
  in Part 2 as a recorded divergence, not fixed in passing. **This was DONE by N6 (ADR
  0034), which gave the studio one pace ladder with one resolution point; the exclusion is
  spent and is kept here only so the record reads in order.**
- **Renaming any file, symbol or id.** Part 1 is label-only.

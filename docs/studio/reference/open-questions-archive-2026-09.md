# Open questions — answered rows, moved out of the live file

_Read this when you need to check whether a question was already answered and how. Each row
names the ADR that holds the answer; this file is the verbatim text of the row as it stood
when it left [`OPEN-QUESTIONS.md`](../OPEN-QUESTIONS.md). Rows move here in the commit that
answers them, the same way NOW.md's window moves to `now-archive-*.md` (ADR 0109); the live
file's byte budget in `records.test.ts` is what makes the move happen. Started 2026-09-03._

## Answered §A rows, moved 2026-09-03

### A20. "The copywriters project types" — which cluster, and the order of the road (NEW, 2026-09-03)

The owner opened 2026-09-03 with: start with the copywriters project types, and look
whether they are already researched and grounded. Two clusters in the record answer to
that name, and the answer decides what the next spec page is about:

- **The written formats of the Creator Cluster** (Newsletter, Article, Thread). These are
  the road NOW.md §3 names, Newsletter first (ADR 0154, a recommendation the owner may
  reorder). A copywriter writes all three.
- **The Copywriting family** (naming, ad variants, microcopy, sales page, email sequence,
  brand coherence). `the-studio-tomorrow/writer-clusters-mapped-and-unmapped.md` §1 lists
  it as its own cluster, "Deferred"; the 2026-08-23 assessment
  (`reference/deployment-and-potential-assessment-2026-08-23.md` Part 3) records the owner's
  fact that "copywriting project types are the planned second wedge"; the roadmap's later
  bucket holds it as "the copywriting pack family and coherence graph".

What exists for each, verified in code at HEAD `a43570d`:

| | Newsletter · Article · Thread | Copywriting family |
|---|---|---|
| Format as data | all three (`packages/packs/src/formats.ts`, ADR 0038) | none; core reserves the `grid` and `oneliners` editor surfaces and nothing uses them |
| Project type, deliverable set, packaging / brief / deliverables profile | none; all five formats borrow `publish.long-video` | none |
| Landscape research in the live corpus | Newsletter and Thread: `research/newsletter-and-thread-tools.md` (2026-08-28). Article: only `reference/repurposing-research-2026-08-17.md` §4 (headline, dek, length); no tool survey | none in `research/`; only the archived 2026-08-11 pass (`docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`, `research-2026-08-11-copywriting-craft.md`, `research-2026-08-11-copywriting-and-extensibility-synthesis.md`) and the 2026-08-23 gap check |
| Implementation grounding (real source to shipped control) | none for any of the three as a project type | none |
| Spec page the owner approved | none | none |
| Preview | `preview.paginated` is declared on Newsletter and Article and no lens implements it (registered lenses: focus, skim, reels, coverage, teleprompter, preview); `previewLenses` is read nowhere | none |
| Export | email HTML and plain text ship (`packages/core/src/export.ts`) | none |
| Video-only tools gated off these formats | ADR 0081 (the packet) done; ADR 0149 phase 2b pieces 1 and 2 done; pieces 3 and 4 (clocks, four lenses, pronunciation, tree rows) not built | not applicable |

So neither cluster is grounded. The Creator Cluster's written formats are researched
(Newsletter and Thread well, Article thinly); the Copywriting family is researched only
in the archive, pre-monorepo, with every claim tagged evidence or inference. Both start
the same way: one discovery-quality research pass, then one spec page the owner
approves, then units. The owner's answer decides which cluster that pass is for.

**Recommendation:** read "the copywriters project types" as the Charter's three written
formats, in the road's order. They are what the destination text (NOW.md §1) names; their
formats, exports and most of their research exist; the Copywriting family needs two
unbuilt editor surfaces and a client/brand object, and its own archived plan puts it after
the Creator Cluster. Until ruled, the road stands as written.

**► DECIDED by the owner, 2026-09-03: the Copywriting family, first.** Recorded the same
day in NOW.md §3 and the roadmap's road (row 0); the written formats follow. The ADR lands
with the family's spec page, after the discovery pass
(`research/copywriting-deliverables-and-tools.md`).

### A18. The File menu's document-scope acts, and the multi-document model — the owner is questioning them (NEW, 2026-08-27)

The owner's live review (register issues 8–10) asked a product question underneath
three menu rows, and the 2026-08-27 naming survey settled only the words, not the model
(`reference/owner-feedback-grounding-2026-08-27.md` §T3;
`research/menu-ordering-and-command-names.md`, second pass §d–§f). The words are all
standard and stay (ADR 0134): "Add document" / "Add document from Script" is Google
Docs' own blank-vs-from-template sibling pair, "Duplicate" is Notion/Apple's own word
for a document-level act, "Move to" is the universal verb. **What the survey cannot
settle is the model half, and that is the owner's decision:**

- **Should a project carry companion documents at all?** The owner: "shouldn't the
  project be like a one unit and doesn't have extra documents." The shipped model is
  ADR 0029 (one project = one video's job, exactly ONE Script) with ADR 0037's
  many-documents build on top. Load-bearing dependents if the answer narrows: promoting
  a marked Short CREATES a Short document (ADR 0037), and Add-document-from-Script
  derives companion documents with provenance (ADR 0037/0038) — neither survives a
  strict one-document model unchanged.
- **Do Duplicate and Move to earn their place in that model?** The owner read Duplicate
  as project-level and called Move to unnecessary. The survey's corroborating (not
  conclusive) finding: in the closest closed-unit precedent, Obsidian ships NO built-in
  cross-vault move at all — users ask for it as a third-party plugin. Against that: the
  studio's shipped Move to has real dependency checking and Undo behind it (ADR 0016,
  ADR 0049 §2), which the Obsidian gap lacks, and Duplicate is greyed at the format
  limit (ADR 0029 addendum A2f), so neither is dead weight today.

This is the evidence, not a recommendation — the answer decides the menu, not the other
way around (register issue 8's own framing). Until ruled, all three rows stay as
shipped.

**► DECIDED by the owner, 2026-08-27 — built the same day as ADR 0135 (the answer's
home).** The ruling: a project holds the script and the documents RELATED to it, and a
Short is related BOTH ways — derived from the script (promotion, untouched) AND added
from scratch (an original Short planned alongside the episode and shot with the video —
related by production, not derivation). Built as: from-scratch creation became per-Format
pack DATA (`standaloneCreation`, only the Short declares it); the generic
"Add document ▸ <any format>" list is gone and the one surviving row is the direct
"Add a Short"; **Duplicate and Move to are CUT — the acts, every route** (rows, ⌘D, the
tree right-click, the palette, the provider functions), with the deletions on record in
the ADR. Existing projects holding any document mix keep opening, editing and exporting
forever — only creation routes changed. ADR 0029/0037 stand, refined not reversed.

### A14. The app icon is a provisional letterform — the real identity mark is an owner decision (NEW, 2026-08-26)

The data-safety phase (ADR 0111) made the studio installable as a PWA, which requires
real icon files. No mark of any kind existed in the repo, so ADR 0113 shipped a
deliberately plain PLACEHOLDER transcribed from already-shipped identity only: the
title's initial "K" in Fraunces 600 (the shipped display face) in ink `#1C1B1A` on
paper `#F6F3EC` (the Warraq tokens) — the letter-mark convention, chosen so nothing
about the app's identity was invented. It works, installs, and reads serious — but it
is a stand-in, not a designed mark. **Owner decision needed:** keep the letterform, or
commission/design a real identity mark (which then replaces four PNGs in
`apps/studio/public/` and nothing else — the manifest points at fixed filenames).
Related: ADR 0113 also notes `short_name: "Katib"` is a technical home-screen label,
not a branding decision — the name-collision question (assessment §8 item 2) is still
open and separate.

**► 2026-08-28 — the owner supplied the CONCEPT.** A fused bilingual glyph: the
Arabic ك (kaf) and the Latin K sharing one structure — "one form, two scripts,"
neither language secondary (the kaf supplies the gesture/bowl, the K the spine).
This narrows `reference/visual-identity-concepts-2026-08-27.md` to a B+C blend and
supersedes its five-way fork: the direction is chosen; what remains is EXECUTION.
The owner had ChatGPT draw a concept board and rejected the execution ("it didn't
do it well"); a Claude Design pass is the next step. The board also carried the
Arabic name **استديو الكاتب** labelled "owner-confirmed" — that label is the
board's own claim, NOT yet confirmed by the owner in this repo's record; §A15's
naming question stays open until the owner says it plainly.

**► 2026-08-29 — the owner CONFIRMED the Arabic name in this repo's record.** Asked
directly, the owner confirmed **استديو الكاتب** as the studio's Arabic name and ruled
the "Katib" Mac App Store collision moot for the identity (§A15). The identity
EXECUTION is deferred by the owner's own choice ("name yes, canvas later") — the fused
kaf/K concept and the drafted Claude Design canvas brief wait for a later "go." So the
DIRECTION and the NAME are both settled; only the drawing remains.

**► 2026-08-31 — CLOSED. The owner delivered the drawing.** The finished identity
package (release 1.2, the fused kaf/K symbol with wordmarks, lockups and platform
templates) arrived with the instruction "see where they should be used and don't
patch." It was verified value-by-value against the studio's shipped palette and type
system BEFORE application and passed exactly
(`reference/identity-application-grounding-2026-08-31.md` §1). The masters live at
`brand/identity/` with provenance; the owning record for the delivery and every
application surface is **ADR 0152**. This row is done.

## C. Answered — kept briefly so a closed question is not reopened

- **A19 — the teaser in the hand-off packet** — DECIDED YES by the owner 2026-08-28
  (register row 58) and BUILT the same day (ADR 0144 addendum, `f10e665`): the frame
  corrected to the Community post's own 1:1, the packet item + serializer + round-trip
  test landed together. Full history in the ADR.
- **A16 — the crash "clear local data" escape hatch** — RULED NO by the owner
  2026-08-28 (register row 61). Not built; Reload + the durable save + the per-edit
  crash backup remain the whole story. Revisit only if a real crash-loop is ever hit
  (ADR 0128's posture stands).

- **The Hand-off packet's localization filename call (ASCII-slug default vs. Arabic)** —
  named as remaining/open in `HANDOFF.md`'s ★ block after ADR 0104 (which left it
  untouched) and in ADR 0104's own "what remains" prose, though it was never logged as
  its own numbered row here. **DECIDED 2026-08-23 (owner directive, ADR 0107): bilingual**
  — Arabic term first, then a hyphen, then the English word
  (`قائمة-اللقطات-shot-list.csv`), for an Arabic delivery only; English deliveries stay the
  plain ASCII names ADR 0030/0086 always produced. Overrides the ASCII-only entry-name
  rule those two ADRs shipped — recorded as the owner's own decision, not a reversion of
  it. Full record: ADR 0107.
- **A4 — the two Material fields, Direct quotation and Rights** — decided 2026-08-21 (CUT
  BOTH) and BUILT 2026-08-23 (ADR 0077), Phase 5's first step. Both fields removed from
  `MaterialItem`/`DocumentSeedContent`/`ProjectTypeSeedContent`. The ADR 0052 quote-card
  "pull the source's exact words" button was RE-POINTED, not removed, per the P5 grounding's
  own finding: it now reads the passage link's own captured quote
  (`MaterialPassageLink.material.quote`, set once by "Link selection") instead of the cut
  `Material.quotation` field — the same words "In this source" already showed. Same button
  copy, same three-state shape (`available`/`no-quotation`/`no-link`). `.ktb` tolerant-reads
  a pre-A4 material with the two keys dropped. `publish.internal.research` no longer prints
  a "Direct quotation:"/"Rights:" line or the rights caveat, so `PUBLISH_BUILDER_REVISION`
  moved `2026-08-22c` → `2026-08-23`. Three `FR-U###` rows (`FR-U166`, `FR-U250`,
  `FR-U251`) move to `cut/out-of-scope`, citing ADR 0077. Full record in ADR 0077.
- **A7 — Preview lens UX v2, the three pending calls** — all decided by the owner and BUILT
  2026-08-22 (ADR 0076, branch `preview-v2`). **The default frame:** Talking-head, but AUTO
  with a manual override — the frame follows each section's own `ShotRow.footageType` as the
  clock plays (new `frameCutList`/`activeFrameKindAt`, mirroring the camera cuts), falling
  back to `Format.defaultFrameKind` (Talking head), with a gear `Frame` `<select>` that pins
  the whole preview to one type. **The size set:** FOUR named steps, Small/Medium/Theater/Full
  — Small/Medium/Theater one `ChipRadioGroup` (a CSS stage-size swap), Full its own bar icon
  calling the real Fullscreen API. **Captions placement:** stays on the bar (YouTube's own
  split). The clear-to-build items shipped too: the "Open in the script" bar button is gone
  (the `.pv-cue` label is the jump link), a flat settings gear, the subtitle-language
  `<select>`, and `Format.aspectRatio` DATA so a 9:16 Short previews vertical. Full record in
  ADR 0076; the honest limits (chosen Small/Medium pixel budgets, unchanged within-section
  timing granularity) are named there.
- **A5 — the two per-short label collisions** — both renamed and built 2026-08-21 (ADR
  0059 addendum). Per-short **"Caption" → "Description"** (YouTube Shorts' own word for the
  post text; kills the clash with the Captions subtitle deliverable) and **"Hook" →
  "Opening line"** (a line of the short's script; kills the clash with the Video-script
  Hook section role). Label-only: the `hook`/`caption` field keys, classes and the
  handed-off CSV columns never moved — the exported `shorts.csv` and its publish-recipe
  manifest note still read "Hook"/"Caption" as a named Batch-B divergence (the studio's UI
  reads the new words). No vocabulary row needed ("Description" reuses the video-Packaging
  meaning, like "Title"). Full record in the ADR 0059 addendum.
- **A2d — File ▸ Close printed a dead ⌘W** — closed 2026-08-21 (ADR 0061). The owner's call:
  the dead ⌘W is dropped (Close shows no shortcut, stays reachable from the menu), and a
  **forbidden-key guard** now sits beside F5's duplicate-shortcut check in
  `shortcuts.test.ts` — no command may advertise `Mod`(+`Shift`)+W/T/N (the browser's
  un-dispatchable tab/window chords; `Option` lifts the ban). **Preferences ⌘, is kept**
  (contested, not dead), and the guard asserts it passes. Full record in ADR 0061.
- **A2e — a one-Script project's tree qualifiers** — decided and built 2026-08-21 (ADR 0063).
  The owner accepted the recommendation: **keep the "Documents" group always** (a structural
  container, already how the model behaved), and **show a document's format badge only when the
  project spans ≥2 distinct formats** (a qualifier tells nothing apart with one format). One
  line in `projectTreeModel.ts`; the format is still stated in the Inspector's Document card and
  the status bar (ADR 0013). The persistent-icon alternative was offered by the corpus and not
  taken. Fresh-tab verified: a one-Script project reads `Documents ▸ Script` with no badge. Full
  record in ADR 0063.
- **A3 — the dock-clearing mode's name** — decided 2026-08-21 (owner, "go with all five"):
  the name is **"Minimal"** (Ulysses' own shipped name for exactly this chrome-hiding job;
  "Focus" was unavailable — it is already the paragraph dimmer). **Records-only** — the mode
  itself is UNBUILT (C-048), so nothing is reserved yet; when the mode is built it must add a
  `Minimal` row to `apps/studio/src/app/vocabulary.test.ts` (ADR 0039). The choice is recorded
  in the corpus at `research/focus-and-distraction-free-modes.md` (the five-candidate survey).
- **B9 — the anchored shot list's two deferred halves** — both closed 2026-08-21. The
  canvas voice by ADR 0054 (the dashed `--w-chart-3` rung, the View ▸ Marks row,
  detached-draws-nothing, the click-through). Per-passage delivery by ADR 0058 (the
  trade's per-row grain restored to `ShotRow` with a read-time fold, the gutter marker
  moved to each passage's own line, the empty groups dead, `FR-U264`'s text true
  again). What ADR 0058 left open is B11 above.
- **B7f — three copies of "reveal a Properties row"** — closed 2026-08-21 (ADR 0054):
  the fourth caller arrived (the comment/source-link click reveals), which was the row's
  own stated trigger, and one `revealInProperties` now carries all four with the three
  originals' behavior preserved.

- **C-019 and C-020 needed a home.** The owner gave them one in F4 on 2026-08-20; both
  closed as not-a-defect (ADR 0047 §6).
- **Should F4 be built as re-scoped, or re-cut?** Built as re-scoped, on the owner's word,
  2026-08-20.
- **The project type's label — "YouTube" or "YouTube video"?** Settled by the studio's own
  law, not by taste (2026-08-20): bare "YouTube" already means the Packaging DESTINATION,
  ADR 0039 refuses a second meaning, no surveyed tool ships a bare-platform project type,
  and Google's rule wants the adjective. Shipped as **"YouTube video"** (ADR 0049 §4), with
  the `youtube` vocabulary row enforcing the split. If the owner still wants the bare word,
  the collision has to be resolved first — that is the table doing its job.
- **B7b — the Materials pane below the fold at a narrow stage** — closed by F6 (ADR 0050,
  2026-08-20) by the first of its own two named options: the narrow stage now **stacks as a
  column** (pane capped at 60% of the stage, `flex-wrap` retired), so the pane can no longer
  land below the viewport. The bug was wider than the row said — every project at a narrow
  stage, not just the 1280px two-docks case.
- **A2f — `File ▸ Duplicate` breached the one-Script rule** — closed 2026-08-20 by
  enforcing the rule ADR 0029 already made at the surface N3 missed. Duplicate now greys
  when the open document's Format is at its project's limit, reading the same
  `formatsAtLimit` seam Add-document and Move-to read (against a new `formatId` companion
  on the command context) and showing the Add row's own sentence; every route to it — menu,
  ⌘D, palette, tree right-click — runs the guarded registry command. Recorded in the
  **ADR 0029 addendum**; proved by `oneScript.test.ts`. The stray documents on disk are
  the owner's to delete. No new decision was needed.
- **A2b — should strikethrough become a sixth formatting mark?** — answered **yes** and
  shipped 2026-08-20 (ADR 0035 addendum), the third build of the de-personalization pass.
  The original ADR 0035 excluded it on the studio's own reading ("struck = cut"); the pass's
  design-for-the-standard rule surfaced that a Cut REMOVES words while a strikethrough mark
  removes nothing (the struck words stay counted, clocked and spoken), so the two are
  different operations — and every surveyed editor, including the genre peer Final Draft,
  ships strikethrough as an ordinary mark. It is a value-less span like B/I/U, rendered as
  the semantic `<s>`. **Its keyboard shortcut is now decided too** — the owner chose **⌘⇧X**
  (`Mod+Shift+X`, the majority chord in the modern web-editor cohort) and it is wired
  (2026-08-21, ADR 0062), checked against both the one-key-one-command guard and the A2d
  forbidden-key guard. A2b is fully closed.
- **The Phase 5 questions** — the action is named **Hand off**; no-break spaces in pasted
  writing are deferred without their own ADR; one project = one video's job with exactly
  one Script (D1, ADR 0029). All three settled; see `NOW.md`.

### Moved from §A/§B on 2026-08-24 (records reconciliation, ADR 0109 addendum)

These rows were fully resolved but still sitting in the open queues; each keeps its own text and evidence.

### A9. P7 — does a pause/breath mark inject real clock silence? (NEW, 2026-08-23)

The time-model root fix (ADR 0078) shipped Phase 7's foundation. Building **P7 Feature C**
(delivery/breath/emphasis/cue marks) needs one owner call the grounding surfaced: **does a
pause/breath mark inject real silence into the clock — like a Held beat, becoming a timed
interval — or is it display-only on the teleprompter?** This decides whether the pause mark is a
point-with-duration or pure decoration. Gates P7 Feature C only. Raise before P7 starts.

**RESOLVED — display-only, no clock injection (2026-08-23, ADR 0091 piece 2).** Built
per the corpus's own recommendation (the grounding's medium-high-confidence default,
`reference/p7-grounding-2026-08-23.md` §A9): a breath mark touches none of `preview.ts`'s
clock derivation, `previewChapters`/`derivedChapters`, or `targets.ts`'s word-budget
arithmetic. If this reads wrong to the owner, it is a small, isolated reversal — the
mark's whole model (`packages/core/src/breathMarks.ts`) carries no duration field to
retrofit one onto.

### B7d. The File menu is taller than a 720px viewport, and cannot scroll — ALREADY FIXED (ADR 0096); this row was stale

**RESOLVED — the fix already shipped; this row was never updated.** Verified at HEAD `fb0f9b3`
(2026-08-23): `menubar.css`'s `.ed-menu-drop` carries `max-block-size: calc(100vh - 16px)`
and `overflow-y: auto` (lines 84–85), and `MenuBar.tsx` calls `scrollIntoView({ block:
'nearest' })` on the roving keyboard focus — **exactly this row's own "to close it."** It
landed in **ADR 0096** (P10 chrome honesty, commit `b5d0fe7`, "File-menu scroll"), and this
entry simply was not moved when it did. No code action; kept here as a record of the stale
finding until it is moved to §C. The original finding, for provenance:

At 1280×720 the File dropdown measures 773px: clamped to the top it covers the menu bar
including its own trigger, `Preferences… ⌘,` renders entirely below the fold and
`Close ⌘W` is clipped — and the drop has no `max-block-size` and no scroll, so nothing
below the fold is reachable by mouse at that height. Pre-existing (19 rows at the prior
HEAD, 18 now — ADR 0049 made it slightly better, not worse). Every OS menu scrolls when
it exceeds the screen; this one needs that behaviour, which is a `MenuBar`/portal change
with its own keyboard implications (scroll-into-view for the roving focus), so it is not
patched in passing. **To close it:** give the portalled drop a viewport-bounded
`max-block-size` and overflow scrolling with focused-row reveal, in its own pass.
**Re-measured by F6's acceptance walkthrough (2026-08-20), and F6 made it slightly
worse, honestly recorded:** the File menu is now **791px** (+18px from step 7's two new
separators; `Close` and `Preferences…` both entirely below a 720px fold), and the View
menu is **785px** — F6's own `view.back` row plus its separator (47px) is what pushed
"Save current layout" off-screen at 720p. Keyboard consequence measured: `End` focuses a
row no pointer can reach and no scroll exists. The urgency of this row went up.

### B7i. "Open" on a zero-document project — NOT a no-op at HEAD; the finding was the harness's toast blindness

**RESOLVED — the code already says something; F6's "says nothing" was almost certainly a
harness artifact.** Verified at HEAD `fb0f9b3` (2026-08-23): `openProject`
(`StudioProvider.tsx:2301`) reads `documentsInProjectOrder(projectId)[0]`, and when there
is none it `setNotice(infoNotice('That project has no documents yet. Add one to start
writing.'))` and returns — a plain spoken reason, not a silent no-op. This has been the
behaviour since Phase 1 (`0969ee0`, 8 days ago), which PREDATES F6's finding — so F6's
"does nothing and says nothing" is the exact toast-auto-dismiss blindness HANDOFF constraint
7 records (a short-lived notice is gone before the browser pane observes it), not a real
defect. The "say why" resolution the row itself offered is already how it behaves, done as
the front door's own info notice rather than a greyed button. No code action; kept here
until moved to §C. Original finding, for provenance:

In the Library, `Open` on a blank project with no documents does nothing and says
nothing (positive control: the identical click on a one-document project opened it).
Exactly the control-does-nothing family F4/F6 exist to close, but it lives in ADR
0049's front-door code, not F6's scope. **To close it:** open the project to its empty
state (or grey the button with the reason), decided against the front-door research.

### B11. The packet ships a headed, row-less shot-list CSV for an unmarked script — ADR 0058

**► CLOSED 2026-08-23 (ADR 0105), by Batch B's own choice (option (a)):** the shot-list
CSV/HTML now ship only when the script has real shot ROWS (`shotListRows(...).length > 0`),
so an unmarked video script omits the files entirely rather than handing over an empty,
headed CSV. `PUBLISH_BUILDER_REVISION` bumped `2026-08-23k` → `2026-08-23l`.

The publish recipe's "shot list ships whenever the script has sections" gate survives
ADR 0058, but its recorded reason (one row per section, so always a real list) died
with the per-row grain — an unmarked script now hands off an empty-but-headed CSV, the
exact "empty file ambiguity" the surrounding comment warns about. The comment was
corrected to the truth; the behavior was left as shipped. **To close it:** decide in
Batch B's packet-revision pass whether the packet omits the file when no rows exist —
a packet decision with a builder-revision bump, not a patch.

### B10. The Hand off packet has no per-language caption files yet — ADR 0053 — CLOSED (ADR 0106)

Captions per language (de-personalization #6) ship on the Captions deliverable, with a
language switcher and a per-language download. The **Hand off packet** does not carry them:
its recipe is a static registry of serializers keyed by artifact id, so a folder of N
per-language caption files needs dynamic per-translation file generation — a
`PUBLISH_BUILDER_REVISION` change, exactly the packet-revision shape #3's deferred
shorts-CSV column has. The old `05-transcripts/` folder was removed, not replaced, so a
translation reaches a recipient today only through the in-app per-language caption download.

**Closed 2026-08-23 (ADR 0106):** a new `publishItemsForArchive` expands the ticked
`captions` item with one `publish.deliverables.captions#<translation.id>` file per
translation, dynamically, at archive-build time; `buildPublishRegistry`'s serializer
lookup resolves each one through the already-shipped `translationCaptionsText`.
`selectedPublishItems` itself stays unchanged (its other callers — the preflight report,
the size/file-count preview — must not gain a runtime-variable file count as a side
effect). `PUBLISH_BUILDER_REVISION` → `2026-08-23m`; byte-identical for a project with no
translations.

---

### B2. A passage link cannot point at a Direct quotation (C-073) — ADR 0047 §7

_MOOT since 2026-08-24: ADR 0077 cut the `Direct quotation` field this row wants to point a passage link at — the question has nothing left to attach to. Recorded here rather than deleted, per this file's own rule._

`MaterialRangeAnchor` carries offsets into `material.body` and **has no field naming which
of a material's strings it means**. So the Direct quotation field is structurally
incapable of arming "Link selection", and wiring an `onSelect` there would produce a link
pointing into the body at the quotation's offsets — silently wrong. F4 made the control
honest instead: the greyed command names which text to select, and the field says so
beside itself.

**To close it:** a data-model change (a field on the anchor saying which string it means,
and migration for existing links), which needs its own ADR.

## The live file's own reconciliation notes, moved 2026-09-04

Two dated paragraphs stood at the head of the live file. Every row they name is answered
and already below, so they were history sitting in the space §A needed (ADR 0168). Verbatim:

_Last reconciled: **2026-08-21**, after **all Phase-1 owner-decisions were settled** (the owner ruled on every pending row): the DECIDED label-only Tier-1 rows are **built** — **A5** (per-short label renames, ADR 0059 addendum), **A2d** (dead-⌘W drop + forbidden-key guard, ADR 0061), **A2b** (strikethrough ⌘⇧X, ADR 0062) and **A3** (the "Minimal" mode name, records-only) — all in §C. **A2e** is also now **built** (ADR 0063 — keep the "Documents" group, show the "Video script" badge only when the project spans ≥2 formats; in §C). **A4** is also now **built** (2026-08-23, ADR 0077 — CUT BOTH Material fields, Phase 5's first step; in §C). The remaining rows are **DECIDED, pending build in their phase**: **§A6** (all seven ruled: C-072 add a Chapter role → Phase 9; C-083 runtime line only → Phase 8; C-059/C-080/C-084/C-086/C-069/C-088 keep as-is — no build). Every ► line says whether a row is DECIDED-built, DECIDED-pending-build, or still open. No Phase-1 row is waiting on the owner. Earlier the same day: the F7–F11 reconciliation (phased-plan Phase 2) added **§A6** — seven owner-decisions it surfaced, not defects. Earlier the same day: the shorts regrouping shipped (ADR 0059 — the Shorts export view now presents its four per-short fields as their true 3+1 shape; adds A5 above — the two per-short label collisions, raised as owner rename decisions). Earlier: the de-personalization pass's #6 captions-per-language / transcript-cut shipped (ADR 0053, superseding ADR 0036 §3; adds B10 below — the deferred per-language packet files). Earlier the same day: #5 quote card → an outside voice pinned by position (ADR 0052, superseding ADR 0032; opened or closed nothing here). Earlier: #4 shot-list → anchored passages (ADR 0025 addendum; adds B9 below), #3 estimated position (ADR 0051; opened or closed nothing here), strikethrough as the sixth mark (ADR 0035 addendum, which closed A2b — see §C), the colour-picker grid (ADR 0048 addendum) and the timing-pace fix (ADR 0042 addendum)._

_Reconciled 2026-08-24 (records pass, ADR 0109 addendum): the fully-resolved rows A9, B7d, B7i, B10, B11 moved to §C, and B2 moved there as MOOT (ADR 0077 cut the field it depends on); C-072's role half is marked shipped (ADR 0097). §A12 (verify the first-pass Arabic strings) was added the same day._
---

## Answered §B rows, moved 2026-09-04
## Answered §A rows, moved 2026-09-03 (second move)

### A8. Teleprompter view options — BUILT 2026-08-23 (ADR 0083). Three follow-ups tracked below.

The previously-dropped options are now restated. The owner's words: **the teleprompter should
have options "like Elgato" — change the SIZE, the VIEW, the SPEED, and the like — "not
necessarily all the option, just enough, or all the high-ROI that fits the studio."** So: a
curated, high-ROI subset of teleprompter view controls modelled on Elgato Prompter, not a
kitchen sink.

Recorded here so it cannot drop again (the prior loss was the exact drop-failure this file
exists to stop). **Baseline the lens already has (N7, ADR 0035/0036):** text SIZE steps at
48 / 60 / 72pt, playback at the labelled speaking clock, a `ch`-based measure — and explicitly
**no mirror mode**, no manual scroll-speed control. So the likely additions are a **mirror/flip
VIEW** (absent today) and an adjustable **SPEED**, with size already partly covered.

**Grounded (2026-08-23, `reference/teleprompter-options-grounding-2026-08-23.md`, corpus
`research/teleprompter-apps-and-view-controls.md`).** Four real apps checked (Elgato Prompter,
PromptSmart, Parrot, Teleprompter Pro). Findings:
- **Size** — already covered (48/60/72pt); no 4th step warranted. **Superseded 2026-08-23
  (research, ADR 0084):** a follow-up DISCOVERY pass focused only on font-size controls
  (`research/shot-type-depiction-and-prompter-font-size.md`, Q2) found every real
  prompter app ships a CONTINUOUS size control (a slider or a ± stepper), never a closed
  named set — this call was too narrow. Built as a `− 48 pt +` stepper, 24–120pt, in
  ADR 0084.
- **Speed** — BUILD it, as a bounded practice **multiplier** (e.g. 0.75×/1×/1.25×/1.5×) over the
  honest speaking clock, NOT a raw number (a second absolute "speed" would fight the measured
  pace — the "two clocks disagree" failure ADR 0015 exists to prevent). Same shape as YouTube's
  named playback-speed steps, already shipped one lens over.
- **Mirror/"view"** — the grounding recommends **NOT building it**: all four apps tie mirror
  solely to physical beam-splitter/glass-rig hardware, and the studio *already* deliberately
  excluded mirror mode (code `TeleprompterLens.tsx:34-36`, ADR 0036, a published Help entry). This
  is a real tension with the owner's Elgato analogy — flagged, not silently resolved.

**► BUILT 2026-08-23 (ADR 0083).** The owner chose "recommend and do," and an OPEN discovery pass
(14 real apps, not the narrow first pass's 5) found a whole class of standard reading aids the
first pass missed — so **12 of 13** features shipped: speed multiplier, cue line, focus/dim,
countdown, live clocks, keyboard control, auto-hide, **mirror/flip** (the owner decided it IN with
the evidence in hand — ADR 0036 amended, not reverted), line spacing, column width, reading theme,
alignment, section jump. Browser-verified (gear, mirror flip, live clocks, section jump, cue line).
**Three follow-ups, tracked not dropped:** (a) the **accessibility font** (OpenDyslexic/Lexend) is
DEFERRED — needs a font-vendoring pass (`tools/fetch-fonts.sh` needs network + a path fix to
`apps/studio/public/fonts`); (b) the **gear menu clips** against the navigator at narrow width — a
small positioning fix; (c) confirm the **reading-theme default = Dark** (prompter standard, ADR
0083 §12a) rather than the app's light paper look.
## Answered §B rows, moved 2026-09-03

_Both rows carry their own ► CLOSED line naming the ADR that answered them, so they met
§C's test and left the live file when its byte guard next bound (ADR 0154 rule 5). Verbatim
as they stood._

### B3. "Lock draft" commits on Enter — unverified in this environment — ADR 0047 §7

**► CLOSED 2026-08-26 (ADR 0126).** The one real Enter this row asked for was pressed —
by the real-browser suite, in Chromium AND Firefox AND WebKit: Enter in the Lock-draft
field performs HTML implicit submission and the named draft appears, now pinned per-run
by `apps/studio/e2e/keyboard.spec.ts`. Original finding kept below for provenance.

"Lock draft" is a real `<form>` with a real `type="submit"` button, which is HTML's own
implicit submission. **This project's browser harness cannot perform implicit submission
at all** — established with a positive control: a bare `<form><input></form>` AND a form
with a real submit button both record ZERO `submit` events on a synthetic Enter. jsdom
cannot either. The structural conditions the spec attaches implicit submission to are
pinned by tests instead.

**To close it:** press Enter in that field on a real keyboard, once. This is the single
smallest open item in the studio and it wants a human.

### B7c. The session-recovery banner overlays the formatting toolbar — pre-existing banner, new occupant beneath it

`.ed-banner` (z-index 20) draws over the top of the manuscript pane; since F5 the first
thing under it is the formatting toolbar, fully covered while the banner shows. The banner
is dismissible, so nothing is unreachable for long, but a notice that hides a control
surface it is not about needs its own small design decision (push-down versus overlay).
Not decided in passing during F5.

**Owner-confirmed 2026-08-27:** the owner flagged this bar directly — it covers the
toolbar and does not look like anything a real app ships. The direction is now set:
ground the real form (push-down, not overlay — verify against the actual recovery-bar
precedents before building) and fix. Queued as follow-up issue 40 in
[`reference/owner-feedback-2026-08-27.md`](reference/owner-feedback-2026-08-27.md).

**► CLOSED, 2026-08-27 (G20,
[`reference/build-wave-grounding-2026-08-27.md`](reference/build-wave-grounding-2026-08-27.md)
§G20).** Built per the survey against Word/Excel's AutoRecover yellow bar and Chrome's
restore infobar — both reserve the notice its own slot BELOW the toolbar in normal flow,
never an overlay on top of it. `.ed-banner` is now that reserved slot: `ProseCanvas.tsx`
renders it as a normal-flow row directly below `FormattingToolbar` and above the find bar
and manuscript body, so the toolbar (and the project bar, Navigator, Properties above it)
never moves and is never covered — only the find bar and the writing shift when the banner
mounts or unmounts. This does not reopen C-021 (ADR 0041 rule 7's original push-down bug,
where the WHOLE body shifted): the toolbar's own position is unaffected either way. Pinned
by `editorBanner.test.ts` (CSS mechanism) and `e2e/recoveryBanner.spec.ts` (real-Chromium
proof, verified to fail against the pre-fix overlay as a positive control). Dated addendum
in ADR 0041. Owner register row 40 stamped FIXED.

### B7e. The `▸` path separator has no published backing — found by F6 step 8's research

**CLOSED for the label-only pass, 2026-08-23 (ADR 0108).** Every RENDERED writer-facing
`▸` path separator across the studio (62 occurrences, 11 files — the command palette's
computed path, Preferences prose and Shortcuts rows, Help content, greyed "why this is
disabled" reasons, Deliverables notices, the runtime-target pointer, and two surfaces
found beyond this row's own named list: the tutorial project's own seeded script text
and one Hand-off screen reason) now reads `>` spaced and unbolded, the form Microsoft,
Google and Apple all independently specify. Code comments and test labels using `▸` as
internal shorthand were left untouched on purpose, and so was `MenuBar.tsx`'s submenu
disclosure chevron (confirmed a chevron, not a path separator).

**Still open — the one thing this pass deliberately did not build:** Google's
accessible form, `<span aria-label="and then">></span>`, so a screen reader does not
read "Menu > Go To > Folders" as "Menu Go To Folders" (Microsoft's own named risk). That
is a rendering refactor, not a label change, and needs its own unit.
**► CLOSED 2026-08-27 (ADR 0147).** The accessible form is built:
`shared/PathSeparator.tsx` renders Google's exact span, six render sites adopt it
(49 of ADR 0108's 62 occurrences — Help, Preferences prose and Shortcuts headings,
notices, the runtime-target pointer, the tree's empty rows, the Hand-off reasons),
and a new `patterns.test.ts` row fails a twelfth hand-rolled copy. Proven in all
three real engines with the raw-`>` positive control kept in
`e2e/pathSeparator.spec.ts`. The named exclusions (the palette's `role="listbox"`
composite — a named span there is an axe-critical invalid child, measured; the
landmark `aria-label`; the tutorial's own document text) are in the ADR with their
reasons.

**A related finding, flagged not fixed:** an Arabic string
(`packages/packs/src/publishRecipeVocab.ts:176`) uses a different, RTL-mirrored glyph
(`◀`) for the identical job. No source read for ADR 0108 addresses RTL/Arabic breadcrumb
convention, so it was left alone rather than guessed at, and spawned as its own research
task. **The research is DONE (2026-08-24,
[`research/rtl-path-separator-conventions.md`](research/rtl-path-separator-conventions.md)):
the plain `>` is a registered Unicode Bidi_Mirrored character (UAX #9 L4) and flips
itself automatically inside RTL-resolved text — confirmed from the primary source, an
original screenshotted browser test, and Microsoft's own Arabic support prose, which
writes paths as literal `>`. The hand-mirrored `◀` solves by hand what `>` already does
alone. The one-line string fix is a separate small unit, still not made here.**
**► The string fix landed 2026-08-27 (ADR 0147):** the Arabic reason now uses the
plain spaced `>`, matching its English sibling exactly, pinned by a
`PublishView.test.tsx` assertion. Its stale WORDING stays with the §A12 Arabic
sitting (register found-item F8).

_(B7f — the three reveal copies — closed 2026-08-21 by ADR 0054: the fourth caller
arrived exactly as the row predicted, and `revealInProperties` now carries all four.
See §C.)_

## Answered §B rows, moved 2026-09-04

_Moved here while merging PR #42 and PR #57, each of which added a §B row of its own and
took the file past its 32,000-byte budget. The rule is to archive answered rows rather than
thin the writing (CLAUDE.md, ADR 0168); these two were answered by work that has since
landed on main, and their text below is verbatim._

### B21. One thing the per-format scope pass left open, and its exact dependency — ADR 0169 (NEW, 2026-09-04)

ADR 0169 closed the owner's report that "the newsletter and thread are treated like the
script": a capability now declares what it needs and a Format declares what it is. One
thing is left, and it is left because another branch owns the line.

- **`deliverableSetIds` still points all five Formats at `publish.long-video`**
  (`packages/packs/src/formats.ts`). ADR 0169 filters what a document is OFFERED; the SET
  a Format declares is a different fact, and the three written Formats' lines are rewritten
  by the Campaign branch (ADR 0158, PR #3), while roadmap row 5's guard is what makes a
  Format declaring a set it cannot produce fail the suite. **Depends on:** PR #3 landing,
  then row 5. Touching it here would collide with #3 for no gain — the leak the owner
  reported is closed either way, because nothing reads `deliverableSetIds` to decide what a
  document is offered.

**Three things this row used to carry, now closed rather than parked** (2026-09-04, same
unit, second pass):

- The **Shortcuts page** listing format-bound commands on every Format is **not a leak**.
  Its own words are "Every key the studio claims, read from the same list the menus are
  built from" — it is a global keyboard reference reached from Preferences, not a
  document-scoped surface, and a writer looking up what a key does should find the answer
  whichever document is open. The document-scoped surface is the **command palette**, and
  it already filters on `commandEnabled` (`CommandPalette.tsx:67`), so ADR 0169's gates
  close it with no further change. Menus grey with a reason, per ADR 0013.
- **`clockTempos` and `formatClockWpm` now key on `isSpokenSurface`**, not on
  `lengthUnit === 'run-min' || 'sec'`. The predicate moved to `types.ts` beside the
  `EditorSurface` enum it reads, and `publish.ts` re-exports it, so there is still one
  implementation and every existing import path resolves. A guard in `formatScope.test.ts`
  now fails the build if any Format makes the two spellings disagree — which caught three
  core test fixtures that called themselves read or spoken formats while declaring the
  opposite surface.
- **The `publish.packaging.*` serializers stay ungated, and that is now proven rather than
  asserted.** They are closed at the input: a Format declaring no `packagingProfileIds`
  has no Packaging node and no fields to fill, and `selectedPublishItems` drops any item
  that serializes to nothing, so a written document hands off no packaging file
  (`publish.test.ts`, with the positive control that a document carrying packaging still
  ships both files). Gating them instead would make a Format declare a set it cannot
  produce and fail roadmap row 5's guard.

_(B21 — closed 2026-09-04 by ADR 0158's own branch landing, PR #3: the row's one live
item said `deliverableSetIds` still points all five Formats at `publish.long-video`, and it
no longer does — the Newsletter, Thread and Article each name `['publish.long-video',
'publish.campaign']` at `packages/packs/src/formats.ts:257,334,394`, which is exactly the
line the row said another branch owned. What is left of the paragraph is roadmap row 5's
guard, which is a roadmap item and not this row's open work.)_

### B20. The Deliverables NODE list is per project type, not per Format (NEW, 2026-09-03)

ADR 0156 made the caption draft format-true in the hand-off packet and on the hand-off
page. The IN-APP **Captions node** is still offered for a Newsletter, Thread or Article
inside a video project, deliberately: node availability is declared per PROJECT TYPE (the
`nodes` list on `LONG_VIDEO_DELIVERABLES_PROFILE`, `packages/packs/src/
deliverableSpecs.ts:342`) and holds no per-Format condition to read, so hiding it means
either a hardcoded branch (forbidden) or a new pack field — the same question for the
Shot list and Shorts export nodes. ADR 0081 drew this boundary and ADR 0156 held it; the
reasoning is in ADR 0156's "What this does NOT change".

**To close:** one unit adding that condition to `DeliverableNodeSpec` as pack data, read
by `DeliverablesView` — the owner ruling first on what a writer sees when a node does not
apply (absent from the tree, or present and saying why).

_(B20 — closed 2026-09-04 by ADR 0169, PR #12: the row asked for one unit adding the
condition to `DeliverableNodeSpec` as pack data, read where the node list is built. That is
`requires?: readonly FormatRequirement[]` at `packages/packs/src/deliverableSpecs.ts:217`,
declared on the seven video-only nodes and read by `profile.nodes.filter((node) =>
formatMeets(format, node.requires))` at the same file's line 760.)_

## Answered §B text, moved 2026-09-04

Two rows had answered text inside them while the rest of the row stayed open, so what moved
is the answered text rather than the whole row. The live rows point here.

### From B13 (Four things the PDF/Word export left open ON PURPOSE — ADR 0143), item 3

Answered by ADR 0179, 2026-09-04: the import half shipped, and it needed no library —
`DecompressionStream` and `DOMParser` are already in the browser.

3. **DOCX IMPORT stays its own roadmap row.** Every source the corpus found addresses
   generating OOXML; none addresses parsing an arbitrary incoming `.docx` back into
   editable structure, and no browser-side library surfaced that claims to. Bundling it
   with a shipped export would hide a materially larger problem inside a finished one.

### From B6 (Accessibility guarding stops short in three named places — ADR 0046), two bullets

Both closed 2026-08-26 by the a11y-hardening phase. The row's third bullet — the
tree/menu/dialog/live-region `patterns.test.ts` rows — stays open on purpose and stays live.

- **No runtime accessibility testing** (`axe-core` / `jest-axe`). **► CLOSED 2026-08-26
  (ADR 0123 + addendum):** direct `axe.run()` calls run inside the per-commit `studio
  test` step across the dialog/menu/page surfaces, and full-page real-browser
  `AxeBuilder` scans (computed contrast included) run in the per-phase suite (ADR 0126);
  every verified-real violation was fixed.
- **No CSS accessibility linting.** **► CLOSED 2026-08-26 (ADR 0125), for the RTL/logical-
  property class specifically:** Stylelint's own built-in `property-layout-mappings` rule
  now enforces flow-relative CSS in the per-commit gate.

### From B14 (Two members of the inline-affordance family left unbuilt ON PURPOSE — ADR 0145), item 1

Closed 2026-08-28. The row's item 2 — the silent input-rule half of the family — stays open
on purpose and stays live.

1. **► CLOSED 2026-08-28: the owner overruled it on the corrected axis (register row
   51), and the build SHIPPED (ADR 0145 addendum)** — the same caret plugin, a second
   trigger character, the command registry as its contents, exactly the scope this row
   predicted. The original reasoning is kept below for provenance.
   **`/` was WEIGHED AND NOT TAKEN, and the owner may still overrule it.** The evidence
   is one-sided for a prose tool: every pure writing tool checked — Scrivener, Ulysses,
   iA Writer, Final Draft — ships neither trigger, and the one comparator that shares
   this studio's document shape, **Google Docs, ships `@` and has never shipped `/`**.
   `/` is a block-editor convention with no prose-tool precedent found anywhere. But the
   owner asked for "inline commands like notion" by name, and Notion is where `/` comes
   from, so this is recorded as a live choice rather than a settled one. **To close it:**
   the owner says yes or no. If yes, it is a small unit — the same plugin, a second
   trigger character, and the command registry rather than the sources as its contents.

## Answered §B rows and items, moved 2026-09-05

_Moved here while merging PR #45, which added a §B row of its own and took the file past
its 32,000-byte budget. The rule is to archive answered rows rather than thin the writing
(CLAUDE.md, ADR 0168); the text below is verbatim._

### B25. What ADR 0188 left when it moved the startup chunk — ADR 0188 (NEW, 2026-09-04)

ADR 0188 moved four surfaces out of what the studio downloads before a writer chooses
anything, and measured everything it did not move. Three things were left, each
deliberately. The first and the third are now closed; the second is still open.

**(1) The `.ktb` archive — ANSWERED by ADR 0190.** It was the largest occupant of the entry
chunk after that unit. Closed exactly as this row said to: `hasPendingKtbImport()` reads one
localStorage key before the `import()`, `backupFolderStore.ts` fetches the writer inside
`writeAndRotateBackup`, and the chunk has its own budget row and its line in the guard's
table. One thing this row did not see: `KtbFormatError` sharing a module with the reader
meant naming a bad file downloaded the whole format, which is where most of the 12.10 kB
was.

**(2) The tutorial project's seed — ANSWERED by ADR 0196.** Closed as this row said to,
in two chunks rather than one: the script became `packs/tutorialContent.ts` reached by a
new `loadContent()` on the seed, and `tutorialSeed.ts` is fetched inside the tutorial
branch. Two budget rows, two lines in the guard's table, 6.39 kB off the entry.

**(3) A window that loads on first open gives the keyboard back to the body** — CLOSED
2026-09-04 by ADR 0189. ADR 0188 measured it in Chromium: on a window's FIRST open, where
the chunk is fetched on the press, Escape left the keyboard on `BODY`, because the shell
goes `inert` for the modal in the render that opens it, which blurs the trigger to the body
before the window mounts and reads `document.activeElement`. ADR 0189 took the fix this row
named — the element to return to is captured when the window is REQUESTED, not when it
mounts — so Help and Preferences both return the keyboard on a first open. ADR 0197 then
made Preferences a chunk again, which is what that fix was for. Nothing is left here.

_(B25 — closed 2026-09-04: all three parts are answered on main. (1) by ADR 0190,
(2) by ADR 0196, (3) by ADR 0189, each named inside the row itself. Its own last
sentence, that Preferences can go back to being a chunk, is ADR 0197's unit and not
this row's remainder.)_

### From B17, item 1 (the inline layer's unit 1) — closed 2026-08-28

1. **The inline annotation ENTRY flow is unit 2, not built here** — filter to "Comment",
   press Tab, type the comment's words right in the line, Enter lifts them out into the
   record. It is the design's own part 1.2 and its own gated unit. **To close it:** build
   unit 2. **► CLOSED 2026-08-28 — unit 2 BUILT (ADR 0145 addendum 3)**, with
   its own honest limits recorded there; item 2 below still stands.

_(Closed by ADR 0145 addendum 3, which built unit 2. Items 2 and 3 of B17 are still
open and stay in the live file.)_

### From B22 (the 360 reconciliation) — the launch-runbook bullet, closed 2026-09-04

- **The launch-runbook tasks stay in the 360 folder.** The handles and the Facebook
  username's suspected typo, founder amplification, the `/links` page and platform
  verification spend are tasks rather than decisions about the studio, and that folder is
  reachable from `CLAUDE.md` through its own `INDEX.md`. **Closing it:** nothing. This is
  the line ADR 0181 draws, not an omission.

_(Its own "Closing it" is "nothing": ADR 0181 drew the line deliberately, so the bullet
records a decision rather than an open question. The other three bullets of B22 stay live.)_

## Four closed-item pointers, moved 2026-09-05

_Moved while merging the bilingual-pair unit (ADR 0203), which added an item to §B13 and
took the live file past its 32,000-byte budget again. Nothing new is archived here: the
four lines below are the POINTER stubs that stayed in the live file after each item's own
text had already been moved, above and on 2026-09-04. The text they point at is in this
same file — §B6's two bullets, §B13's item 3 and §B14's item 1 under "Answered §B text,
moved 2026-09-04", §B17's item 1 under "Answered §B rows and items, moved 2026-09-05".
Verbatim, and each survivor keeps the item number its citations elsewhere use._

From §B6, the first bullet:

- **Two of the three CLOSED 2026-08-26** (ADR 0123 + addendum, ADR 0125) — runtime
  accessibility testing and CSS accessibility linting. Both bullets are in
  `../reference/open-questions-archive-2026-09.md`.

From §B13, item 3 — the one renumbering this move makes. §B13's heading says "Four
things"; with item 3 gone it lists four again, so its two surviving items were renumbered
4→3 and the new ADR 0203 item took 4. `NOW.md`'s citation moved with them.

3. **DOCX import stayed its own roadmap row, and ANSWERED 2026-09-04 by ADR 0179** —
   the row's text is in `../reference/open-questions-archive-2026-09.md`.

From §B14, item 1:

1. **The `/` trigger — CLOSED 2026-08-28**: the owner overruled the recommendation on the
   corrected axis (register row 51) and the build SHIPPED (ADR 0145 addendum). The row's
   original reasoning is in `../reference/open-questions-archive-2026-09.md`.

From §B17, item 1 and the row's closing line:

1. **The inline annotation ENTRY flow — CLOSED 2026-08-28 by ADR 0145 addendum 3.**
   The row's text is in `../reference/open-questions-archive-2026-09.md`.

_(One item of this row is closed; its text is in the open-questions archive.)_

## Answered §A rows, moved 2026-09-11

_Answered by ADR 0223 §3 under the owner's standing "you recommend and continue" (ADR 0202 §3): item 1 out, item 4 in at the wording line, item 7 in as one brief field, item 11 to M15; the other seven need nothing now; the downloaded documents stay uncommitted. The owner overturns any line by a dated line in ADR 0223._

### A24. The copywriting discovery pass landed; eleven lines wait on the owner (NEW, 2026-09-06)

The pass part 6 asked for ran on 2026-09-06: five discovery entries (156 findings), the
atlas swept for copywriting (part 7, kept in full), and twenty-three real briefs and
hand-off documents catalogued. Part 5 §11 gathers what each finding adds, keyed to the
plan's sections, none ruled on. **What waits:** the eleven lines in part 7 §6.2 (originality
and AI detection; the real-screenshot preview against the frame rule; scores that exist
by law elsewhere; claim wording against its proof; Arabic character counting; rhetoric
per job kind; a performance fact in the next brief; the business edge; never one option
or only the best; the questionnaire or the call; the client-approved blueprint). Items 1,
4, 7 and 11 change what unit 1 may hold; the rest can wait. Also: whether the downloaded
third-party documents (31 MB, on disk, ignored by git) are committed. Then §9's build
order is revised in place and unit 1 starts. Home: part 7 §6 and part 5 §11.

## Answered §A rows, moved 2026-09-17

_Answered by the owner's ask of 2026-09-17 and ADR 0234: the link is wanted, as the first step of working together; row `road-0b` moves from waiting to planned and up to follow C2. The row returns to §A rewritten, holding the three calls ADR 0234 leaves with the owner. The text below is A21 as it stood._

### A21. The cloud hand-off for the editor — researched and recommended; the owner's call is narrower now (2026-09-04)

Researched 2026-09-03 in three corpus entries
([`research/handing-work-to-a-second-person.md`](research/handing-work-to-a-second-person.md),
[`local-first-and-the-second-person.md`](research/local-first-and-the-second-person.md),
[`holding-someone-elses-unpublished-work.md`](research/holding-someone-elses-unpublished-work.md))
and one recommendation,
[`reference/cloud-handoff-recommendation-2026-09-03.md`](reference/cloud-handoff-recommendation-2026-09-03.md),
which answers both questions this row used to ask. **Where in the road:** roadmap row 0b,
between the first copywriting type and Newsletter, because by then two project types exist and
that is what proves the link is per-type data. **Is the store unification its first unit:** no —
the link hand-off touches none of the fifteen persistence modules; that refactor is the first
unit of *off-device backup*, which the 2026-08-23 assessment §14 wrongly bundled with this.

Three findings that narrow the decision. The Charter has **no local-first line** (34 lines,
checked); the sentence at stake is `NOW.md` §1's, which is owner text a session may not edit —
so this is a ruling, not an ADR. On the recommended design it is **not engaged**: what leaves is
the rendering the studio already builds, never the `.ktb`. And the cost is the **$5/month Workers
Paid floor**, because a hand-off page measures ~44 KB, not the megabytes the assessment assumed.

**Owner decision needed:** accept row 0b's placement, or move it. Everything else is written.

## A21 as it stood on the morning of 2026-09-17, moved the same day

_Its second call (the paid plan, R2) was done by the owner; its third (the order) was answered by the owner's order to build co-writing first, then the reader's link; its first (the wording of NOW §1) stays in §A, rewritten. The text below is the row as it stood._

### A21. Working together: planned on the owner's ask of 2026-09-17; the paid plan and R2 are on; two calls wait (ADR 0234)

The owner asked for several people on one project, login as an option, and a link as the
first step. ADR 0234 plans it as four rows: T0 (the same project open twice loses nothing),
`road-0b` (a reader's link, notes come back; the 2026-09-03 design, unchanged), T1 (a live
session a guest joins by link while the writer is there), T2 (a shared space for a team, where
login arrives). The case is
[`working-together-recommendation-2026-09-17.md`](../reference/working-together-recommendation-2026-09-17.md).

1. **The wording of NOW §1.** "The work stays on the writer's own machine" holds for T0 and
   `road-0b`. T1 puts the open document in a guest's browser for a session; T2 moves the
   project's home. Proposed: **"The work stays on the writer's own machine unless the writer
   chooses to share it."** Accept it or correct it. Needed before T1's build, not before.
2. **Done: the paid plan is on and R2's checkout is accepted (the owner, 2026-09-17).** The
   processor agreement needs no act: Cloudflare's DPA is part of the self-serve terms. One
   thing is left before `road-0b` goes live, and it is decided unless a line overturns it: the
   privacy policy names who holds the data, and the session will write **Monzir Zaroug
   (Monzir Bashir)**, the name the owner gave for the copyright line (A15), unless the owner
   names a company. Facts: `../research/holding-someone-elses-unpublished-work.md` §6.
3. **The order.** Recommended and already in the roadmap: T0 and `road-0b` straight after C2;
   T1 after the copywriting rows; T2 after T1. One line moves any of them.

## A25 as it stood on 2026-09-24, moved the same day

_Answered by the owner on 2026-09-24: there is no lawyer and there will be none. The session had written the lawyer's read into ADR 0236 without asking; the two points stay unconfirmed in ADR 0236's stated limits, and sign-in opened to everyone the same day (ADR 0236 §5). The text below is the row as it stood._

### A25. A lawyer's read before shared projects open to the public (ADR 0236; NEW, 2026-09-23)

Shared projects hold accounts and people's writing on the studio's server, and the privacy
page names you as the one who holds the data. The grounding (`reference/shared-projects-grounding-2026-09-23.md`
part B) could not settle two things, and a lawyer should read them before S-11 opens the
switch: whether a seven-day sign-in cookie needs a consent banner under the UK's rules, and
what Saudi Arabia's data protection law asks, since its regulator's pages would not load.
Nothing is built on either before then. The terms of use and the rewritten privacy page (S-10)
go to the same lawyer.

### A28. The podcast type: your go, and six calls (ADR 0238; NEW, 2026-09-25)

The plan is ADR 0238: a podcast project is one show, its episodes inside it, with its own tools and hand-off. Unit P-1 waits on your go. Its "Waits on the owner" list has six calls, each with a recommendation: a transcript from the script (yes, as a draft); marking moments while recording (not now); never writing "original" or "dubbed"; the run of show as a full-width lens; the sponsor read as part of the episode; a show is one project.

**Answered 2026-09-25:** the owner, "continue do all of what you said": the go on P-1, and the six calls as recommended. The answer's home is ADR 0238.

### A29. Commits wait to go live (ADR 0236, ADR 0240; NEW, 2026-09-25)

S-12b, S-18, G-3, G-1 and the records since are on the local `main`, gate green, not pushed: the auto-mode check refused the remote steps. Allow them or run them, in order: `cd apps/share && pnpm exec wrangler d1 migrations apply katib-share --remote`; `npx wrangler secret put HEALTH_KEY` in `apps/share` and `apps/monitor`, one value; `cd apps/share && npx wrangler deploy`, then `smoke.mjs` and `smoke-pages.mjs`; `cd apps/monitor && npx wrangler deploy`; the site's gate and `cd apps/web && npx wrangler deploy`; `git push origin main`. Then Incident Alerts to hello@ in the Cloudflare dashboard.

**Answered 2026-09-25, all but the last step:** the owner left auto mode ("try now"), and the session ran each remote step in order: both migrations, the key, share with its smoke checks, monitor, the site, and the push. The alert stays in A29. The answer's home is ADR 0240.

### A30. A line for an empty Home Screen library (ADR 0247; NEW, 2026-09-26)

An iPhone's Home Screen app keeps its own storage, so it opens empty though Safari holds the projects. Say so? Draft: "Projects made in Safari stay there. Download a copy (.ktb) there, then add it here."

_Answered 2026-09-26: the owner, on the phone design, "do what you recommend" and, of projects kept on the account, "yes". The empty Home Screen library says nothing; signing in brings the projects (ADR 0247, ADR 0248)._


### A21. One sentence in NOW §1 waits on the owner's wording (ADR 0234, ADR 0235, ADR 0236)

NOW §1 still says "The work stays on the writer's own machine", and only the owner changes
that text. Shared projects (ADR 0236) and projects kept on the account (ADR 0248) make it
untrue. Proposed: **"The work stays with the writer: on their own device, and on their account
once they sign in."** Accept it or correct it.
Nothing waits on it. Decided unless a line overturns it: the privacy page names **Monzir
Zaroug (Monzir Bashir)** as the one who holds the data, the name given for the copyright line
(A15).

_Answered 2026-09-27: the owner, "ok, but i don't want any warnings or ... anxiety alerts if it's local on the device, it looks very bad on the screen and makes users panic." NOW §1 takes the sentence; no standing caution about where the work is kept (LOG, 2026-09-27)._

### A2. Should Skim and Coverage become one columned overview?

Proposed in `roadmap.md`'s later bucket with its **Scrivener Outliner** precedent. Not
sequenced, and it is a product question rather than a fix: two lenses that answer related
questions might read better as one table with columns, or might be two things a writer
genuinely wants separately. **Nobody has asked a writer.** No work should start on it
without the owner adopting it.

The rest of the owner's materials report shipped 2026-08-21 (ADR 0040 addendum).

_Answered 2026-09-27: the owner, "merge". Skim and Coverage become one overview with columns on the desk; grounded next, then an ADR and a build (roadmap row 56)._

### A26. CLAUDE.md's agent line still names Opus 4.8 (ADR 0222 §9; NEW, 2026-09-23)

Your latest word, the night of 2026-09-25: no new Fable agents; every task Fable would take
goes to Opus 5.5, and Fable agents already running finish. The harness refused the session's edit to CLAUDE.md as an instruction
change, so CLAUDE.md's "Agents:" line and ADR 0222 §9 still say "Opus 4.8 (never Opus 5)".
The session works to your word meanwhile. Proposed line: **"Agents: Opus 5.5 takes the hard
units, Sonnet the easier ones and the muscle, each from a pinned brief; the main session
orchestrates, writes law and ADRs, runs the gate, commits, deploys."** Paste it, or allow the edit. The same file's Deploy line still calls share.katibstudio.com "the relay for the two links"; since 2026-09-24 it is the project server and the reader's link (ADR 0236), and `smoke.mjs` smokes the project server. And its working rule "One surface, one named precedent (ADR 0046 addendum, `precedents.test.ts`)" should read **"One surface, one established pattern, its layout and words copied word for word from published UI and UX sources (ADR 0237, `precedents.test.ts`)."** Its gate line lacks `pnpm --filter @katib/monitor test` after the share test (ADR 0240 G-3), and its Deploy section ADR 0240 §1's order: a unit that raises the protocol deploys the server first. Its line "No browser, no dev server, no commit inside an agent (ADR 0222 §9)" should read **"No Browser pane, no dev server, no commit inside an agent; a builder runs its unit's real-browser checks until they pass (ADR 0246)."**

ADR 0248 makes its autosave rule untrue. Paste: **"No autosave in a signed-out writer's own project on the desk; a project on the account, and any project on a phone, saves as it changes (ADR 0011, ADR 0236, ADR 0247, ADR 0248)."**

_Answered in part 2026-09-27: the owner pasted the agent line into CLAUDE.md (Opus 5.5 and Sonnet; an agent commits on its own branch; the browser rule of ADR 0246 folded in). ADR 0222 §9 rewritten to match. The four other lines stay in A26._

## B12 as it stood on 2026-10-09, moved the same day

### B12. Firefox scatters per-key Arabic typing in the canvas — found by ADR 0126's real-browser run (NEW, 2026-08-26)

**► 2026-08-31 — the class gained a second member.** The identity phase's full e2e
re-run: `teleprompter.spec.ts` "Play really scrolls the prompter at reading pace" times
out on Firefox at its SETUP `page.keyboard.type` call (60s), twice, while 187/190 pass
and the co-failing test flips between runs — the same synthetic-typing-into-ProseMirror
signature this row records, unrelated to the night's changes (icons/strings). Same
verdict: upstream-suspected, real-device/manual check when B12 itself is taken up.

In Firefox only, typing Arabic WITH SPACES into the ProseMirror canvas scatters the
words: after a space in an RTL run the caret jumps past the next section heading, so
words land in different sections and characters drop. Isolated with positive controls
(ADR 0126): a plain `<input>` types Arabic intact; no-space Arabic intact; English-with-
spaces intact; one-shot `insertText` intact; Chromium and WebKit clean. Only
ProseMirror + Firefox + Arabic-with-spaces fails — the known ProseMirror/Firefox
bidi-caret family (the mobile corpus entry documents the sibling Android/IME family).
`apps/studio/e2e/rtl.spec.ts` carries a `test.fixme(firefox)` so an upstream fix flags
itself. **Honest limits:** whether a physical Arabic keyboard layout reproduces it is
UNVERIFIED (the harness has no real Arabic layout), and no precedented in-app fix
exists — an invented selection-correction is what the no-inventing rule refuses. **To
close it:** reproduce (or fail to) on real Firefox with a real Arabic layout; if real,
chase upstream (prosemirror-view's Firefox bidi issues) or adopt a fix a real editor
ships — never a guess.

_Closed 2026-10-09 (roadmap row D-B12). Reproduced, and the cause was the studio's: the page took one of its own writes, coming back late, for an outside change, and put the caret at the start of the paragraph. Firefox types Arabic keys intact, and ProseMirror has no fault here. The page now keeps every write it is still owed (`canvas/useProseCanvas.ts`); `e2e/arabicTyping.spec.ts` reads three samples back in three engines; the grounding is `research/arabic-typing-firefox-late-echo.md`. A person at a real Arabic keyboard in Firefox was not part of it: the suite sends the same key events that keyboard sends._
## Closed §B rows, moved 2026-10-09

### B5. The two floating-menu positioners are still separate — ADR 0047

`MenuBar`'s own `useFloatStyle` and `shared/floatingMenu.ts`'s `useFloatingMenuStyle` are
two implementations of "measure and place a floating menu". They align differently
(below/beside versus below/end-aligned), and unifying them risks the carefully-measured
work in the ADR 0044 addendum.

**To close it:** a refactor an ADR should call for, not a fix pass taking it on. Note that
the *hazard* they share — the hidden-until-measured frame — IS already unified and guarded
by `patterns.test.ts`.

_Closed 2026-10-09 by roadmap row D-B5: one positioner, `useFloating` in `apps/studio/src/shared/floatingMenu.ts`, places every floating surface, and `patterns.test.ts` fails on another._

### B6. Accessibility guarding stops short in three named places — ADR 0046

**► The a11y-hardening phase (ADRs 0122–0126, 2026-08-26) closed this row's substance;
what stays open is one deliberately-kept design decision, restated below.**

- **No `patterns.test.ts` rows** for `role="tree"`, `role="menu"`, `role="dialog"` or the
  live regions, because the census found several independent implementations of each and
  deciding which is canonical is a design decision rather than a guard one. **► PARTLY
  CLOSED 2026-08-26: the focus-trap row shipped (ADR 0124 — `useFocusTrap` is the one
  home, a second hand-rolled Tab-wrap fails the build).** The tree/menu/dialog/
  live-region rows stay open ON PURPOSE, for ADR 0046's own stated reason —
  canonicalizing several correct implementations is a design call, not a guard call.

_Closed 2026-10-09 by roadmap row D-B6: `patterns.test.ts` has a row for the tree (`ProjectTree`), for a window or sheet that takes the focus (`StudioWindow`, a phone's `Sheet` and `Alert`) and for a live region (`NoticeToast`), and every other file that holds one is named there with its reason. The menu row was added earlier, with ADR 0247._

### B19. Two bounded churn sites the memory phase measured, named, and left (NEW, 2026-08-31)

The memory phase (ADR 0153) fixed the three MEASURED roots and deliberately left two
smaller churn sites the grounding pass found and classified as bounded (garbage every
keystroke, but never RETAINED — nothing round-trips them through state, so they cannot
chain):

- **`buildMenus`/`buildShortcutRows` re-allocate one `run` closure per registry
  command (~100+) on every keystroke** (`AppShell.tsx:350,355` → `commands.ts:2162`),
  because `ctx`'s identity churns with `activeDocument` by design. The fix shape is
  already specced — mirror Unit 2's Edge B exactly: keep each row's labels/disabled
  state recomputed per render, stabilise the `run` closures via the same
  `ctxRef` read-at-call-time pattern (`reference/memory-fix-grounding-2026-08-31.md`
  §2.4). Left because it is churn, not retention, and the phase's acceptance probes
  did not need it.
- **`ProseCanvas.onChange` runs `sameTextMarks` for every section unconditionally**,
  not gated on `old.body !== section.body` first (`ProseCanvas.tsx:376`) — a
  comparison pass already cheapened by Unit 1's cache, not removed
  (grounding spec §3.2 point 3).

Closing either is a small, independent unit; both should re-run the constant-content
probe as their acceptance so the "bounded, not retained" classification is re-proven
rather than trusted.

_Closed 2026-10-09 by roadmap row D-B19. A menu row's `run` is made once and kept on the shell's `ctxRef`, and reads the context when it is run (`buildMenus`); `buildShortcutRows` makes no `run`, so it had nothing to keep. The canvas compares a section's marks and directions only when its words stand, and two mark lists that read the same as written are the same without normalising (`sameTextMarks`). The constant-content probe, run again (`apps/studio/tools/typing-heap-probe.mjs`, 2,000 keys): the heap kept grows 0.28 kB a key before and 0.29 after, so still bounded; what a key allocates fell from 573.7 kB to 556.0._

### A12. Why the row was opened (moved here 2026-12-25; the row itself still waits)

The flag was durable but SCATTERED — header comments in three code files and per-ADR notes — with no single owner-facing row, which is exactly the drop-failure this file exists to stop (found by the 2026-08-24 records audit, ADR 0109 session).

# ADR 0079 — Honest derivation & one-click inspection (P4)

- Status: accepted
- Date: 2026-08-23
- Phase: P4 of the roadmap's post-N10 sequence (see `roadmap.md`) — "the studio's 'show
  the basis, never a verdict' identity, made systematic."
- Grounding: `reference/p4-grounding-2026-08-22.md` (all 8 items, each mapped to a real
  precedent and a shipped control) and its corpus entries
  `research/derived-value-disclosure-and-command-effects.md` (basis cards, write-back
  contracts, recovery history, structural search, effect labels) and
  `research/annotated-text-interaction.md`'s 2026-08-22 extension (the marks legend).
- Relates: ADR 0004 (no fake scores or colour verdicts — this phase is that rule made
  systematic), ADR 0042 (the pace ladder `paceBasis` comes from), ADR 0038 (`LineageLine`,
  the write-back contract's own precedent), ADR 0054 (`revealInProperties`, the
  click-opens-the-record system this phase extends), ADR 0064 (`translationCoverage`,
  reused as one structural-search condition), ADR 0039 (the vocabulary table this phase
  audits), ADR 0046 (the pattern and precedent tables this phase's new surfaces answer to).

## In plain terms

Eight small things, one idea: whenever the studio shows a writer a number, a state, or a
menu of things to click, it should be able to say **how** it got that number and **what**
clicking will do — never just show a value and expect to be trusted. Two of the eight
turned out to already be true. Five were built. One had no real product to copy from, so
it was left for the owner to decide rather than invented.

## What was found already done (no code needed)

### Item 5 — Honest recovery history (IDE-018)

**Confirmed already shipped — no code change.** Two already-separate things do exactly
what Google Docs does with "Name current version" vs. its automatic revision list:

- `VersionsTab.tsx`'s `isMilestone()` (`v.label !== v.createdAt`) draws a named "Lock
  draft" version with a lock icon and a name; a plain autosave shows ONLY a timestamp —
  it never even renders a name field, so there is nothing for a writer to mistake for one.
- `CrashRestore` (`StudioProvider.tsx`) is a completely different TypeScript type from
  `DocumentVersion` — no shared fields, no id, no snapshot — surfaced in its own banner
  ("Unsaved changes from a previous session were found … Restore / Dismiss") that never
  claims to be a saved version.

Checked both the DATA (two unrelated types, not two labels on one type) and the DISPLAY
(the crash banner and the version list are different DOM, never mixed). IDE-018 asks for
a distinct STATE, never confused with the other — this is stronger than that: the two
things cannot even be compared, because they are not the same kind of record.

### Item 6 — One "not-resolved-yet" vocabulary (CORE-014)

The Atlas item suspected three scattered words for one idea: `'detached'`
(comments/source links/screen notes/shot rows), the staleness sentence "Source changed —
re-check" (translations), and `sourceTrail: 'unknown'` (back-catalogue imports). Reading
the actual code rather than assuming, they turn out to be **two already-correct uses of
the right word, and one different fact that was never a duplicate**:

- `'detached'` is already one word, one meaning, everywhere it appears.
- `sourceTrail: 'unknown'` already uses the same word for the same kind of fact (a
  history nobody kept).
- Staleness is NOT the same fact as either: a stale translation is anchored fine and was
  once resolved — it just might be out of date. Forcing it into "detached" or "unknown"
  would blur a real difference, not remove a duplicate. It keeps its own wording.

**What shipped:** the canonical seven-word list from the Atlas item — `disputed`,
`ambiguous`, `incomplete`, `detached`, `unavailable`, `withdrawn`, `unknown` — is now a
real, exported, tested constant: `UNRESOLVED_STATES` / `UnresolvedState` in
`packages/core/src/textRange.ts`. `DurableTextRangeState`'s `'detached'` and
`document.ts`'s `importRecord.sourceTrail: 'unknown'` both now type-reference this shared
list (`Extract<UnresolvedState, 'detached'>` / `Extract<UnresolvedState, 'unknown'>`)
instead of being two separately-typed string literals that happened to agree. A future
state reaches for one of these seven words before coining an eighth. Test:
`packages/core/src/textRange.test.ts` ("CORE-014 — the one shared 'unresolved state'
vocabulary").

## What was built

### Item 1 — A basis card on a derived number (IDE-039/040/054)

**Real precedent:** the spreadsheet formula bar (Excel/Google Sheets) — selecting a cell
shows the live formula, its inputs and the result at once, three separate things a reader
can check, never a number to trust blind.

**The studio already had a narrow version of this** — `paceBasis()`
(`packages/core/src/targets.ts`) already returns a formula-and-inputs sentence, and every
pace-bearing surface already calls it. The gap was precisely how it was shown: a plain
`title=` tooltip, which is invisible on touch, undiscoverable, and gone the instant the
pointer leaves.

**What shipped:**
- `DerivedValueBasis { formula: string; excludes?: string }` and `paceValueBasis(basis,
  readout?)` in `packages/core/src/targets.ts` — promotes `PaceBasis.sentence` into a
  labelled shape a card can render, and names the runtime target's 15%
  pause-and-breath allowance as its own field rather than leaving it folded into one long
  sentence.
- `BasisCard` (`apps/studio/src/shared/BasisCard.tsx` + `basisCard.css`) — a native
  `<details>`/`<summary>` disclosure. No hand-rolled popover, no click-outside listener:
  the trigger is keyboard- and screen-reader-operable for free, which is exactly why
  `patterns.test.ts` has nothing to say about it.
- Wired into the three sites that were hiding the basis behind a hover-only tooltip:
  the status bar's runtime-target readout (`EditorPage.tsx`, opens upward — the status
  bar sits at the bottom of the window), the Shorts total (`ReelsLens.tsx`), and the
  Teleprompter readout (`TeleprompterLens.tsx`).

**Scope decision (the grounding's own open question):** does the card replace every
existing basis SENTENCE, or only sites that were hiding it? Answer: only the sites that
were hiding it behind a hover tooltip. The Inspector's runtime-target note, Packaging's
chapter note, and the Deliverables captions/Shorts notes already print the basis sentence
as standing, visible prose — nothing there is hidden, so wrapping it in a click-to-reveal
card would make information LESS visible, not more. That would work against ADR 0004,
not for it. Those sites are left exactly as they are.

### Item 2 — Click any object → its definition, every use (IDE-001/002 + CMP-004)

ADR 0054 already shipped click-opens-the-record for anchored marked text (comments,
source links, screen notes, shot passages). Two object classes were missing:

- **Keywords.** The Inspector's Keywords card was add/remove-only chips with no way to
  see which other sections carry the same keyword. New core reader:
  `sectionsWithThread(doc, thread): Section[]` (`packages/core/src/document.ts`) — the
  reverse of the already-shipped `documentThreads`. A keyword chip's own name is now a
  button; clicking it opens the SAME multi-record chooser ADR 0054 already ships
  (`ContextMenu`, one row per section), and a row jumps there through the studio's one
  jump mechanism (`locateSection`).
- **Materials.** The Inspector's Sources card already printed a linked Material's title
  as plain text, right beside an already-working "Go to source" button. The title is
  now a button calling the SAME `onJumpSource` callback — the reverse of
  `MaterialReader`'s existing jump FROM a Material TO its every use, using a route that
  already existed rather than a new one.

**Scoped, not generalized.** The grounding's design fork asked whether "click a passage
→ every use" should also cover derived-document copies (N9) and Shorts extraction. That
generalization of `sourceMarksByParagraph` is a real, separate design question the
grounding left for the owner — it is NOT built here, and is not needed to close the
Keywords/Materials gap this item is actually about.

### Item 3 — A write-back contract per field (IDE-042)

**Real precedent:** the studio's own `LineageLine` (ADR 0038) — already states, for a
whole derived DOCUMENT, exactly the fact IDE-042 wants at FIELD grain: "Nothing here
changes unless you change it." No outside product publishes a per-field version of this;
the internal precedent is the strongest source there is.

**What shipped:** `WriteBackHint` (`apps/studio/src/shared/WriteBackHint.tsx` +
`WriteBackContract` — `writes-to-source | local-only | one-time-copy`), reusing
`LineageLine`'s own sentence for `local-only`. Wired once, at the head of the
Translations grid (`DeliverablesView.tsx`): a translation's text and a "keep as-is"
mark both write only into that grid, never into the script beside them. One hint at the
column head, not one per row — repeating it down a list of rows would be exactly the
standing-explanation noise `research/view-headers-and-standing-explainers.md` already
forced a removal pass over.

**Scope decision:** the grounding named three candidate fields — translations,
do-not-translate, and derived-document copies. The third is already fully covered, at
the right granularity, by `LineageLine` itself (for a derived document, the "field" and
the "document" are the same thing) — a second banner there would be the redundant
standing prose this phase is supposed to be curing, not adding.

### Item 7 — Structural search by role + condition (IDE-007)

**Real precedent:** Notion's compound database filters (PROPERTY + CONDITION) and
GitHub code search's qualifier syntax — two independently documented shapes for
narrowing a search with named, typed qualifiers, matching the worked example ("Hook
sections with no linked Material") almost exactly.

**What shipped, inside `FindingsPanel.tsx`** (extending the shipped filter-chip shape,
never a second query surface or a third Shelf tab — the Shelf's tab budget is fixed at
two, ADR 0013): a `StructuralSearch` block with two real `<select>` elements — Role
(from the document's own `Section.role` values) and Condition (`No linked Material` /
`No translation`) — combined with AND. Matching sections list with the same row shape
Findings already uses, jumping through the same `onJump` callback Promises already call.
Both conditions reuse data that already exists: "no linked Material" reads
`activeDocument.passageLinks` directly (computed in `EditorPage.tsx`); "no translation"
reuses `translationCoverage` (ADR 0064, LANG-009) as one condition among several, not a
second "which sections lack X" computation.

### Item 8 — A marks legend (MAP-008)

**Real precedent:** Grammarly's and Google Docs' own published colour keys — a NAMED key,
stated once on a support page, distinct from the on/off toggle setting.

`View ▸ Marks` already lists every anchored kind by name as a show/hide toggle; nothing
on screen showed the swatch beside the name, or the reason a colour was picked (that
reasoning lived only in ADR 0054's prose). **Design fork resolved:** Help, not a popover
off the menu — Help is the studio's own established destination for exactly this kind of
explanation, already has a page documenting `View ▸ Marks`, and needs no new floating
surface to build or guard.

**What shipped:** `HelpBlock`'s `'facts'` variant gained an optional `swatch?: string`
field (a `--w-chart-*` custom property name) — additive, not a new block kind.
`HelpWindow.tsx` renders it as a small round colour chip beside the term, reading the
SAME token `marks.css` already declares (never a second palette). The Craft page's
existing "View ▸ Marks controls…" paragraph now continues into a five-row legend —
Comments, Source links, Screen-note anchors, Shot list, Kept as-is — each with its real
swatch and the honest, already-written reason for its colour (drawn from ADR 0054's own
comments in `marks.css`, not invented sentences), closing with "No colour here is a
verdict" (ADR 0004).

## What was deferred, not built

### Item 4 — An effect label on every command (IDE-046)

**No real precedent found anywhere**, after three targeted searches (macOS
Shortcuts/Zapier action-type badges, command-palette "this will…" previews, general
destructive-action labelling). The nearest shipped seam is `Command.group?: string`
(`app/commands.ts`) — metadata about where a command SITS in a menu, not what running it
DOES — which would support a same-shaped `Command.effect` field, but building the
DISPLAY half with no real product to check it against is exactly the "imagine the form"
failure the studio's own precedent rule (owner directive, 2026-08-21) exists to stop.

**Left for the owner**, per the grounding's own two honest options: build a light version
off `Command.group`'s shape, or wait for a real precedent to surface. Nothing was built.
This is the one P4 item genuinely awaiting a decision, not a build.

## Guard-table outcomes

- **`vocabulary.test.ts`: green, no new row needed.** `UNRESOLVED_STATES`'s seven words
  are common English adjectives describing a STATE, not proper-noun product terms like
  "Short"/"Thread"/"YouTube" — they don't fit the reserved-word table's shape (a word
  with ONE product meaning that collides with ordinary English), and none of the new
  strings this phase added ("Doesn't count", "Local to…", "No linked Material") collide
  with an existing reserved word.
- **`patterns.test.ts`: green, no new row needed.** `BasisCard` is a native
  `<details>`/`<summary>` (no ARIA to duplicate); the Keywords click-through reuses
  `ContextMenu` directly; the structural search uses real `<select>` elements — nothing
  here hand-rolls a pattern the table already owns.
- **`precedents.test.ts`: green.** The mechanical net only walks `pages/**` for
  `(View|Lens|Window|Page|Panel|Dock|Reader|Tab).tsx` — `BasisCard.tsx` and
  `WriteBackHint.tsx` sit in `shared/` and are components, not surfaces, so the net does
  not require a row for them; both still carry a `Precedent:` line in their head comment
  as a matter of record. `FindingsPanel.tsx`, `InspectorTab.tsx` and `DeliverablesView.tsx`
  are extended, not re-grounded as whole surfaces, so their existing exception/census rows
  are untouched.
- **Standing prose (`standingProse.test.ts`): green.** No new unconditional `.w-note`
  was added — `WriteBackHint` deliberately uses `w-meta` (a qualifier), matching the
  guard's own class boundary, not `w-note` (explanation). Four existing declared rows in
  `DeliverablesView.tsx` and one in `InspectorTab.tsx` and `HelpWindow.tsx` each shifted
  line numbers as this phase's edits landed above them; all five were re-pointed to their
  new lines in this same commit, not left stale.
- **`studio:a11y`: green**, no rule disabled, run against every touched file.

## PUBLISH_BUILDER_REVISION

**No bump.** Grepped `deliverableExports.ts` and `publish.ts`: nothing in this phase
touches an exporter or a hand-off serializer. Every change is either core-internal (the
vocabulary constant, `sectionsWithThread`, `DerivedValueBasis`) or editor-surface UI
(basis cards, click-throughs, the write-back hint, structural search, the Help legend).
`PUBLISH_BUILDER_REVISION` stays `2026-08-23`.

## Feature Register

Checked; ran `node tools/check-studio-feature-register.mjs` — verified, same 60
Bucket-B + 40 Bucket-D rows, same reviewed identity digest as before this phase. **No
`FR-U###` row moves.** P4's eight items are new-phase roadmap work, not recovered
legacy capabilities the Register tracks.

## Consequences

- A writer can now open a real, accessible card on three pace-bearing numbers instead of
  hovering and hoping; the sites that already showed their basis are untouched.
- Keywords and Materials join comments/source-links/screen-notes/shot-passages as
  click-to-inspect objects.
- The translations grid states, once, that nothing there writes back to the script.
- Findings can answer a compound question ("Hook sections with no linked Material")
  instead of only a single-category filter.
- Help now publishes a real colour key for the marks ladder, the same convention
  Grammarly and Google Docs use.
- The studio's "not-resolved-yet" vocabulary is now one checked, shared list instead of
  three independently-typed literals that happened to agree.
- Effect labels on commands remain unbuilt, awaiting either a real precedent or the
  owner's explicit sign-off on an original design.

## Addendum (2026-08-29) — reading one keyword is highlight-and-dim in place, with its reach stated (register row 56)

**Authority:** the owner's ruling on register row 56 — the feature lives "as a filter
the writer can SEE — the sections about X stay full, the rest dim, in place, never a
panel stacked over the script"; semantic matching stays refused on the Charter's own
grounds (recorded in the row, filed in the idea atlas as an AI-era candidate).
**Grounding:** `research/keyword-filtering-presentation.md` and the committed
implementation spec `reference/row56-keywords-implementation-spec-2026-08-29.md`,
whose load-bearing finding reshaped the build: **the dim already ships.** The
solo-lane mechanism (since the ProseMirror-canvas commit, 2026-08-12) dims every
section not carrying the solo'd keyword to 20% opacity IN PLACE (`is-off-lane`,
`canvas.css`), keeps the caret's own section lit (the studio's own version of the
keep-structural-context rule Org-mode/WorkFlowy agree on), and read against the
research's own family — Miro's dimmed board search, iA Writer's Focus fade —
"highlighted" IS "left at full strength while the rest recedes." One reversible step
back ("All") already shipped too.

**What this addendum builds is the missing half: the filter's reach, STATED.** Excel
AutoFilter is the research's clearest indicator precedent — "6 of 9 records found",
both shown and total as a fact — and the two weaker precedents (MindNode, XMind ship
filters with no indicator at all) are a confirmed real gap, not a license. While a
keyword is solo'd the masthead now states "N of M sections" beside the picker, in the
studio's own shown-of-total wording (`CoverageView`'s and `CraftTab`'s exact shape),
computed by `soloSectionCounts` from the SAME section data the dim reads, so the
number and the paint cannot disagree. Quiet meta text; a fact, never a control; gone
the moment the filter is.

**Three recorded recommendations, not settled facts — the owner can override each:**
1. **"Highlight" means "not dimmed."** Both cited precedents read it that way; an
   added paint would be a new marks-ladder rung (`marks.priority.test.ts`) with its
   own ADR-0004 obligation, built only if the owner asks for it.
2. **Section grain stands.** The model is section-level by declaration
   (`Section.threads`, "Section-level only... just a label"); the owner's word
   "paragraphs" is read as "the passages about X." Re-graining is a real data-model
   change, and the expensive-to-reverse question is flagged rather than guessed.
3. **Single-select stands.** Nothing in the owner's words asks for multi-keyword
   filtering; the `menuitemradio` group stays.

**Guards:** `ManuscriptMasthead.test.tsx`, red first (4 failed / 1 vacuously green —
the states-nothing case passes against HEAD by construction, said honestly): the
count while solo'd, its absence while all lanes are open, the singular, and
`soloSectionCounts`' arithmetic. The corpus mischaracterization the spec found
("hides every section" where the CSS dims to 20%) is corrected in
`keyword-and-tag-systems-in-writing-tools.md` in this same commit. **Honest limits:**
not live-verified in a browser this pass (a static meta span; the standing owner
look-pass covers its sit); the count states SECTIONS because the grain is sections —
if recommendation 2 is ever overridden, the wording moves with the model.

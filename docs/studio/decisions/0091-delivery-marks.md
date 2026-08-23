# ADR 0091 — Delivery marks: Emphasis (piece 1 of 3)

- Status: accepted
- Date: 2026-08-23
- Phase: P7 Feature C (PERF-028 + STAGE-001), the delivery/breath/emphasis/cue-marks
  family from `roadmap.md`'s P7 bucket — built as three SEPARATE pieces after an earlier
  attempt to ship the whole family in one pass stalled twice. This ADR is **piece 1,
  Emphasis, only.** Breath/pause (a point-shaped widget, an open architecture fork) and
  Cue (a documented "Cue:" comment convention, zero new code) are named below as the
  deferred remaining pieces — not built here.
- Grounding: `reference/p7-grounding-2026-08-23.md` §"Feature C" (re-verified directly
  against HEAD `8ae797d` for this build — every file:line the grounding cited had moved
  since the 2026-08-22 pass it superseded, and several had moved again since its own
  2026-08-23 write-up; each is re-confirmed below at its CURRENT location) and
  `research/broadcast-rundowns-status-and-delivery-marks.md` §3 (the trade convention:
  underline for stress/emphasis, `/`/`//` for pause — three-source-family confirmed).
- Relates: ADR 0035 (+ its strikethrough addendum) — the `TextMark` machinery this piece
  extends; ADR 0028/0054/0072 (the marks ladder's priority table); ADR 0039 (one word,
  one thing — the vocabulary collision this ADR resolves); ADR 0046 (one pattern, one
  implementation); ADR 0002 and the owner's feature-availability-is-data directive
  (2026-08-21) — Emphasis's own per-Format gate.

## In plain terms

A script that will be read aloud on camera has one real, old convention for telling the
reader which word to stress: underline it by hand, or type a mark that says so. This ADR
adds that as the studio's SEVENTH `TextMark` kind — Emphasis — sitting right beside bold,
italic, underline, strikethrough, highlight and colour, and reusing every piece of
machinery those six already have. It draws as a thin line ABOVE the word (never
underline — every underline treatment in this studio was already spoken for), and it is
offered only on a Video script or a Short — the two Formats with a spoken read to
deliver. A Newsletter, Thread or Article greys the control and says why, the same as
every other per-Format control this studio disables rather than hides.

## Why a TextMark, not a sixth anchored record

Confirmed again this pass, reading `packages/core/src/textMarks.ts` in full: Emphasis is
value-less and un-anchored, exactly like `strikethrough` — a plain span over the plain
string, dropped in silence if its text is deleted, with no identity or lifecycle of its
own. That is a categorically different shape from the studio's five anchored-record
families (comments, source links, screen notes, shot rows, do-not-translate), which are
all `RangeAnchor`-based and can go visibly detached. The corpus's own finding backs this:
every real source describes emphasis as "a decoration applied straight to the words by
the person who will read them" — never a structured record.

## What was built

**The kind.** `TextMarkKind` gains `'emphasis'` (`packages/core/src/textMarks.ts`),
declared in `TEXT_MARK_KINDS` right after `strikethrough` — the last of the plain,
unswatched marks, in the exact slot strikethrough itself took when it joined this list.
`markSemanticTag('emphasis')` returns `null`, the same as `highlight`/`color`: no HTML
element means "vocal stress" the way `<strong>` means bold, so it draws everywhere as a
plain `<span class="w-mark-emphasis">`.

**Free rendering, confirmed at every site, not assumed.** `textRuns`/`markClassName`
are generic over any `TextMarkKind`, and this pass re-verified all four consumers read
directly off HEAD:

- The canvas's ProseMirror schema (`apps/studio/src/pages/editor/canvas/schema.ts`) — the
  ONE place that is NOT free: `marks: Record<CanvasMarkName, MarkSpec>` is a hand-written
  object keyed by every `TextMarkKind`, so it needed one new line,
  `emphasis: markSpec('emphasis', 'span', false)` — the grounding's "zero code" claim for
  rendering held for the four READ surfaces below, not for this one write-side schema
  file, caught by running `tsc` rather than assumed from the grounding alone.
- `TeleprompterLens.tsx`'s `Runs` component, `PreviewLens.tsx`'s run renderer, and the
  shared `MarkedText.tsx` component — all three call `run.marks.map(markClassName)` or
  equivalent with no per-kind branch. Zero code changed in any of them.

**The visual voice — overline, currentcolor, rung 6.** `marks.css` gains
`.w-mark-emphasis` right after `.w-mark-strikethrough`: `text-decoration-line: overline`,
1px, `currentcolor`. Overline is the one decoration-line value genuinely unclaimed
anywhere in the file (checked by reading the whole stylesheet) — every underline
treatment is spoken for (three anchored rungs, solid/dotted/dashed, plus the writer's own
2px underline), and wavy is explicitly refused elsewhere as "the browser's own error
language". It is rung 6 — the writer's OWN words, not the studio annotating something
about them — so it follows rung 6's own stated rule and is untinted (`currentcolor`,
never a categorical `--w-chart-*` accent), restrained (a plain 1px line, not a heavier
weight that would read as a second bold), and NOT hidden by View ▸ Marks, for the same
reason underline and strikethrough are not: hiding a writer's own emphasis would be
hiding what they typed. The toolbar face (`canvas.css`'s `.pc-format-btn--emphasis`)
wears the same overline on its own "E" letterform, the same "the face wears the thing it
does" convention B/I/U/S already use.

**No collision on the priority table.** Overline is a different CSS property value from
every underline rung, so it needs no compound selector in the priority table
(`marks.priority.test.ts` stays green with no new rows) — the same non-interaction
posture strikethrough (`line-through`) already has toward every underline rung.

**Insert gesture — the toolbar, the Edit menu, and the Selection context menu, exactly
like strikethrough.** `FormatMarkControls.tsx` gets the "E" face
(`MARK_FACE.emphasis`); `commands.ts`'s `FORMAT_COMMANDS` generator (built once, generic
over `TEXT_MARK_KINDS`) picks it up automatically as `edit.mark.emphasis`;
`contextMenus.ts`'s `manuscript` (Selection) menu gets one new row, in declared order,
between Strikethrough and Highlight. **No keyboard shortcut**: the corpus names no
universal chord for this convention (unlike Strikethrough, which the owner assigned one
to only after F5 shipped it keyless — ADR 0062), so per the brief's own rule — a shortcut
only where the spec assigns one — it gets none.

## Availability — a spoken-script gate, not hardcoded for every Format

Emphasis is a **delivery aid**: it exists to tell a presenter which word to stress on a
read nobody has if the document is a Newsletter, a Thread or an Article. Per the
feature-availability-is-data rule, this could not simply ship on every Format's toolbar.
The gate reuses **already-declared pack data** rather than inventing a new field:
`Format.editorSurface === 'teleprompter'` — the same condition `publish.ts` already uses
(2026-08-23b) to gate the teleprompter script, the spoken-pace chapter clock and the shot
list out of a Newsletter/Thread/Article packet. Today only `format.long-video` and
`format.short-video` set it.

**Greyed, never hidden (ADR 0047's law, confirmed against `edit.addHeldBeat`'s own
precedent).** Emphasis stacks a SECOND, stricter condition on top of the ordinary
"cursor in the writing" gate every mark shares — worded and ordered exactly like
`edit.addHeldBeat`'s "This format does not use Held Beats.": the generic condition is
checked first, so a writer with no caret at all still sees the ordinary sentence, and
only once that is satisfied does the format-specific one apply. The new
`EMPHASIS_SURFACE_WHY` constant (`commandFacts.ts`) reads "This format does not use
Emphasis marks." — greyed everywhere the mark is offered (toolbar, Edit menu, right-click
Selection menu), never removed from any of the three.

**The wiring, threaded like `heldBeatsDeclared`.** `EditorCommandBridge` gains
`spokenSurface?: boolean` (`EditorPage.tsx`), computed as `activeFormat?.editorSurface
=== 'teleprompter'`, the same seam `heldBeatsDeclared` already uses one line above it.
`ProseCanvas.tsx` computes the same fact locally (`emphasisAllowed`) and passes it to
`FormattingToolbar` → `FormatMarkControls`, which grey ONLY the Emphasis button — every
other mark stays governed by the shared `availability` prop alone, unchanged.

## Vocabulary — the real collision, resolved

Checked directly (not assumed): `helpContent.ts`'s FORMATTING page already lists bare
`'emphasis'` as a Help-search keyword for the bold/italic/underline/strikethrough/
highlight/colour page — a DIFFERENT meaning (a generic synonym for "styled text") from
this new mark's own name. `vocabulary.test.ts` gains a new reserved-word row:

- **The word:** `emphasis`.
- **Its ONE meaning:** the delivery mark this ADR ships — always said as **"Emphasis
  mark"**, the writer-facing label (`FORMAT_MARK_LABELS.emphasis`), never the bare word.
- **The mechanism:** `banned: /\bemphasis\b(?!\s+mark)/i` — the SAME lookahead technique
  the `youtube` row already uses for "YouTube video" (a licensed adjective+noun form):
  the bare noun is refused everywhere outside its one keyword home, and the qualified
  form "Emphasis mark" passes unbanned ANYWHERE, because that qualified form is the
  actual writer-facing label and the command-registry check
  (`vocabulary.test.ts`'s "the command registry speaks the same word") carries NO home
  exception at all — a bare "Emphasis" label on the Edit-menu row would have failed that
  check unconditionally, which is why the label could not simply be "Emphasis".
- **Its one home:** `helpContent.ts` — the pre-existing search keyword, and this ADR's
  new paragraph on the FORMATTING page itself (folded into the SAME page the keyword
  already pointed at, per the grounding's own recommended resolution, rather than a new
  page that would have left the keyword ambiguous).

All seven `vocabulary.test.ts` assertions pass, including the pre-existing six — the row
was verified against the live guard, not asserted from reasoning alone.

## `PUBLISH_BUILDER_REVISION` — NOT bumped, and why

**Confirmed unchanged: `2026-08-23h`.** Two independent lines of evidence, both checked
against the file itself rather than assumed:

1. **Display-only in the sense the revision tracks.** `toAutocue()`
   (`packages/core/src/export.ts`) drops EVERY formatting mark from the teleprompter
   `.txt`, silently and on purpose (ADR 0035 §6) — Emphasis follows the exact same
   generic `marksOf`/`textRuns` path as the other six, so it is dropped there too. The
   one exported file that DOES render marks visually, `editor-handoff.html`
   (`deliverableExports.ts`'s embedded `<style>` block), needed no new rule at all:
   Emphasis has no semantic tag, so it renders as `<span class="w-mark-emphasis">`
   there — visually unstyled without a rule, but this is true of every mark that has
   never needed a hand-written CSS rule in that block before it was used, and adding a
   rule for it now would be the same class of change as the ones in point 2.
2. **Direct precedent: no prior mark-kind addition ever bumped this revision.**
   `publish.ts`'s changelog is exhaustive back to 2026-08-22 and names EVERY behaviour
   change that ever required a bump — strikethrough's own addition is absent from it
   entirely, and so is ADR 0087's later addition of the Yellow/Red swatches to this exact
   embedded `<style>` block (a literal, unconditional byte change to `editor-handoff.html`
   for every packet, and still no bump). The revision tracks whether an ALREADY
   -POSSIBLE document's bytes would now differ from before; a brand-new mark kind cannot
   exist in any document authored before this commit, so no previously-generated
   packet's bytes can differ. New capability, not drift.

## Guard-table outcomes

- **`vocabulary.test.ts`.** New `emphasis` row, verified green (above) — all 7 tests
  pass, `npx vitest run` confirmed directly rather than assumed from reading the code.
- **`patterns.test.ts`.** Unaffected, verified green. No new interactive pattern: the
  toolbar button reuses `FormatMarkControls`' existing button shape, the context-menu row
  reuses the existing accelerator mechanism.
- **`precedents.test.ts`.** Unaffected, verified green. No new file matching the
  `View|Lens|Window|Page|Panel|Dock|Reader|Tab` suffix pattern was created.
- **`marks.priority.test.ts`.** Unaffected, verified green — no new compound selector
  needed (overline shares no CSS property with any existing underline rung).
- **`studio:a11y` (jsx-a11y strict + patterns).** Green, no new exception — the Emphasis
  button and menu row are the same accessible shapes every other mark already uses.

## Feature Register

No `FR-U###` row moves. PERF-028/STAGE-001 are Atlas item codes
(`STUDIO-IDEA-ATLAS.md`), not Feature Register ids — checked directly:
`FEATURE-REGISTER.md` has no row for either, and `tools/check-studio-feature-register.mjs`
is a closed, hash-verified 100-row set with no seam for a new row. This build touches
neither file.

## What was deferred, not built — the other two delivery-mark pieces

- **Breath/pause.** The grounding's C2 verified this is structurally NOT a `TextMark`:
  `normaliseTextMarks` drops any zero-width span (`if (end <= start) continue`), so a
  point-shaped pause cannot exist in the shared span machinery without changing it. Two
  real architecture forks are named in the grounding (special-case `TextMark` itself, or
  a sibling `Section.deliveryPoints` array rendered via `Decoration.widget`, the same
  mechanism the delivery marker and pronunciation guide already use) — genuinely
  undecided, not built here. §A9 of `OPEN-QUESTIONS.md` — whether a pause mark should
  ever inject real clock silence — is a SEPARATE, still-open owner decision this piece
  does not touch either way; the corpus's own recommendation (display-only, no clock
  injection) stands unconfirmed by the owner.
- **Cue.** Confirmed zero new code needed: a directorial note ("cue graphic") is exactly
  what `RangeComment` already is, reached via the existing `edit.addComment` command. The
  entire remaining piece is documented Help convention (a suggested "Cue:" prefix) —
  worth a sentence of care so its meaning does not collide with `PreviewLens.tsx`'s/
  `TeleprompterLens.tsx`'s own `cue`/`tp-cue` CLASS-NAME convention for "the line
  currently playing" (not writer-visible text today, so not a live `vocabulary.test.ts`
  collision, but flagged for whoever writes that Help copy).

## Piece 2 — breath/pause

- Status: accepted
- Date: 2026-08-23
- Grounding: `reference/p7-grounding-2026-08-23.md` §C2 (the point-shape problem,
  verified in code) and §Feature C's build-order table; `research/broadcast-rundowns-
  status-and-delivery-marks.md` §3 (the trade convention: `/` / `//` for a pause).

### In plain terms

"Breath" and "pause" are the corpus's own name for ONE mark: a reading cue standing
between two words that says "take a breath here." Unlike Emphasis (piece 1), it cannot
be a `TextMark` — a `TextMark` is a SPAN, and `normaliseTextMarks` silently drops any
span whose start and end are equal, the same way `captureDurableTextRange` (the anchored
family's own substrate) refuses `end <= start`. A breath sits BETWEEN two graphemes: it
has no characters of its own, so neither shape can honestly hold it. It ships instead as
its own small, POINT-shaped record — `Section`-scoped by id, `Document`-level array
(`StudioDocument.breathMarks`) — drawn as a `Decoration.widget`, the exact mechanism the
already-shipped pronunciation guide and delivery marker use (`chrome.ts`).

### What was built

**The model.** `packages/core/src/breathMarks.ts` (new, pure): `BreathMark = { id,
sectionId, position }`, `captureBreathMark` (grapheme-boundary validation, the
`captureDurableTextRange` shape without the quote), `readBreathMarks` (tolerant read),
`remapBreathMarks` (the point-shaped sibling of `textMarks.ts`'s own `remapTextMarks`:
the SAME common-head/common-tail-delta arithmetic, applied to one offset instead of a
`[start,end)` pair — a mark in the untouched head keeps its offset, one in the untouched
tail shifts by the length delta, one in the changed middle is dropped, because there is
no quote to fall back on and therefore no honest "detached" state to report), and
`breathMarkPositionIssues` (structural validation, reused by both `document.ts`'s
`breathMarkIntegrity(doc)` and `ktb.ts`'s archive parse).

**The full lifecycle, mirroring the pronunciation guide's own stages (ADR 0073) —
capture, the one `updateSection` re-anchor funnel, Cut slice/restore, `.ktb` validate +
identity claiming, Duplicate/import remint — built in `packages/core/src/document.ts`:**
`createBreathMark` (capture), `removeBreathMark`, `breathMarksForSection` (query),
`remapBreathMarksForSection` (the funnel `updateSection` calls alongside every anchored
family's own re-anchor — **the one place this family's shape bit**: because a plain-offset
remap needs the OLD body to diff against, and every anchored family's own reanchor
function reads the CURRENT body straight off `doc.sections` (it searches the new text for
its stored quote, so it never needed the old string), `updateSection` was quietly
replacing a section's body BEFORE this funnel ran — so the first version of this remap
diffed the new body against itself and silently did nothing. Fixed by having
`updateSection` capture the pre-patch body in an outer-scope variable and pass it through
explicitly; caught by a real test (`breathMarksDocument.test.ts`), not by inspection),
`removeBreathMarksForSection` / `restoreBreathMarks` (Cut, mirroring
`removeRangeCommentsForSection`/`restoreRangeComments` — a whole section's body is kept
verbatim in the Cut record, so no offset rebasing is needed, unlike `sliceTextMarks`),
`breathMarkIntegrity` (doc-level wrapper). `duplicateDocument` gained a `breathMarkId`
option (mirroring `heldBeatId`) and remints on copy. `packages/core/src/ktb.ts` gained
`parseBreathMarks` (wired into `KtbCut` and the ONE document-parse funnel,
`parseVersionSnapshot`, which both a live document and a version snapshot go through) and
a `claimBreathMarkIdentity` closure in `validateKtbAggregate` — simpler than a comment's
own (one id, no paired anchor id, since a breath mark IS its own whole identity).
`apps/studio/src/shared/persistence/cutsStore.ts`'s `Cut` and
`apps/studio/src/shared/persistence/ktbArchive.ts`'s import-remint path (`RemappedDocument`,
`remapImportedDocument`) both got the same treatment, mirroring `comments` exactly.

**The rendering.** A new pure arithmetic function, `bodyPointPosition` in
`apps/studio/src/pages/editor/canvas/find.ts` — the single-offset sibling of
`matchRanges`, which refuses a zero-width match on purpose (the same rule
`normaliseTextMarks` applies). `chrome.ts` gained a `breathMarks` field on `CanvasChrome`
and a widget-drawing loop, right beside the pronunciation guide's own: `side: 1` (drawn
just after the point, the guide's own convention), `stopEvent`/`ignoreSelection` (furniture,
never part of the writer's selectable text), fingerprinted in `chromeSignature`.
`sectionTools.ts` gained `buildBreathMarkMarker` — a small `<button>`, text content `/`
(the trade's own plain diagonal stroke), built exactly like `buildPronunciationMarker`
and `buildDeliveryMarker`: no SVG at all, since the corpus's own form for this mark is
typographic, not an icon. **The one deliberate difference from the two precedents: a
click REMOVES the mark directly** (`onRemoveBreathMark`), rather than opening a record —
a breath mark has no other home to open (no Deliverables list, unlike a pronunciation
term), so direct removal is the honest "reversible manipulation" ADR 0003 asks for.
`ProseCanvas.tsx` reads `activeDocument.breathMarks` directly (a top-level field, not
`deliverablesOf`, since it is not a deliverable). `.ed-breath-marker` in `marks.css`:
untinted (`--w-ink-secondary`, never a `--w-chart-*` accent) — unlike the pronunciation
guide and the delivery marker, a breath mark is not a member of any anchored-record
family with its own colour identity, so it stays a plain, restrained typographic cue.

**The insert gesture — a POINT, not a selection.** `edit.addBreathMark` (`commands.ts`,
Insert menu, `group: 'notes'`) shares Held Beat's OWN gate shape
(`selectedSection != null`), not the selection-based gate every row above it in Insert
needs — because a breath mark, unlike a comment or a pronunciation guide, does not attach
to any particular WORD; it belongs at a point the writer's caret is already standing at.
`readInsertPoint` (new, `useProseCanvas.ts`/`find.ts`'s `bodyOffsetAt`) reads the
COLLAPSED caret OR, when a real selection exists, its END — which is what lets the SAME
command reach the manuscript's right-click "Selection" menu (`contextMenus.ts`) too:
D2's own rule keeps the browser's native menu on a bare caret (ADR 0003's option C), so
the studio's menu only opens over a real selection, and a right-click there places the
mark at the selection's end — the honest "here" a right-click over words can offer.

### Availability — the same spoken-script gate Emphasis uses

**Greyed, never hidden**, worded exactly like `edit.mark.emphasis`'s own two-tier
sentence (`BREATH_MARK_SURFACE_WHY = 'This format does not use Breath marks.'`,
`commandFacts.ts`): the generic "no section to act on" condition first
(`edit.addHeldBeat`'s own sentence), the format-specific one second. The format gate
reuses the SAME already-computed `spokenSurface` fact
(`Format.editorSurface === 'teleprompter'`) Emphasis added to `EditorCommandBridge` —
no new pack field, per the feature-availability-is-data rule.

### §A9 — resolved: display-only, no clock injection

Confirmed against the grounding's own evidence (§A9, medium-high confidence): a breath
mark is a reading cue, never an authored duration. This build touches NONE of
`preview.ts`'s `previewChapters`/`derivedChapters`, the two speaking-clock functions
(ADR 0015), or `targets.ts`'s word-budget arithmetic — all of which already price
pauses/breaths as the flat 15% allowance `helpContent.ts` and `targets.ts` already
describe, confirmed unrelated by reading both files. `breathMarksDocument.test.ts`
proves the point directly: `toPlainText`/`toMarkdown` of a marked document are
byte-identical to the unmarked one.

### Vocabulary

Checked directly: "Pause" already means the Preview/Teleprompter transport's Play/Pause
control (`PreviewLens.tsx`, `TeleprompterLens.tsx`), and "pause"/"pauses" is also
ordinary descriptive prose across the corpus (`craft.ts`, `pace.ts`, `targets.ts`,
`helpContent.ts` — the 15% timing allowance is literally captioned "Pauses and breaths").
Per the grounding's own C4 recommendation, the writer-facing label is **"Breath mark"**,
never bare "Pause" — so the mark introduces no collision to guard: it never writes the
word "pause" anywhere a writer reads. A `vocabulary.test.ts` row reserving bare "pause"
was drafted and then DELIBERATELY NOT KEPT: the word's ordinary-English use is too
pervasive (four legitimate hits outside the transport control, in `packages/core/src`
alone) for a reserved-word row to be the right tool — unlike `reel`/`thread`/`youtube`/
`emphasis`, "pause" names no specific studio concept a writer could confuse with another.
The real protection is simpler and already in place: this feature's own label is never
the bare word.

### Help — a second, un-swatched block, not a sixth legend row

The MARKS LEGEND (`helpContent.ts`, ADR 0079/MAP-008) is a CLOSED set of the five
`--w-chart-*`-swatched, View ▸ Marks-governed underline kinds — `helpContent.test.ts`
asserts its exact five-item composition. A breath mark is furniture, not a toggle, and
carries no swatch, so it was tried inside that block first and correctly rejected by the
test; it now lives in its OWN `facts` block immediately after, with its own one-line
intro paragraph, keeping the legend's closed assertion true while still documenting the
mark in the same "here is what each one looks like and why" spirit.

### `PUBLISH_BUILDER_REVISION` — NOT bumped

Confirmed unchanged: `2026-08-23h`. Breath marks touch no export path at all — not
`export.ts`'s `toAutocue`/`toPlainText`/`toMarkdown`, not `deliverableExports.ts`'s
CSV/HTML builders, not `publish.ts`'s packet. §A9 settled this as display-only, so unlike
the pronunciation guide (which DID reach the teleprompter and a CSV column, and so DID
need §5 handling) this mark reaches no packet a writer hands off. **Scope decision, not
in the brief:** the teleprompter DISPLAY of breath marks (mirroring how
`AutocueLine.guides` carries the pronunciation guide into `TeleprompterLens.tsx`) was
NOT built in this piece, to keep the change to one committable, gate-green unit — the
canvas is the complete, required surface; teleprompter display is a real, scoped
follow-on, not a defect, and is named here so it is not lost.

### Guard-table outcomes

- **`vocabulary.test.ts`.** Unaffected — no new row (see above); verified green.
- **`patterns.test.ts`.** Unaffected, verified green. The breath-mark button is a plain
  vanilla-DOM `<button>` built the same way `buildPronunciationMarker`/
  `buildDeliveryMarker` already are — no JSX `<svg>`, no new interactive pattern.
- **`precedents.test.ts`.** Unaffected, verified green. No new file matching the
  `View|Lens|Window|Page|Panel|Dock|Reader|Tab` suffix pattern was created.
- **`helpContent.test.ts`.** Green — the marks-legend test's exact five-item assertion is
  untouched; the new content lives in its own block (see above).
- **`studio:a11y` (jsx-a11y strict + patterns).** Green, no new exception.

### Feature Register

No `FR-U###` row moves — same reasoning as piece 1 (PERF-028/STAGE-001 are Atlas item
codes, not Feature Register ids).

### Tests

New: `packages/core/src/breathMarks.test.ts` (19 tests — the pure arithmetic: grapheme
validation, capture, tolerant read, the head/tail-delta remap including the
untouched-head/shifted-tail/dropped-middle cases, and integrity) and
`packages/core/src/breathMarksDocument.test.ts` (8 tests — the document-level lifecycle:
capture/query/remove, remap through the real `updateSection` funnel — the test that
caught the stale-old-body bug above — Cut slice/restore with an id-clash refusal,
integrity, Duplicate remint, and export-cleanliness). Updated:
`apps/studio/src/app/contextMenus.test.ts` (the Selection-menu row-order assertion) and
`apps/studio/src/pages/help/helpContent.ts`'s test coverage confirmed unaffected by
inspection above.

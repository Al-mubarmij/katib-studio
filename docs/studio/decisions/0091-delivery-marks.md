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

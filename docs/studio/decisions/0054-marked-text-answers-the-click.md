# 0054 — Marked text answers the click

**Status:** Accepted (2026-08-21, the owner's test-feedback pass). Its row-first way back for a source passage is revised by ADR 0244 point 5 (2026-09-26): a ⌘-click opens the source beside the writing, at the words. **Closes OPEN-QUESTIONS
B9(1)** (the shot passage's missing canvas voice, deferred by the ADR 0025 addendum) **and
B7f** (the three hand-copies of "reveal a Properties row" — this decision would have added
the fourth, which is B7f's own stated trigger). **Extends ADR 0028** (the marks ladder — a
fourth anchored rung, and the priority table grown past Find).

**Relates to:** ADR 0003 (direct manipulation over ceremony) · ADR 0013 (one fact, one home
— the record keeps its one home; the mark becomes a way IN, never a second home) · ADR 0019
(durable anchors) · ADR 0025 addendum (anchored shot rows) · ADR 0028 (one KIND, one voice;
the nothing-had-chosen-that lesson) · ADR 0050 (marking stays put; the "Open it" notice) ·
research: `annotated-text-interaction.md`.

## Context

The owner's test pass reported: clicking commented text does nothing; clicking shot-list
text does nothing; the same words can carry several records with no way to tell; and
proposed hover-revealed icons. The research checked seven tools (Docs, Word, Notion,
Confluence, Scrivener, Ulysses, Final Draft) and found:

- **Click-opens-the-record is the standard in all seven.** Scrivener is the architectural
  match (comments in a side panel): click the highlight → the Inspector opens and the right
  comment lights up. Word adds the anchor→card emphasis; Docs documents tap-the-highlight.
- **Hover icons: refuted as stated, confirmed in intent.** The standing cue is the
  persistent tint/underline; icon forms are persistent margin markers, never hover-born;
  no modern default previews at the text. So hover changes nothing here — no cursor
  change, no tooltip.
- **Overlap is disambiguated on the record side, never the text** (Final Draft's counted
  marker; Confluence's plural "related comment(s)"). No tool paints N voices on one range.
- A latent defect: classes merge onto one span (prosemirror-view), the underline rungs
  fight over `text-decoration`, and FILE ORDER silently decided — ADR 0028's exact
  pathology, unclosed past Find.

## Decision

### 1. The shot passage gets its canvas voice (closes B9(1))

A fourth anchored rung: attached shot-row anchors decorate as `pc-shot-passage`, a 1px
**dashed** underline in `--w-chart-3` — chart-1 was refused because its value IS the find
ring's own colour, chart-5 because red under words reads as a verdict (ADR 0004); the
reasons live in `marks.css`. Detached draws nothing, exactly like its three siblings.
`View ▸ Marks` gains the row, default on, its label read from the same deliverables-pack
lookup the selection bar uses — no new noun, and the vocabulary table agrees.

### 2. The priority table grows past Find (ADR 0028's lesson finished)

Co-resident underlines are now CHOSEN: ladder-rung order wins (source link's solid >
screen note's dotted > shot passage's dashed), written as compound rules with their reason,
including the triple; the find-current rule now beats every compound **by specificity**,
never file order. `marks.priority.test.ts` covers every pairing, the triple and the find
compounds; three rules were falsified in place to prove their tests bite.

### 3. Click on a marked range opens its record — and the caret still lands

ProseMirror's own `handleClick` (fired after the caret settles — the reason mousedown was
not used is in the code) resolves every anchored record covering the clicked position from
the ONE decoration builder the paint itself uses — so the click can never see a mark that
is hidden by View ▸ Marks or detached. The caret lands as always (Docs and Word both do both).
A click that opens a record lands the caret itself and claims the event, since an unclaimed ⌘-click
lets ProseMirror select the whole paragraph (ADR 0139, CX-1, 2026-09-26); every other click is only observed.

- **One record** → its one home: a comment or source link reveals the Properties dock and
  **lights that record's own card** (Scrivener's shape; Word's emphasis); a screen note or
  shot row runs the exact `openScreenNote`/`openShotRow` route ADR 0050's "Open it" notice
  runs — the mark is the standing way back that notice offered once.
- **Several records** → one small chooser at the pointer, rendered by the ONE
  `ContextMenu` implementation, labelled "Marks" (the View-menu family's own name), one
  row per record worded by the Findings panel's own factored label-and-quote composition
  joined with the studio's standing em-dash. The record side disambiguates; the text
  never does.

### 4. One reveal, four callers (closes B7f)

`revealInProperties` — one discriminated-union entry point and ONE effect — replaces the
three hand-copies (`editSectionRole`, `openLockDraft`, `showRuntimeTarget`, behavior
preserved, their tests untouched) and carries the new comment/source-link reveals. The
Inspector scrolls the right card into view and pulses it **without moving focus** (the
caret just landed in the writing); the jump-pulse itself was extracted to `pulse.ts` so the
section pulse and the card pulse are one voice (reduced-motion honoured).

## Named as deferred (ADR 0008)

- **Margin/gutter icons and a comment-density mode** (Docs' Minimize-to-icons, Final
  Draft's counted marker as a standing indicator): real precedent, a bigger presentation
  decision, the owner's to adopt.

## Consequences

The sticky notice remains the offer at creation; the mark on the words is now the standing
door. Findings keeps its jump list. Clicking places the caret exactly as before — proven in
a live browser with the pulse instrumented. No `FR-U###` row moves: a way into records the
studio already holds is not a new capability.

## Corrected the same day — a row names the record's own kind

The first cut worded chooser rows by their Findings CATEGORY, and the owner found the
failure within the hour: an on-screen text and a quote card are both category "Screen
notes", so stacking the two produced two identical rows — the chooser could not do the
one job it exists for. Fixed at the wording rule: a row names the record's OWN KIND in
the pack's words (`On-screen text` / `Quote card` / `Shot list` from the pack lookups;
`Comment` and `Source passage` from their own commands' nouns), the composition keeps
the Findings voice (the quote marks, the standing em-dash), and the quote is
display-trimmed so a stored trailing space is not a menu row's typo. Findings keeps its
category stamps — a group heading over grouped rows is a different job from telling one
row from its twin. Pinned by the exact failing case in `anchoredRecords.test.ts` (two
screen notes of different kinds must read as two different rows); verified live by the
owner.

## Reversed in part — 2026-08-27 (owner decision, ADR 0139)

§3's PLAIN-click-opens half is reversed by
[ADR 0139](0139-annotated-text-edits-like-text.md), on the owner's 2026-08-27 ruling:
a plain click on a marked range now only places the caret, and the record opens on
**Cmd (Mac) / Ctrl (Windows) + click** — the LINK convention (Word's own
Ctrl+Click-to-follow, VS Code's go-to-definition) chosen over this ADR's COMMENT
convention. Both are real; the survey above stands as evidence of the comment family,
not an error. Everything else here — the shot passage's rung, the priority table, the
observation-only handler, the one shared decoration builder, the chooser, the one
reveal — is unchanged. Do not "fix" a plain click back to opening the record: that
would revert an owner decision (see CLAUDE.md's owner-decisions-outrank-records rule).

## Extended — 2026-08-27 (owner register row 38: comments read and write properly)

**Grounding:** `research/comment-review-surfaces-and-add-flow.md` (G19,
`reference/build-wave-grounding-2026-08-27.md`). The owner's point: the Comments card
has no way to ADD a comment, and reading or writing a long one needs a real view, not a
cramped card.

**What the research found, checked against Google Docs and Word:** the ADD flow already
matches the real convention — Docs itself has no way to start a comment from its own
sidebar either; selection-first (toolbar, context menu, or shortcut) is the standard,
and this studio already does that. So the gap was never the entry point; it was two
things this ADR's own mechanism already had a shape for.

**1. The add flow gets the SAME reveal this ADR already gives an existing card.**
`CommentsGroup` (`InspectorTab.tsx`) now scrolls-then-pulses its own compose form —
`startPulse`, this ADR's one voice — the moment a live selection lands on a section
that is showing, keyed to the selected words so re-rendering (typing the draft) never
re-pulses and a genuinely new selection always does. One reveal effect, a second
target, not a second mechanism: `revealInProperties`'s four callers become, in spirit,
a fifth — the compose form answers "a selection just went live" the way an existing
card already answers "a mark was clicked."

**2. Long comments now grow instead of hiding behind a scrollbar.** Both comment
fields — an existing comment's own textarea and the compose form's — were a fixed
~4rem well the writer had to drag open by hand to read a long note. They now use
`useAutoGrow` (`shared/autoGrow.ts`), the SAME shared mechanism `MaterialReader.tsx`'s
reading body already uses for the identical problem: the field grows to its real
content height, `overflow: hidden` in `properties.css` matching `.mr-text`'s own rule
exactly. This is the legibility half of the owner's complaint, closed at both fields —
adding a comment and reading one back are the same field now.

**3. The whole-document review surface — flagged, not decided, exactly as G19 left
it.** Google Docs' "Open all comments" sidebar and Word's Review-pane List view are
both real, RIGHT-docked precedents for a single whole-document comment list. Building
one here would mean picking its HOME, and G19 explicitly did not: that choice sits on
**OPEN-QUESTIONS §A11** (the Shelf/Findings naming and its own "checks dock right, not
bottom" fork) and **§A13** (the Inspector dock itself under live owner review, "I'm
questioning it," 2026-08-24) — both still open, both about to be decided by the owner
directly. Building a new surface now would mean guessing an answer the owner is about
to give directly, which the working rules refuse. **This stays parked**, named here so
it is not lost, not silently dropped.

**A correction to G19's own research, found while building this:** the grounding
pass's claim "no file renders every comment in the document in one list" is not quite
right — `FindingsPanel.tsx` (mounted in `Shelf.tsx`) already renders every OPEN comment
across the WHOLE document (not scoped to one section), with the full body text, a jump
that opens the Inspector's own card (`EditorPage.tsx`'s `onJumpComment`). It is not the
precedent-matched surface G19 describes (it is bottom-docked, mixes comments with
findings/promises/source links in one flat scan list, and drops Resolved comments
entirely) — but it is real, existing, whole-document reach for comments today, and
whoever resolves §A11/§A13 should weigh it alongside G19's own Docs/Word citations
rather than starting from "nothing exists."

**Guard:** `standingProse.test.ts`'s line-keyed table for `InspectorTab.tsx`'s one
value-qualifier `.w-note` moved with this edit (1450 → 1499) and was updated in the
same commit — a line-number shift, not a content change.

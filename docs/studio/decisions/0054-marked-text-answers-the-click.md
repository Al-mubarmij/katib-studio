# 0054 — Marked text answers the click

**Status:** Accepted (2026-08-21, the owner's test-feedback pass). **Closes OPEN-QUESTIONS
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
is hidden by View ▸ Marks or detached. The handler never claims the event: the caret lands
as always (Docs and Word both do both).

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

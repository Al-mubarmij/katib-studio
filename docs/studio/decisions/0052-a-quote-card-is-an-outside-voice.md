# 0052 — A quote card is an outside voice, pinned by position

**Status:** Accepted (2026-08-21, owner) — item #5 of the owner-directed de-personalization pass. **Supersedes ADR 0032** (the three labelled states) and **revises ADR 0025** (the on-screen preview frame gains a picture slot).

**Relates to:** ADR 0004 (honest labelled values, never a verdict) · ADR 0008 (complements ship together; nothing dropped by omission) · ADR 0013 (one fact, one home; greyed-with-a-reason, never hidden) · ADR 0019 (the durable-range substrate and visible detachment) · ADR 0020 (exact Material-passage links) · ADR 0024 (the mock-frame drawing law) · ADR 0025 (the anchored on-screen-text/quote-card family this reshapes) · ADR 0026 (`FR-U166` Direct quotation, `FR-U251` Rights on a Material).

## Context

The de-personalization audit (`research/on-screen-text-and-quote-graphics.md`) checked the studio's quote-card design against how the trade actually authors on-screen quotations. Two findings mattered:

1. **Keep the two kinds.** A lower third (name + role) and a quote graphic (a quotation with speaker + source) are genuinely distinct broadcast objects. Right, standard, not to be merged. Untouched here.
2. **The three-state "Card shows" chooser is over-built.** ADR 0032 (decision D6) gave a quote card's text three labelled states — the script's words (default), the linked source's Direct quotation (live-derived), or the writer's own — chosen through a visible radio list. The audit found **no real quote-graphic tool asks "which of three sources does this text come from?"** They give **one editable quote field**, and richer newsroom systems add the ability to **pull** the source's recorded words into it. The third state, "Your own words," was functionally just "the field is editable."

The owner's reframe, adopted into `roadmap.md`: a quote card is **a citation of an outside voice shown at a moment in the script — its own words (typed or pulled from a source Material), pinned by a highlighted position (the anchor marks WHERE, not the text), in a standard static frame with a picture slot.** The "script's / source's / your own words" chooser is **cut** — the script quoting its own narration is nonsense, and "your own words" is redundant.

## Decision

### 1. The anchor is the POSITION; the card's text is its own field

`anchor.quote` stays as the durable-range substrate — it detaches visibly when the writer rewrites the line (ADR 0019). But for a quote card it is now understood as a **position**: it marks WHERE in the video the card appears, not what the card says. The card's words are `quoteText`, one editable field carrying an **outside voice's own words**, which the writer authors.

This narrows ADR 0025's "the quote is never a field" to what it was protecting (the ANCHOR is never a field) — the same narrowing ADR 0032 made, now finished: what a card **prints** is its own field, and it is no longer defaulted from the script.

### 2. The three-state chooser is cut; the pull is a one-time COPY

`quoteFrom` and the `ScreenNoteQuoteState = 'script' | 'source' | 'edited'` triad are removed, along with `screenNoteQuote`, `ScreenNoteQuoteChoice`, `QuoteSourceBlock` and `screenNoteQuoteStatement`. The card has **one editable field** (`quoteText`).

Getting the source's exact words into it is a **pull**: `screenNoteSourcePull` resolves the exact passage link touching the anchor (the same `linkTouchingNote` the attribution line uses, so a card can never pull from one Material while attributing to another) and reports whether words are `available`, or why not (`no-quotation` / `no-link`, each fixed in a different place). `pullScreenNoteSourceQuote` **copies** the available quotation into `quoteText`.

**It is a copy, not a live link — the owner's call (2026-08-21).** ADR 0032's `'source'` state derived the Material's words live so a card "could not drift." The reframe trades that for the trade standard: one field the writer owns and edits, filled once by the pull. A creator is responsible for a quote they put on a card; a copy they can edit is how every quote-graphic tool works, and it removes the mode the reframe exists to cut. The **attribution line** (`screenNoteSource`, the `secondary` field falling back to the linked Material) still derives live — where words came from is provenance, which is not the same as the words the writer chose.

### 3. The static frame gains a picture slot (revises ADR 0025)

The quote-card preview frame (`QuoteCardFrame`) gains a **labelled picture slot** — a dashed placeholder reading "Photo of {speaker}" (or "Photo") beside the quotation, in the standard quote-graphic shape (a portrait next to the quote). It is a **slot, never a picture and never a file**: no font, no colour, no image, the same drawing law as the packaging preview (ADR 0024) and the whole `ScreenNotesView` design. The frame draws `quoteText` (the authored words), never `anchor.quote`. The lower-third frame is unchanged — the reframe named only the quote card.

### 4. Existing cards fold forward by tolerant reading, not migration

The reader (`readScreenNotes`) drops the old `quoteFrom` key and keeps `quoteText`. **This is the semantically correct fold, not a lossy one:** the only cards that ever carried writer-authored text were the old `'edited'` ones (in `quoteText`), and those carry forward exactly; a card that merely *showed* the script's or the source's words had authored none, so it reads as an empty card the writer now fills — which is what the reframe means. Nothing on disk is rewritten until the writer next saves. Following #4's lesson (a single-writer local studio has no old-shape data to justify migration machinery), there is no `quoteFrom → quoteText` fabrication; the reader is simply tolerant.

## Consequences

- Core `documentDeliverables.ts` loses `ScreenNoteQuoteState`, `ScreenNoteQuoteChoice`, `QuoteSourceBlock`, `screenNoteQuote`, `screenNoteQuoteStatement`, `setScreenNoteQuoteFrom` and the `quoteFrom` field; gains `ScreenNoteSourcePull` + `screenNoteSourcePull`. `document.ts` loses `setScreenNoteQuoteState`, gains `pullScreenNoteSourceQuote`. `quoteSourceLookup`, `QuoteSourceMaterial`, `linkTouchingNote` and `screenNoteSource` are kept.
- The three quote-card exports (`quoteCardsText`, `quoteCardsHtml`, `editorHandoffHtml`) read `quoteText` directly and drop the "which words" statement/column.
- The view (`ScreenNotesView`) replaces the `QuoteTextChooser` radiogroup with one `QuoteCardText` field plus the pull affordance; the provider/EditorPage/DeliverablesView swap `setScreenNoteQuoteState` for `pullScreenNoteSourceQuote`. CSS `.dl-shows*` is removed for `.dl-quote-edit*` and a `.dl-frame__slot`.
- **No `FR-U###` row moves.** Reshaping a shipped feature is not a recovered capability. `FR-U166` (pull the Direct quotation) and `FR-U264` (per-section delivery) are unaffected.
- Browser-verified in a fresh tab: marking a passage adds a card that stays in the script with the "Open it" notice; the card editor shows the position, one "The quote" field, the pull-when-no-link affordance, Speaker and Source, and **no radiogroup**; the preview draws the authored words with a "Photo of {speaker}" picture slot in a row, zero images, zero console errors.

## Not included, deliberately (ADR 0008 — named, not dropped)

- **The lower-third frame gets no picture slot here.** The reframe named the quote card; a headshot slot on the lower third is a reasonable follow-up but out of this item's scope, and adding it uninvited is the scope-creep the pass warns against.
- **No confirm before the pull overwrites a typed quote.** The pull is a clearly-labelled, single, undoable action (⌘Z); a confirmation dialog for an undoable copy is ceremony (ADR 0003).
- **The `'source'` live-derivation is gone, not deprecated behind a flag.** Its one honesty property (a card that cannot drift from its Material) is a real loss, recorded here; the owner weighed it and chose the trade-standard editable field. If a live-linked card is ever wanted again, it is a new decision with its own ADR.

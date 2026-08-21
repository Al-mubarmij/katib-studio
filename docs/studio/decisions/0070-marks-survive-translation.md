# ADR 0070 — Marks survive translation, read-only (LEX-038)

- Status: accepted
- Date: 2026-08-21
- Phase: Phase 3 — Arabic & translation, wave 1 (Atlas **LEX-038**, fourth item)
- Supersedes / relates: extends ADR 0053 (translations aligned by section) and ADR 0054 (a
  click on an annotated range opens its one home — this reuses that exact route); reads the
  anchor lifecycles ADR 0025 and its addendum already established for comments, screen notes,
  shot rows and exact source links; follows ADR 0004 (no invented visuals, no scores) and
  ADR 0008 (nothing on disk is rewritten under the writer).

## Context

The owner adopted the Atlas's Arabic/translation wave-1 set, in a stated build order:
COMIC-010 → LANG-011 → LEX-035 → **LEX-038**. Today, a section's comments, shot-list
passages, screen notes and exact source links show only on the manuscript canvas and their
own deliverable views. Once a writer opens the Translations grid to work through a section
paragraph by paragraph, none of that shows: a line that carries a fact-check comment, a shot
mark, an on-screen-text note or a linked source reads exactly like a plain, unmarked line,
so translating it can silently leave those notes behind unread.

The trade's own standard answers the underlying question directly. XLIFF 2.0's inline
elements (`<ph>`, `<pc>`/`<ec>`, `<mrk>`) each carry an explicit id, and the standard expects
the TARGET segment to reuse the SOURCE's own ids — tooling (Trados, memoQ) verifies exactly
this. The standard's own framing: **a mark is an identity that survives translation**
(`research/transcripts-captions-and-translation.md`, "Marks survive translation").

## Decision

Surface a source paragraph's already-anchored records beside its pair in the Translations
grid — read-only, source-side only, no new data.

1. **No new anchor family, no per-paragraph identity.** The studio's `RangeAnchor`-based
   records already carry a stable id independent of any translation and already anchor to
   the SOURCE `section.body` only, which is exactly the "identity survives" property XLIFF
   states. LEX-038 is a READER, not a writer: it maps each of a section's already-anchored
   comments, exact source links, screen notes and shot rows onto the source paragraph whose
   range its ATTACHED anchor overlaps, and shows that mapping. Nothing is stored that did
   not already exist; the target string is never touched and carries no marks of its own.

2. **The mechanism, at core level.** A new pure reader, `sourceMarksByParagraph(section,
   comments, passageLinks, screenNotes, shotRows)` in `packages/core/src/documentDeliverables.ts`,
   splits `section.body` on a blank line — the identical capturing split
   `TranslationSectionRows`' own `splitBody` uses — and returns, per paragraph index, the
   records whose anchor `overlaps` that paragraph's `{start, end}` range. `overlaps` (already
   private in this file, serving the quote card's own source-pull) is exported rather than
   given a second implementation. A DETACHED anchor is excluded: its position is no longer
   known, so it cannot be attributed to any one paragraph — the same posture the shot list's
   own detached warning already takes about its passage.

3. **The form reuses shipped controls only — no new control.** The shot list's own
   `.dl-locator` button (an underlined, clickable, keyboard-focusable text control) holds a
   `.w-stamp` count — "1 mark" / "2 marks" — on the source cell (`.dl-tr-source`'s own
   `.dl-tr-cell`), shown only when that paragraph carries at least one mark. **Persistent and
   clickable, never a hover reveal, never a colour tint**: `research/annotated-text-interaction.md`
   (the same 2026-08-21 pass) already checked seven tools against the owner's own "small icons
   on hover" proposal and found persistent-plus-click the convention, refuting hover for this
   exact kind of surface; that verdict is reused here rather than re-litigated. A count, not a
   list of kinds, is the label — several records at once are disambiguated on the record side
   at the moment of the click, that entry's other verdict, not by naming them in the badge.

4. **The click reuses the SAME route a canvas mark click already takes — no new navigation.**
   `DeliverablesViewProps` gains `onOpenAnchoredRecords`, the exact function `EditorPage`
   already hands `ProseCanvas` (ADR 0054): one record opens its own home directly (a comment's
   Inspector card, an exact link's Sources row, a screen note's or a shot row's own view via
   `openScreenNote`/`openShotRow`); several raise the identical pointer chooser a canvas click
   already raises. The Translations grid never decides where a record opens; it only ever
   hands over records it already read.

5. **Content and bidi.** The count text ("N marks") is UI chrome in the studio's own working
   language; the source paragraph beside it keeps its existing `<Bidi>` wrapping unchanged.
   Nothing about this feature is Arabic-specific — it reads whichever language the section's
   own prose is written in, the "gate on the real condition" rule applied to "there is no
   condition here to gate on": every section can carry marks, in either script.

## Consequences

- A writer working the Translations grid line by line can now see, and open, every comment,
  shot mark, on-screen-text note and exact source link that line already carries — nothing
  further to type, nothing new to keep in step, since the mapping is derived fresh every
  render from records that already exist.
- No AI, no scores, no colour verdicts (ADR 0004): a plain count and a plain click.
- **Deferred, named (ADR 0008):** paragraph-grain identity for a MARK created FROM inside the
  Translations grid (e.g., commenting on a translated line itself) — out of scope; this
  feature only reads the source's own existing anchors, it does not let a writer anchor a new
  one from this surface. The translator's note (LEX-036, queued) and do-not-translate
  (LEX-037, queued, EXACT PHRASE grain) are separate, later items on the same page.

## Verification

Gate green (`pnpm -r typecheck`, `@katib/core` + `@katib/studio` tests, lint, build, Feature
Register, `studio:a11y`, `git diff --check`). Core: `sourceMarksByParagraph` proved in both
directions (a mark on paragraph 1 shows on paragraph 1 and not on paragraph 2; a section with
no marks returns an empty list per paragraph; every anchored kind is counted on a shared
paragraph; a detached anchor is excluded; a blank section returns one empty paragraph without
throwing). Studio: a DOM test renders the real `Translations` view with a marked source
paragraph and asserts the locator appears only on that paragraph's own source cell, the count
badge counts correctly across mixed kinds, and a click hands the exact records and pointer
position to `onOpenAnchoredRecords` — the same route a canvas mark click already uses. No
`FR-U###` row moved (Atlas **LEX-038** adopted, not a recovered capability).

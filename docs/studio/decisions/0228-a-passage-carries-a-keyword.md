# ADR 0228 — A passage carries a keyword

- **Status:** Accepted
- **Date:** 2026-09-11
- **Numbering:** 0228, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0223 §1 item 2 (C0 instrument 2), ADR 0020 (the exact Material
  passage link, which ADR 0223 miscites as ADR 0077), ADR 0193 (keywords on sections),
  ADR 0011 (the save model), ADR 0046, ADR 0039, ADR 0004, ADR 0222 §2, §3, §7, §8.
- **Answers:** roadmap C0 instrument 2, piece one of three.

## Context

A copywriter reads four to six interviews and only then goes back over all of them at once,
marking the phrases that keep recurring
(`research/copywriting-discovery-the-copywriters-day.md` F8b), before a word of the draft
exists. The studio's only record about a source passage was `MaterialPassageLink`: one
passage tied to one manuscript range.

## Decision

### 1. The mark is its own record, not the link with an optional half

The brief preferred making `MaterialPassageLink.manuscript` optional. Read against the code,
that is the worse of the two. `link.manuscript` is read at about eighty-five places in
seventeen files, and three of those readers are guards whose job is to prove both halves are
there: `materialPassageLinkIntegrity` (`document.ts`), `parsePassageLinks` (`ktb.ts:604`),
and the identity ledger, which keys a link by its manuscript anchor id and section id
(`ktb.ts:1453`). An optional half puts a second branch in each and weakens a guard that
catches a corrupt archive today. So the mark is a sibling record over the same anchor:
`MarkedPassage { id; material: MaterialRangeAnchor; keywords: readonly string[]; createdAt }`,
held at `StudioDocument.markedPassages?`, optional and residue-free, the posture
`Section.threads` takes (`derivedDocument.ts:123`). Every stored link written before this
stays valid unchanged. `keywords` is never empty: the last keyword off a passage takes the
record with it, because a mark with no keyword says nothing.

The strings are the vocabulary a section carries (`Section.threads`, the Inspector's
Keywords), so `documentKeywords` reads both halves as one list and `jobKeywords` does the
same over the documents a caller loaded.

### 2. The picker is the studio's keyword field, not a third combobox

The grounding said to reuse `AtMenu`'s list. Checked against the code, `AtMenu` is welded to
ProseMirror: its caret rect, its key box, its ARIA host and its rows all come from the
canvas, and a Material's body is a `<textarea>`. And the studio already ships a keyword
picker for this vocabulary: the Inspector's Keywords card, an `<input list>` over a
`<datalist>` of the keywords in hand. That is the browser's own combobox, so it adds no
fourth hand-written one. It moved to `pages/editor/KeywordField.tsx`, both callers use it,
and `patterns.test.ts` gains a row naming that file the one home, with `datalist` as the
signature a second copy must write.

The control sits under the source's text, unavailable until words are selected, naming the
words in hand: the shape this surface's other selection act already takes ("Link
selection"). Selecting those words again shows what they carry, each with its own remove.

### 3. The mark is written on a press, which is not autosave

ADR 0011's rule is that a durable checkpoint happens only on an explicit save. A mark is an
edit like any other: the writer presses "+ keyword" and names the word, the change goes
through the provider's one `applyEdit` door onto the undo stack, and the checkpoint is still
⌘S. Nothing is written from a selection alone, as with a link today.

### 4. The reading, and the availability

The source's page and pane list its marked passages grouped by keyword, each row jumpable to
its place in the text (the jump is the body's own selection, the offset pair every anchor
here is measured in). A row also linked into the script says so, read from `passageLinks`
rather than stored twice. No cross-material board yet.

Availability is universal on the real condition (ADR 0222 §7): a project that declares
`'materials'` in `rootNodes` has sources to mark, and the studio already carries keywords on
sections, so a video project's writer marks interview passages the same way. Nothing is
declared at type level; piece two decides the board's declaration.

### 5. What is out

- The board across every source, and merging two keywords into one: piece two.
- Inserting a marked passage into the draft with its citation: piece three, an act on
  the passage rather than a drag. Airstory's Cards
  (`research/copywriting-discovery-tools-of-the-trade.md` F7) describe an application
  sunsetted in February 2019, so no live drag exists to copy. This ADR expected the
  command registry to be its home; ADR 0230 found the registry cannot see a Material
  body's selection and put a button on the passage instead.
- Any grouping the studio works out for itself: Dovetail's AI clusters and Enterpret's
  frequency weights are both in F25 and refused here (ADR 0004).
- "Tag" as a noun: Packaging owns Tags (`PackagingView.tsx:515`) and Help keeps "tag" as a
  verb (`helpContent.ts:437`). No `vocabulary.test.ts` row: reserving "keyword" would
  license six homes and refuse nothing, the finding ADR 0186 recorded for "term".

## Consequences

- `.ktb` carries marks: the parser reads them, the integrity check refuses one with no
  keyword, the ledger claims the record and its anchor for one document, and an import
  remaps both ids and the material. A duplicate gets its own identities.
- Removing a Material that has marked passages is refused, as a linked one already is, and
  retyping a source re-pins its marks and detaches rather than guessing.

## Stated limits

- A detached mark says so in the list but raises no notice: `newlyDetachedMessage` is fed
  only by section-body edits, so a link's material endpoint is silent today too. Unchanged
  here, not fixed here.
- The picker offers the open document's keywords. The job's other documents are in the
  store, not in memory, so the board reads the whole job's set on demand, the way
  `findJobObservations` already loads what it needs.
- Nothing has been seen in a browser yet;
  `reference/passage-keyword-walkthrough-2026-09-11.md` says what still needs running.

## History

- 2026-09-11, at merge: the greyed "+ keyword" control carried its reason in a native `title`, which the ADR 0142 census refuses (never on keyboard focus, never on touch); it now rides the shared `Tooltip`, as every greyed control does. Three standing-prose census rows for `InspectorTab.tsx` moved with the extracted keyword field.

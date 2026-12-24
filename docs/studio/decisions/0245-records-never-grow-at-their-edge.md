# ADR 0245 — Records never grow at their edge, and formatting has two ways out

- **Status:** Accepted (2026-09-26). Point 2 amended 2026-12-23 by ADR 0257 (VD-5): where a record's words are is read from the edit and not searched for, and an edit across the edge of an exact quote keeps it; and 2026-12-24 (VD-15), a mark that needs a source is a record too, kept by the same rule. Replaces ADR 0139 §2 (text typed at a range's end joins it), which is rewritten there to point here. ADR 0139 §1 (the click model) stands. Its addendum's inside rule stands, narrowed by point 2.
- **Date:** 2026-09-26
- **Numbering:** 0245, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Authority:** the owner, 2026-09-26, choosing between their own two statements on the evidence (ADR 0222 §2).
- **Grounding:** `reference/annotation-edges-2026-09-25.md`, its audit `reference/annotation-edges-audit-2026-09-25.md`, the pattern records `patterns/typing-at-the-edge-of-formatted-text.md`, `patterns/typing-at-the-edge-of-an-annotated-range.md` and `patterns/stepping-out-of-a-mark.md`, and the journey `patterns/journeys/writing-around-annotated-words.md`.

## Context

The owner said two things about typing beside annotated words:
- on 2026-08-27, "as long it's directly appended to it, it should be a part of it";
- on 2026-09-25, "it's hard to stop [...] it just keeps appending [...] there needs to be a solution not patching, something that makes the whole things useful and smooth".

ADR 0139 built the first as growth at a range's end. It took the model from ProseMirror's `MarkSpec.inclusive`, which is the setting for formatting marks. The grounding pass found three things:
- ProseMirror's inline decorations, CKEditor's markers and Lexical's MarkNode are those engines' primitives for records about words, and all three keep text typed at either edge outside.
- The studio's growth never stops. Each keystroke is a fresh insertion at the end, so a comment on one word swallows the sentence after it, the paragraph break after Enter, and a paste. The inside rule also grows on an insertion exactly at the end.
- No Docs, Word or Pages page describes typing at a comment's edge.

On 2026-09-26 the owner chose between the two statements. They picked "Stay plain": new words typed at the edge are never part of the mark, and words typed inside it still join it. They also said yes to adding Clear text formatting and a No colour row as part of the same fix.

## Decision

1. **Formatting keeps the engines' rule, unchanged.** This covers bold, italic, underline, strikethrough, the emphasis mark, highlight and text colour.
   - Typing at the end of a run continues it.
   - Typing at a run's start in mid-line is plain.
   - Typing at a paragraph's very start takes its first letter's formatting.
   - Enter starts the new paragraph plain.
   - A plain paste takes the formatting at the caret.
   - The pressed button, or its key, turns a kind off before typing.
2. **A record about words never takes text typed at either edge.** This covers comments, source-passage links, on-screen text and quote cards, shot passages, "keep as-is" (do-not-translate) passages, pronunciation first mentions, and words that need a source.
   - An insertion landing exactly at a record's start or end stays outside. That holds for typing, Enter and paste.
   - **The one exception:** a combining mark typed at the end, such as an Arabic vowel sign or an accent, extends the record's last letter, so it joins.
   - **An edit strictly inside the words follows them:** typing, deleting or replacing inside widens or narrows the record and keeps it attached.
   - Enter inside keeps one record across both paragraphs.
   - Deleting every word detaches the record, and it is kept.
   - An edit that crosses an edge detaches it. **The exception is an exact quote** (ADR 0257 VD-5): it keeps the words that are left, while at least half of it is, so its check can say what changed. Its first or last word deleted and typed again is its own, told from a word typed beside it by the space the old one left. A mark that needs a source keeps the words that are left in the same way, and goes when none are, since it says something of those words and of nothing else (ADR 0257 VD-15).
   - Where the words are now is read from the old text, the new text and the record's place in the old one. The search by the words around them is only for what a place cannot say: an edit across an edge, or several places changed at once. Before 2026-12-23 every edit ended in that search, and a record whose words were all of its section, or stood twice in it, let go at the first letter changed inside.
   - Where a string diff can read an insertion as either inside or at the edge, the edge reading is taken, which means outside.
   - **In the core:** end growth leaves the re-anchoring chain, and the inside rule refuses an insertion exactly at `end`, as it already refuses one exactly at `start`.
3. **Clear text formatting.** It is one command in the registry, beside the other formatting commands, with ⌘\ on a Mac and Ctrl+\ elsewhere (Docs' key, since the studio's toolbar follows Docs, ADR 0048).
   - Over a selection, it takes all seven formatting kinds off the words.
   - At a caret, it clears them from the next letters.
   - It never touches a record about words (CKEditor: remove format "does not remove ... semantic data (links)").
4. **No colour.** The Highlight menu and the Text colour menu each get a "No colour" row. It takes that colour off the selection, or off the next letters at a caret. The word is Word's "No Color", spelled as the studio spells "Text colour".
5. **Every open copy changes together.** In a shared project, the typing device re-anchors everyone's records and sends them, so a tab still running the old rule would keep growing comments for everyone. `SHARED_PROJECT_PROTOCOL` is raised, and the server deploys before the app (ADR 0240's D-1). A tab on the old rule is then closed with 4426 and gets the update notice.
6. **Arabic has no special case.** The rule is logical, not visual, so it behaves the same at the visual left edge of a right-to-left record. Every test runs in both languages.

## Units

- **AE-1.** Points 1 to 6:
  - the core rule, with its tests inverted, and the real-browser typing checks in `e2e/marks.spec.ts` inverted;
  - the two commands;
  - the protocol raise.

  One unit, one landing, built from the pattern records' Elements and Differences.

## Stated limits

- **A repeated last letter.** A letter typed just before a record's last letter that repeats it ("sa|t" plus "t") reads as an edge insertion and stays outside. The writer sees the tint stop at the old last letter.
- **Crossing an edge.** No source settles an edit that crosses a record's edge. It detaches, but for an exact quote (point 2), and stays open.
- **Pasting over a record.** Pasting a word over a commented word keeps the comment when the two words share end letters ("plunges" over "dives"). This is a string-diff artefact, and it stays open.
- **Covering new words.** No gesture makes a record cover new words beyond typing inside its words or making a new one. No source gives one, so none is invented.

## Consequences

- **Tests that invert:**
  - `packages/core/src/textRange.test.ts:49-71` and `:242-249`;
  - `packages/core/src/rangeComments.test.ts:203-221`;
  - `packages/core/src/documentDeliverables.test.ts:1097-1113`;
  - `apps/studio/e2e/marks.spec.ts:130-136` and `:179-185`.

  `textRange.test.ts:73-91`, the combining mark joining at the end, stays.
- **Records rewritten in the landing commit:**
  - ADR 0139's Status and §2;
  - `reference/owner-feedback-2026-08-27.md` row 29, reversed with a dated line.

  The corpus entry's G9 (ii) was extended when the pass was filed.
- **The journeys:** writing a sentence after a commented phrase or a source link at a paragraph's end goes from a swallowed sentence, or 5 to 8 steps to fix it, to 2 steps. The Arabic counts are the same.

# Typing at the edge of an annotated range

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 by the annotation-edges grounding pass (`annotation-edges-2026-09-25.md` §1-§4; its source ids are used here). It covers every record the studio anchors to specific words: a comment (ADR 0019, ADR 0237 C-4), a source-passage link (ADR 0020; the toolbar's "Link"), on-screen text and a quote card (ADR 0025), a shot passage (ADR 0025 addendum, ADR 0054), a do-not-translate passage (ADR 0072), and a pronunciation guide's first mention (ADR 0073). Formatting is `typing-at-the-edge-of-formatted-text.md`. Provenance: Opus 5.5 · subagent · 2026-09-25. Draft for the main session; point 1 of the model waits on the owner (below)._

- **Pattern:** The writer types next to words that carry a note or a record about them. Text typed at either edge stays outside the record, so writing beside it is the same as writing beside any other words. An edit made inside the record's words (typing, deleting, replacing, Enter) moves the record with its words. If all its words go, the record is kept and shown as no longer attached.
- **Sources:**
  - [PM3] ProseMirror, `Decoration.inline`, `inclusiveStart` and `inclusiveEnd`, read 2026-09-25: https://github.com/ProseMirror/prosemirror-view/blob/master/src/decoration.ts ("Determines how the left side of the decoration is mapped when content is inserted directly at that position. By default, the decoration won't include the new content, but you can set this to `true` to make it inclusive.")
  - [CK5] CKEditor 5 engine, `model/range.ts` 59-62 and 619-623, `model/position.ts` 763-777, `model/markercollection.ts` 286-324, read 2026-09-25: https://github.com/ckeditor/ckeditor5 (a range's boundaries "stick to the "inside" of the range"; markers are the model's home for "comments, highlights"; a split of a range: "Always one range is returned. The transformation is done in a way to not break the range.")
  - [LX1] Lexical, `packages/lexical-mark/src/MarkNode.ts` 154-160 and `LexicalTextNode.ts` 986-1006, read 2026-09-25: https://github.com/facebook/lexical (`MarkNode`, which the playground's comments are made of, returns `false` from `canInsertTextBefore()` and `canInsertTextAfter()`; "If false, it will insert the text in a new sibling node.")
  - [G22] `research/annotated-text-interaction.md`, "Extended 2026-08-27 (G22)", search-aggregated end-user help, no vendor spec: in Word and Docs, typing inside a commented range extends it and the comment stays; "Only deleting the ENTIRE anchored text detaches the comment".
  - [WD5] DataNumen blog (third party), 2025-09-28, read 2026-09-25: https://www.datanumen.com/blogs/3-useful-ways-change-commented-text-word-document/ ("there is no built-in way to change the commented text while keeping the comment contents the same"; its method widens a comment by typing inside it, after the first or before the last letter).
  - [PM5] ProseMirror basic schema, `link` with `inclusive: false`, and [CK2] CKEditor, "Typing around links", both read 2026-09-25: https://github.com/ProseMirror/prosemirror-schema-basic/blob/master/src/schema-basic.ts · https://ckeditor.com/docs/ckeditor5/latest/features/link.html (for a link: typed text stays outside in ProseMirror's basic schema; in CKEditor it stays outside after a click at the edge or a paste).
  - Read beside them, 2026-09-25, for the disagreement below: [PM1] `MarkSpec.inclusive`, https://github.com/ProseMirror/prosemirror-model/blob/master/src/schema.ts · [CK1] `TwoStepCaretMovement`, https://ckeditor.com/docs/ckeditor5/latest/api/module_typing_twostepcaretmovement-TwoStepCaretMovement.html (after a paste "the user is no longer "trapped""; a click at the edge puts the caret outside) · [TT3] Tiptap `extension-link/src/link.ts` 224-252, https://github.com/ueberdosis/tiptap · [WD3] https://learn.microsoft.com/en-us/answers/questions/c06fc341-cafb-42dd-b180-55d8f5ab8908/how-to-end-a-hyperlink-in-word · [WD4] https://learn.microsoft.com/en-us/answers/questions/075fefcc-66c6-4fb1-806d-f29491fc516a/how-do-i-stop-word-365-from-creating-a-hyperlink (Microsoft Q&A, community answers).
  - **Not found:** a Google Docs, Word or Pages page on what typing at a comment's edge does (the corpus's 2026-08-27 negative result, searched again this pass); a gesture any tool documents for making a comment cover new words next to it.
  - **Where they differ.** ADR 0139 (2026-08-27) took ProseMirror's `MarkSpec.inclusive` as the rule and grew every record at its end. That setting is for formatting marks (PM1); the three engines' primitives for records keep edge text out (PM3, CK5, LX1). For links, Word keeps typed text in and its users ask how to stop (WD3, WD4), and Tiptap ties it to autolink (TT3); ProseMirror's basic schema, Lexical and CKEditor after a click keep it out. This record follows PM3, CK5 and LX1, and the link majority agrees. The owner asked on 2026-08-27 that text "directly appended" be "a part of it", and on 2026-09-25 that it stop ("it just keeps appending"); which one stands is the owner's (`annotation-edges-2026-09-25.md` §4.6).
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The record's drawing (a tint or an underline) over exactly its words. It stops where the words stop (PM3). |
| 2 | other control | — | The caret at the record's end. Text typed there goes after the record, outside it: "the decoration won't include the new content" (PM3); "a new sibling node" (LX1); the end sticks to the inside (CK5). |
| 3 | other control | — | The caret at the record's start. The same: typed text goes before it, outside (PM3 `inclusiveStart`; LX1 `canInsertTextBefore`; CK5). |
| 4 | other control | — | The caret strictly inside the record's words. Typing, deleting or replacing there widens or narrows the record, and it stays attached (G22; WD5's method). |
| 5 | other control | — | Enter inside the words. One record across the two paragraphs (CK5, "Always one range is returned"). |
| 6 | other control | — | Deleting every word of the record. The record is detached, not deleted (G22: "Only deleting the ENTIRE anchored text detaches the comment"). |

## Caret states

| Where the caret is | What typed text does | What shows it | Source |
|---|---|---|---|
| At the end, or at the start, of a record's words | stays outside | the drawing does not reach the new letters | PM3, CK5, LX1 |
| After Enter at a record's end | the new paragraph is outside | the drawing stays on the old words | PM3 (the split is an insertion at the edge) |
| A paste at a record's edge | outside | as above | PM3; CK1 for a link after a paste |
| Strictly inside | joins the record | the drawing widens with the letters | G22 |
| After every word is gone | the record is detached | the record's own list shows it as detached | G22; ADR 0019 §5 |

No tool's page gives a caret shape or a toolbar state for a comment at the caret: not found. CKEditor shows a link's own highlight while the caret is inside and turns it off outside (CK2); that is for links only.

## Steps

1. The writer clicks just after the last word of a commented phrase and types a sentence. The sentence is plain; the comment's tint ends where it did.
2. They click just before a highlighted source link and type a word. The word is outside the link.
3. They click between two letters of the commented phrase and type. The tint widens to cover the new letters; the comment stays.
4. They press Enter at the end of the phrase and type on the new line. The line is plain.
5. They select the whole phrase and delete it. The comment is still in the comments list, marked as detached.

## The studio today against the pattern (HEAD `3ea9ac0b`)

| Family | Element 2 (end) | Element 3 (start) | Element 4 (inside) | Element 5 (Enter inside) | Element 6 (all gone) | The record |
|---|---|---|---|---|---|---|
| Comment | grows, key by key, over spaces, Enter and paste (`packages/core/src/textRange.ts:316-337`, `396-405`; `annotation-edges-2026-09-25.md` §3.1) | outside (`textRange.ts:397-399`) | follows (ADR 0139 addendum) | one record (`textRange.ts:370-406`) | detached, kept (ADR 0019 §5) | changed at element 2; the rest kept |
| Source-passage link | grows | outside | follows | one record | detached; "Reattach manuscript" | changed at element 2 |
| On-screen text, quote card | grows | outside | follows | one record | detached | changed at element 2 |
| Shot passage | grows | outside | follows | one record | detached | changed at element 2 |
| Do-not-translate | grows | outside | follows | one record | detached | changed at element 2 |
| Pronunciation first mention | does not grow (`document.ts:1995-1998`) | outside | the quote must stay exact or it detaches (`documentDeliverables.ts:859`) | detaches | detaches | kept; element 4 is its own narrower rule (ADR 0073) |

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | a tint for a comment, a solid underline for a source link, a dotted one for on-screen text and quote cards, a dashed one for a shot, a thicker dashed one for a do-not-translate passage | One page draws several families at once, and each must be told apart (`apps/studio/src/pages/editor/canvas/marks.css:62, 80-85, 98-103, 119-124, 143-148`) | ADR 0019, ADR 0020, ADR 0025, ADR 0072 |
| 1 | ⌘-click to open · Ctrl+click to open | A plain click places the caret; the modified click opens the record, named in a tooltip on the drawing (`chrome.ts:305` at HEAD) | ADR 0139; the owner, 2026-08-27 ("only become a button when you press shift or option with it") |
| 4 | an edit that crosses the record's edge detaches it | No source settles an edit that is half inside and half outside; ADR 0139 named it as its limit | ADR 0139 (open point, kept) |
| 2 | a vowel sign or an accent typed at the end joins the record, with the letter it sits on | The studio keeps a range on letter boundaries (`packages/core/src/textRange.ts:213-223`); left outside, the mark would split the last letter and detach the record (`textRange.test.ts:73-91`); Arabic writers add vowel signs after a word is written | the test ADR 0139 added, kept; `annotation-edges-2026-09-25.md` §4.1 |
| 2 | a letter typed just before the record's last letter, repeating it, reads as typed at the edge and stays outside | The studio sees the old and new text, not the caret; it takes the outside reading when the two cannot be told apart | open point (`annotation-edges-2026-09-25.md` §4.1) |
| 6 | detached records stay in their own list, and a source link offers "Reattach manuscript" | Nothing is lost (ADR 0019 §5); a source link has a way to point at its words again (`InspectorTab.tsx:452-459`) | ADR 0019 §5; ADR 0020 |
| 2, 3 | outside at both edges, in a shared project too | Every device reanchors the records it sends (`packages/core/src/sharedProject/read.ts:407-450`), so all open devices must run the same rule | open point for the main session (ADR 0240's protocol version is the existing tool) |

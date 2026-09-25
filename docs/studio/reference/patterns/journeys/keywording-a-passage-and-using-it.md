# Keywording a passage, and using it

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25. Draft for the main session; nothing here is in the repository yet._

- **Journey:** A writer reading a material marks a passage with a word of their own so they can find every passage on that word later, across materials, and pull one into the writing.
- **Who walks it:** the writer; while reading, before and during writing.
- **Primary product:** Zotero. Its annotations are kept with the item, listed in a sidebar, tagged, and dragged into notes; the "Annotations tab" is the list the studio's Keyword board stands for.
- **Cross-checks:** Pinpoint (labels on a document), Ulysses (keywords as an attachment on a sheet), Obsidian (`tag:` search), LiquidText and MarginNote (excerpts pulled out into a workspace), the corpus entry `docs/studio/research/keyword-and-tag-systems-in-writing-tools.md` (ADR 0228, ADR 0229).
- **Sources:** Zotero, "PDF Reader", https://www.zotero.org/support/pdf_reader ("drag individual annotations from the PDF or from Annotations tab in the left-hand sidebar"; "annotations created in the built-in PDF reader are stored in the Zotero database"); Zotero, "Notes", https://www.zotero.org/support/notes ("As with any other item in Zotero, notes can be tagged and related to other items."); Pinpoint Help, https://support.google.com/pinpoint/answer/11955480 ("You can add arbitrarily named labels to your documents." "A document can have multiple labels."); Ulysses, https://blog.ulysses.app/fancy-an-attachment/ ("Those can be keywords, writing goals, notes and images."); Obsidian Help, "Search", https://obsidian.md/help/plugins/search ("`tag:` Find tag in file."); LiquidText, https://www.liquidtext.net/features ("Pull out key facts and capture your thoughts."); MarginNote, https://www.marginnote.com/ ("PDF excerpt · mind map node · flashcard — same card, three forms.").
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | reads the source | the reader | `../patterns/the-reading-pane-beside-the-editor.md` | — |
| 2 | app | selects words and marks them | the mark, kept with the item | `../patterns/linking-a-passage-to-the-writing.md` | "stored in the Zotero database" |
| 3 | app | puts a tag on the mark (Zotero's annotation tags; not quoted) or a label on the document (Pinpoint) | the tag | `../patterns/a-materials-own-page.md` | "You can add arbitrarily named labels to your documents." |
| 4 | app | later, opens the list of every mark (the Annotations tab) or searches the tag | the list | — | "Annotations tab in the left-hand sidebar"; "`tag:` Find tag in file." |
| 5 | app | drags a mark from the list into the note, or into the writing | the words with a link back | `../patterns/linking-a-passage-to-the-writing.md` | "drag individual annotations from the PDF or from Annotations tab" |

**Counts:** 3 steps to keyword (select, mark, tag) · 0 emails · 1 typed field (the tag). 1 step to pull a mark in (drag). Pinpoint's label: 1 step · 1 typed field, on the document not a passage.

## Variants

- **A word already used:** Zotero offers existing tags (not quoted); the studio's `keywordSuggestions` do the same.
- **Many passages on one word, across materials:** Zotero's tag selector filters the library (not quoted); the studio's Keyword board lists them and opens the source's page (`KeywordBoardView.tsx`).
- **The passage's words change:** the studio's "Detached", "These words are not in the source any more." (ADR 0228); sources: not found.
- **On a phone:** not found.

## The studio's path today

| # | Where | The person does | Meets | Where in the code |
|---|---|---|---|---|
| 1 | app | selects words in a material's body (the page or the pane) | "+ keyword" enabled; greyed before with "Select words in this source first." | `MaterialReader.tsx` 505-562 |
| 2 | app | presses "+ keyword", types the word, Enter | the passage listed: "[n] keyword(s) in this source", "Attached", "Go to the words", "Remove keyword" | 569-668; `StudioProvider.tsx` 5430-5445 |
| 3 | app | opens the Keyword board (a project view) | every keyworded passage by keyword; a passage opens the source's page | `KeywordBoardView.tsx`; ADR 0229 |
| 4 | app | with words selected in the source, presses "Insert into the writing" | the words at the caret, linked; "Inserted into [section], linked to [material]." | 465-491; ADR 0230 |

**Counts today:** 4 steps to keyword (select, "+ keyword", type, Enter) · 1 typed field; 1 step to insert from a selection; from the board: open the board (1), open the passage's source page (2), select (3), insert (4): 4 steps, and the writing is no longer on screen. Dead ends: no drag from the board to the writing (ADR 0223; ADR 0229 refused it); the board opens the source's PAGE, not the pane, so inserting from the board means leaving the writing.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 3 | the keyword sits on the passage, as today | The studio's keyword is a passage's (ADR 0228); Pinpoint's label is a document's. Both exist; the record keeps the studio's and adds no item label | ADR 0228 |
| 5 | from the board, a passage opens its source BESIDE the writing at the words, and "Insert into the writing" is there | Zotero's drag from the Annotations tab into the note keeps the note on screen; the studio's board leaving the writing is the dead end. No drag (ADR 0223, ADR 0229); the pane is the way | ADR 0229 (refused the drag) is kept; the board's target is an **open point** |
| 2 | "+ keyword" at the selection | `../patterns/a-materials-own-page.md` | ADR 0222 §3 |

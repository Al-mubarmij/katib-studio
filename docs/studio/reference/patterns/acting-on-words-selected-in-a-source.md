# Acting on words selected in a source

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-26 for the acts on words a writer selects in a material, in the pane beside the writing and on the material's own page (`SelectionActs`, `apps/studio/src/pages/editor/materials/MaterialReader.tsx`; `.mr-selection-acts`, `materials.css`). It settles the open point of `linking-a-passage-to-the-writing.md` Differences row 59 and `a-materials-own-page.md` Differences row "the order". Provenance: Opus 5.5, the MB-1 builder, 2026-09-26._

- **Pattern:** The person selects words in a document they are reading, and a small popup appears at the words with the acts on them: mark them, or take them into a note. They press one; the popup goes.
- **Sources:** read on 2026-09-26. `docs/studio/research/INDEX.md` was read first: its toolbars entry (`research/toolbars-and-formatting-controls.md`, fifth pass) covers a bar that floats over a selection in the WRITING, and holds nothing on a reader's popup.
  - Zotero Documentation, "Zotero PDF Reader and Note Editor", https://www.zotero.org/support/pdf_reader: "whenever you select text in the document, a popup will appear with a selection of colors, and you can click a color to create a highlight or underline on the selected text."; "Simply select text in the PDF and drag it to an open Zotero note."; "right-click one of the annotations, and select Add to Note."; "click the annotation and click "Show on Page" in the popup that appears."
  - Zotero's reader, its own code for that popup, `zotero/reader` at `master`: `src/common/components/view-popup/selection-popup.js` renders one button per annotation colour (`toolbar-button color-button`, titled with the colour's name), a Highlight and an Underline mode (`reader-highlight-text`, `reader-underline-text`), and, when a note is open (`enableAddToNote`), a wide button "Add to Note" (`reader-add-to-note`); it is a `ViewPopup` given the selection's rectangle and `padding={20}`. `src/common/components/view-popup/common/view-popup.js`: it is placed on the preferred side of the selection, below unless `preferTop`, and on the other side when the preferred one does not fit; "centered on the anchor's x"; and kept `padding` pixels inside the reader's view on every side. Where it hides was not found in the code read.
  - Where they differ: the documentation names the colours and the note's own "Add to Note"; the code shows "Add to Note" in the selection's popup itself while a note is open. The record follows the code for what the popup holds and where it stands.
  - Where the studio's research differs: the owner found a bar that floats over a selection in the writing annoying (2026-08-21, the toolbars entry), and that research found object-creation acts kept out of a writing editor's unprompted bar. This popup is in the reader, not the writing, and holds the reader's two acts, as Zotero's does.
- **Date:** 2026-09-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The popup. It appears when words are selected in the document, "whenever you select text" (Zotero). It stands under the selection, centred on it, above it when there is no room below, and 20px inside the reader's edges (`ViewPopup`, `padding={20}`). |
| 2 | button | — (one colour each, named for the colour) | Marks the selected words with that colour, a highlight or an underline, kept with the item (Zotero). |
| 3 | toggle | — (Highlight, Underline) | Chooses whether a colour highlights or underlines (Zotero's two modes). |
| 4 | button | Add to Note | With a note open, puts the selected words into it, with a link back to their place (Zotero; "Annotations added to notes will automatically include links back to the PDF page", `linking-a-passage-to-the-writing.md`). |

## Steps

1. The person selects words in the document. The popup appears at them (row 1).
2. They press a colour (row 2). The words are marked; the mark is kept with the item.
3. With a note open, they press Add to Note (row 4). The words are in the note, linked back to their place.
4. They select other words; the popup comes with them.

In a project that keeps facts the same bar has Keep as a fact and Proof of…, whose words are in `a-fact-and-its-places.md`.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2, 3 | + keyword | The studio's mark on words is a keyword (ADR 0228), not a colour. The popup holds the studio's one keyword field (`KeywordField.tsx`, the Inspector's), its chips and its "+ keyword", named "Add a keyword to “[the words]”" | ADR 0228; ADR 0046 (one pattern, one implementation) |
| 4 | Insert into the writing | The writing is the studio's note, open beside the source: the words land at the caret with their link. Named "Insert “[the words]” into the writing" (`a-materials-own-page.md` row 97) | ADR 0230 |
| 1, when | when the selection is made, not while it is dragged out | A popup that appeared at the first selected letter stood in the pointer's path, and Firefox extended the selection over it: three letters landed in the writing instead of the words (the on-screen check, `e2e/materials.spec.ts`, 2026-09-26). Zotero's page says "whenever you select text" | ADR 0246 (the unit is proved on screen) |
| 1, where | 4px from the words | Zotero's gap between the words and the popup was not found in the code read; 4px is the gap the studio's menus keep under the button that opens them (`.ed-menu-drop`, `menubar.css`) | ADR 0046 (one floating surface) |
| 1, the surface | the menus' surface: the overlay colour, a one-point line, the popover shadow | The studio's one floating surface (`.ed-menu-drop`) | ADR 0046 |
| 1, going | on Escape; when the selection in the page becomes a caret; once the words are in the writing | Where Zotero's popup hides was not found; Escape closes the studio's popups (`ContextMenu.tsx`); a caret is no selection | ADR 0244 §3 |
| 1, scrolling | it scrolls with the words | Placed in the reading surface's own scroll, so it stays at the words when the source is scrolled | ADR 0244 §4 (one scroll per pane) |
| — | no bar of acts under the header or under the text | A permanent bar holding an occasional act is in no source (the pane's old bar and the page's old row) | this record; `linking-a-passage-to-the-writing.md` row 59 |

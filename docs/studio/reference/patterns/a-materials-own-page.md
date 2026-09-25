# A material's own page

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 for the page one research material opens as in the middle of the editor (`MaterialView`, `apps/studio/src/pages/editor/materials/MaterialReader.tsx` 1117-1269; `.mr-view`, `materials.css` 29-66; mounted in `EditorPage.tsx` 5577-5610; opened by a click on the material's tree row, `open-material` at 3129, and by "Open in full" in the pane). Draft for the main session; nothing here is in the repository yet._

- **Pattern:** One research item opened on its own: its name, the document itself to read, where it came from, the words on it (tags or keywords), the notes and excerpts taken from it, and where it has been used.
- **Sources:** all read on 2026-09-25. Zotero is the primary product: it is the one tool that documents every part of a research item as its own surface (the item, its fields, its attachments, its notes, its tags, what is related to it, and its reader with the annotations taken from it). Scrivener and Obsidian give the item as a page in a writing tool; Google Docs and Word give the origin fields a citation needs; Pinpoint gives labels on a document. **Where they differ:** Zotero keeps the reader (the PDF) and the item's record (fields, notes, tags) as two surfaces, the item pane beside the reader; Scrivener and Obsidian show the document as the page and keep its data in an inspector or properties. The record follows Scrivener's shape, the document as the page, because the studio's material is text the writer reads, with Zotero's parts placed around it, and the corpus entry `research/many-sources-on-one-research-item.md` already placed the origin below the body on the HTML and MDN reading of attribution.
  - Zotero, "Notes": https://www.zotero.org/support/notes. "To create a child note, select an item in the center pane." "Standalone notes work the same as child notes, but are not directly related to any item in your library." "You can create a dedicated window for the note editor by clicking the 'Edit in a separate window' button at the bottom of the editor." "As with any other item in Zotero, notes can be tagged and related to other items."
  - Zotero, "PDF Reader": https://www.zotero.org/support/pdf_reader. "annotations created in the built-in PDF reader are stored in the Zotero database"; "drag individual annotations from the PDF or from Annotations tab in the left-hand sidebar"; "click the annotation and click 'Show on Page' in the popup that appears".
  - Zotero's item fields, creators, attachments and Related, and the HTML and MDN rule that attribution sits below the quoted body, as quoted in the corpus: `docs/studio/research/many-sources-on-one-research-item.md` (its finding: no tool has a repeatable "Source" field on one item; the child rows point; the attribution goes below the body).
  - Literature & Latte, "How to Use the Research Folder in Scrivener": https://www.literatureandlatte.com/blog/how-to-use-the-research-folder-in-scrivener. "You can import all kinds of files to the Research folder to later view them in Scrivener. Text files, PDFs, graphics, audio files, videos, and more." Renaming: "Double-click the name, and type what you want." Literature & Latte KB, "The Three Root Folders": https://scrivener.tenderapp.com/help/kb/features-and-usage/the-three-root-folders. The Research folder: "Anything that is not your manuscript but is pertinent to the writing process can be kept in here."; "you can import any file type anywhere in the Binder that isn't the Draft folder".
  - Literature & Latte, "Use Quick Reference Windows…": https://www.literatureandlatte.com/blog/use-quick-reference-windows-to-view-multiple-parts-of-scrivener-projects. "The Inspector pop-up at the top right of the window allows you to display the different elements of the Inspector, one at a time."
  - Obsidian Help, "Internal links": https://obsidian.md/help/links. "Obsidian can automatically update internal links in your vault when you rename a file." "You can link to a block by adding `#^` at the end of your link destination, followed by a unique block identifier." Obsidian Help, "Embed files": https://obsidian.md/help/embeds. "Embedded files display their content inline in a note and stay up to date when the source file changes." "You can also open a specific page in the PDF by adding `#page=N` to the link destination." Backlinks on the item's page: not found on these pages.
  - Google Docs Editors Help, "Add citations and a bibliography": https://support.google.com/docs/answer/10090962. "Select your source type." "Select how you accessed your source." "You can use a URL to search for websites or online newspapers, or use an ISBN number to search for books." "Enter or edit any source information in the fields." "Click **Menu** … **Edit**" or "**Delete**."
  - Microsoft Support, "Add citations in a Word document": https://support.microsoft.com/en-us/office/add-citations-in-a-word-document-ab9322bb-a8d3-47f4-80c8-63c06779f127. "in the **Create Source** dialog box, select the arrow next to **Type of Source**, and select the type of source you want to use (for example, a book section or a website)." "To add more information about a source, select the **Show All Bibliography Fields** check box." "To add a placeholder, so that you can create a citation and fill in the source information later, select **Add New Placeholder**. A question mark appears next to placeholder sources in Source Manager."
  - Pinpoint Help, "Managing collections and documents": https://support.google.com/pinpoint/answer/11955480. "You can add arbitrarily named labels to your documents." "A document can have multiple labels." "Enter a new name for your document in the pop-up dialog."
  - Ulysses, "Fancy an Attachment?": https://blog.ulysses.app/fancy-an-attachment/. "Attachments, to refresh your memory, are for meta-information you want to access effortless while writing. Those can be keywords, writing goals, notes and images." "The feature deals nicely with PDF documents, too, so a text briefing will probably feel quite at home here. You can even leaf through a multi-paged PDF."
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [the material's name] | The item's name, at the top; renamed in place (Scrivener, "Double-click the name, and type what you want."; Pinpoint, "Enter a new name"; Obsidian keeps the links to it when it is renamed). |
| 2 | text | [the document] | The material itself, read: text, a PDF, an image, a page, audio or video (Scrivener; Ulysses "leaf through a multi-paged PDF"; Zotero's reader). Passages in it can be selected and marked (Zotero, `linking-a-passage-to-the-writing.md`). |
| 3 | field | Type of Source · [the fields] | Where the material came from: its kind and the details a citation needs (Word, "Type of Source"; Docs, "Select your source type." "Select how you accessed your source."; Zotero's fields). Sits with the item, below or beside the document (the corpus: attribution below the body). |
| 4 | field | [a label or tag] | Words put on the item to find it again (Zotero, "notes can be tagged"; Pinpoint, "arbitrarily named labels", "multiple labels"; Ulysses keywords). |
| 5 | text | [the notes and excerpts taken from this item] | The child notes and annotations that belong to the item (Zotero, "child note", the "Annotations tab"); each knows its place in the document ("Show on Page"). |
| 6 | link | [where it is used] | The places in the writing that cite or quote this item (Zotero's citations link to the item, "Show Item"; Obsidian backlinks: not found on the pages read). |
| 7 | button | Edit in a separate window | Opens the item's notes out of the page (Zotero). Scrivener's Quick Reference window does the same for the item. |
| 8 | menu item | Edit · Delete | On the source's own row in the list (Docs). |

States: a placeholder item whose details are not filled in yet shows a mark (Word, "A question mark appears next to placeholder sources"). The document is read; whether it can be edited depends on its kind (text: yes in Scrivener; a PDF: annotated, not edited).

## Steps

1. The person clicks the item in the sidebar's list (Scrivener's Binder; Zotero's center pane). The page shows its name (row 1) and the document (row 2).
2. They read it; they select words and mark them (row 5, and `linking-a-passage-to-the-writing.md`).
3. They fill in where it came from (row 3) and put a label on it (row 4).
4. They see where it is used (row 6) and go there.
5. They rename it in place (row 1) or delete it from its row's menu (row 8; `a-material-in-the-project-tree.md`).

## The studio's page against the record

_Today, from `MaterialReader.tsx` 298-1109 and 1117-1269._

| Record | The studio today | Where |
|---|---|---|
| 1 | a labelled field: `Title` with the placeholder "e.g. a report or interview" (`w-page-title`); on the tree the row reads the title or "Untitled material" | 1026-1040; `materialName` 251-252 |
| 2 | a `<textarea id="mv-[id]-body">` with `aria-label="[name] — the source’s text"` and the placeholder "Paste the research document here." (only while empty), auto-grown to its content (`useAutoGrow`), `min-block-size: 8rem`, `overflow: hidden`; text only; the width follows View ▸ Editor width (`--ed-column`) | 298-448, 342; `materials.css` 116-128, 63-66; ADR 0170 |
| 3 | `Sources`: an `h3`, one row per source with the placeholder "Link or citation" and `aria-label="Source N of M"`, Shift+Enter adds a row, "Move source N of M up/down", "Remove source N of M", and "Add another source"; below the body | 800-930 |
| 4 | keywords are on PASSAGES, not on the item: "+ keyword" (`MarkSelection`, disabled with "Select words in this source first."), then "[n] keyword(s) in this source" with "Attached"/"Detached", "Go to the words", "Remove keyword", "These words are not in the source any more." | 505-668 |
| 5 | the keyword list above, and `PassageLinks`: "[n] linked passage(s)", "In this source", "In the [script]", "Source attached/detached · [Script] attached/detached", "Go to the [script]", "Reattach source", "Unlink" | 672-754 |
| 6 | chips "Linked to N section(s)" with "Unlink X from Y" (the coarse Section links), and the passage links above | 1117-1269 |
| 7 | "Open in full" from the pane; no window | 1657-1663 |
| 8 | the tree row's menu: Open "[title]" · Read "[title]" beside the [Script] ⁄ Remove "[title]" | `contextMenus.ts` 263-266 |
| the order on the page | Title · body · "+ keyword" and "Insert into the writing" · Sources · keywords · linked passages | 1026-1106 |
| the linking banner | "Linking from the [script]" · the quote · "Select the words in this source that those words rest on, then link them." · "Link selection" · "Cancel" | 364-402 |

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | [the material's name], a heading renamed in place; the placeholder "e.g. a report or interview" while empty | A form label "Title" over a field is a form (the owner: instruments, not forms); the record's name is a heading renamed in place, as the pane's section header and the tree row already do (`useInlineRename`) | ADR 0222 §3; the pane's own idiom at 1349-1366 |
| 2 | the document as prose, read; a `<textarea>` no longer | The reading surface is the document, in the record and in every source; a text field is the editing surface. Editing a text material stays possible (Scrivener), as an act on the page, not as the page's resting state | ADR 0040 second addendum (editable) is kept for the act, not the surface; **open point** |
| 2 | "Paste the research document here." | Kept as the empty page's one line; no source gives an empty-material sentence, so this is the studio's own, checked against `ai-writing-signs.md` | ADR 0222 §8 |
| 3 | Sources · Link or citation · Add another source | Kept: the corpus entry placed the attribution below the body (HTML, MDN) with GOV.UK's "Add another"; Docs and Word ask the same details in a dialog instead, which the studio does not have | `research/many-sources-on-one-research-item.md`; ADR 0170 |
| 4 | keywords on passages, as today | The studio's keyword sits on the words it marks (ADR 0228), not on the item; Pinpoint's and Zotero's labels sit on the item. Both exist in the sources (Zotero's annotations carry tags too, not quoted). The record keeps the studio's passage keyword and does not add an item-level label | ADR 0228; ADR 0229 |
| 5 | as today | The studio's own words; no source names these rows. "These words are not in the source any more." and "Detached" are the studio's anchoring states (ADR 0020) | ADR 0020, ADR 0228 |
| 6 | as today | Kept; the coarse Section link and the exact passage link are two link kinds the studio has (ADR 0020 and `linkMaterial`), which no source has both of; see the journey document §2.5 | ADR 0020 |
| 7 | Open in full | Kept in the pane; no window (ADR 0003, one continuous page) | ADR 0003 |
| the order | name · document · Sources · keywords · linked passages; "+ keyword" and "Insert into the writing" appear at the selection, not as a row between the document and Sources | The row of two buttons under the body is a toolbar no source has; Zotero's acts appear on the selection (the annotation popup) | ADR 0237 §2; **open point**: the selection's own control is a pattern to record (`the-text-context-menu.md` holds the writing's) |

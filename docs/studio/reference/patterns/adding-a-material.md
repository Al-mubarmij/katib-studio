# Adding a material

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 for the way a research material enters a project: the tree row's `+` (`ProjectTree.tsx` 479-490, `aria-label="Add material"`, `addMaterialAndReveal`, `EditorPage.tsx` 4201), the pane's `+` (`MaterialReader.tsx` 1556-1560 and 1604-1608, `addMaterialAndRevealBeside`, 4207), and `addMaterial` (`StudioProvider.tsx` 5218-5220, `blankMaterial()`). Draft for the main session; nothing here is in the repository yet._

- **Pattern:** Putting a research item into the project: by choosing a file, by dragging one in, by pasting, or by giving a web address; then naming it.
- **Sources:** all read on 2026-09-25. Scrivener is the primary product: its Research folder is the one documented place in a writing tool that takes any file and a web page, by menu and by drag. NotebookLM gives the fullest list of what a research tool takes and its limits; Obsidian and Ulysses give paste and drag into an editor; Pinpoint gives upload from disk and from Drive; Google Docs and Word give the citation-source dialog for a source that is a reference, not a document. **Where they differ:** Scrivener and Pinpoint take the file whole; Docs and Word take only the details of a source; NotebookLM takes both. The record follows Scrivener: a material is the document, and its details are on its page (`a-materials-own-page.md`).
  - Literature & Latte, "How to Use the Research Folder in Scrivener": https://www.literatureandlatte.com/blog/how-to-use-the-research-folder-in-scrivener. "You can import all kinds of files to the Research folder to later view them in Scrivener. Text files, PDFs, graphics, audio files, videos, and more." "Just drag the archive onto the Research folder icon, or click the Research folder, then choose File > Import > Files, and select the file you want to import." "To do this, choose File > Import > Web Page, enter a URL, and, if you wish, a title." Literature & Latte KB, "The Three Root Folders": https://scrivener.tenderapp.com/help/kb/features-and-usage/the-three-root-folders. "you can import any file type anywhere in the Binder that isn't the Draft folder"; "Media files cannot be dragged into the Draft folder".
  - Google, Gemini Notebook Help, "Add or discover new sources for your notebook": https://support.google.com/gemininotebook/answer/16215270. "On your computer, open Gemini Notebook or Notebooks in Gemini. Open an existing notebook that you own or create a new one. On the left, select **Add sources**." Source types: "Audio files: MP3 and WAV, among others. Copy and pasted text. Google Docs. Google Slides: up to 100 slides. Google Sheets … Images … Microsoft Word (docx), Text (txt), Markdown (md), PDF files (pdf), CSV (csv), and PowerPoint (pptx) files. Play Books … Web URLs. ePub files. YouTube URLs of public videos. Gemini Chats". "Each source can contain up to 500,000 words or up to 200MB for uploaded files. You can include up to 50 sources (for Free users)." "In the sources panel, enter a query in the search box." (Search for Sources.) "If a video is deleted or made private, sources are auto-deleted from your notebook within 30 days." The dialog's own button words, and removing a source: not found on the page.
  - Obsidian Help, "Attachments": https://obsidian.md/help/attachments. "You can import [[Accepted file formats]], or _attachments_, to your vault, such as images, audio files, or PDFs." "You can paste attachments directly into your notes." "If you drag a file from your file system into an open editor, Obsidian copies the file to the default attachment location." "By default, attachments are added to the root of your vault." Obsidian Help, "Web Clipper": https://obsidian.md/help/web-clipper. "Obsidian Web Clipper is a free browser extension that lets you highlight pages and save web content to your vault."
  - Ulysses Help, "Images and Sketches": https://help.ulysses.app/en_US/dive-into-editing/images-and-sketches. "If you've got the image file at hand, e.g., on your Desktop or in Finder, you can also drag it directly into the editor without typing the `(img)` tag first." "Do you want to keep an image in reach for quick reference? … In this case, image attachments come in pretty handy."
  - Pinpoint Help, "Managing collections and documents": https://support.google.com/pinpoint/answer/11955480. "Select one or more documents from your computer or from Google Drive." "You can upload only supported file formats." "Maximum individual document sizes depend on the file format." "You can upload up to 20,000 files per day." The formats themselves: not on the help page; a third-party summary (Android Police, https://www.androidpolice.com/what-is-google-pinpoint/) lists PDF, DOC, DOCX, PPT, PPTX, TXT, MP3, WAV, FLAC, JPG, PNG, TIFF, GIF, BMP, EML, MBOX.
  - Google Docs Editors Help, "Add citations and a bibliography": https://support.google.com/docs/answer/10090962. "In the Citations sidebar, under your selected style, click + **Add citation source**." "Select your source type." "Select how you accessed your source." "You can use a URL to search for websites or online newspapers, or use an ISBN number to search for books." "Enter or edit any source information in the fields." "Click **Add citation source**."
  - Microsoft Support, "Add citations in a Word document": https://support.microsoft.com/en-us/office/add-citations-in-a-word-document-ab9322bb-a8d3-47f4-80c8-63c06779f127. "On the **Reference** tab, select **Insert Citation** and then do one of the following: To add the source information, select **Add New Source**"; "in the **Create Source** dialog box, select the arrow next to **Type of Source**"; "To add a placeholder, so that you can create a citation and fill in the source information later, select **Add New Placeholder**."
  - The studio's own file readers: `apps/studio/src/shared/fileImports.ts` reads .docx, .md and .txt for the back catalogue and the brief (ADR 0179, ADR 0182; `docs/studio/research/docx-import-what-comes-across.md`).
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | File > Import > Files | Opens the file chooser; the chosen files become items (Scrivener). Pinpoint: "Select one or more documents from your computer or from Google Drive." |
| 2 | menu item | File > Import > Web Page | Asks for a URL "and, if you wish, a title"; the page becomes an item (Scrivener; NotebookLM "Web URLs"; Obsidian's Web Clipper saves a page). |
| 3 | other control | — | Dragging a file onto the folder's row or into the editor makes it an item (Scrivener, "drag the archive onto the Research folder icon"; Obsidian, "drag a file from your file system into an open editor"; Ulysses). |
| 4 | other control | — | Pasting makes an item (NotebookLM, "Copy and pasted text"; Obsidian, "paste attachments directly into your notes"). |
| 5 | button | Add sources | The one button that opens the ways in (NotebookLM). |
| 6 | field | [a title] | Optional at import (Scrivener's web page); otherwise the file's own name (Scrivener; Obsidian). |
| 7 | text | [what it takes and how much] | The kinds: text, Markdown, Word, PDF, images, audio, video, web pages (Scrivener "any file type"; NotebookLM's list). The limits: "up to 500,000 words or up to 200MB", "up to 50 sources" (NotebookLM); "20,000 files per day" (Pinpoint). |
| 8 | button | Add New Placeholder | An item with no details yet, marked with a question mark until filled (Word). |

States: an item added from a file keeps the file's name (Scrivener; Obsidian); one added from a page keeps the page's title or the typed one (Scrivener); one added by paste has no name until typed (NotebookLM: not found; the studio: "Untitled material").

## Steps

1. The person chooses Import > Files, drags a file onto the research folder, or pastes (rows 1, 3, 4). The item appears in the research list, named for the file.
2. Or they choose Import > Web Page and type the URL and, if they wish, a title (row 2). The page appears as an item.
3. They click the item; it opens on its own page (`a-materials-own-page.md`).

**Counts, Scrivener, a file:** 2 steps (Import > Files, choose the file) · 0 typed fields. **A web page:** 2 steps · 1 or 2 typed fields (the URL; the title if wished). **Drag:** 1 step. **NotebookLM, a file:** Add sources, choose the kind, choose the file: 3 steps · 0 fields. **Docs, a citation source:** Tools > Citations, style, + Add citation source, type, accessed by, the fields, Add: 7 steps · the fields typed.

## The studio's adding against the record

_Today, from `ProjectTree.tsx`, `MaterialReader.tsx`, `EditorPage.tsx` and `StudioProvider.tsx`._

| Record | The studio today | Where |
|---|---|---|
| 1, a file | none for materials. The readers for .docx, .md and .txt exist (`shared/fileImports.ts`) and serve the back catalogue and the brief; no PDF or image reader; nothing wires a file to `addMaterial` | ADR 0179, ADR 0182 |
| 2, a web page | none; nothing is fetched | — |
| 3, drag | none (ADR 0223: no cross-surface or file drag exists) | — |
| 4, paste | the way in: a blank material is made, then the writer pastes into its body field ("Paste the research document here.") | `StudioProvider.tsx` 5218-5220; `MaterialReader.tsx` 298-448 |
| 5, the button | two `+` buttons with two destinations: the tree row's `+` (`aria-label="Add material"`, `PlusIcon`) makes a blank material and opens its page with the Title focused; the pane's `+` (header and empty state, `aria-label="Add material"`, tooltip "Add material") makes one, expands it in the pane and focuses its body. A third way: Edit ▸ Link to source ▸ "No materials yet" / "Add a material in the Navigator first." | `ProjectTree.tsx` 479-490; `EditorPage.tsx` 4195-4255; `MaterialReader.tsx` 1556-1560, 1604-1608; `commands.ts` 1510-1540 |
| 6, the title | a `Title` field on the page with "e.g. a report or interview"; the pane's header renamed by double-click; the tree shows "Untitled material" until typed | `MaterialReader.tsx` 1026-1040, 1349-1366; `projectTreeModel.ts` 513-540 |
| 7, what it takes | text only, any length (`MaterialItem.body: string`); the exported `## Sources` line carries the WHOLE body flattened to one line (`toScriptWithSources`) | `document.ts` 266-282; `export.ts` 987-1013 |
| 8, a placeholder | a blank material is exactly this, but carries no mark; the tree says "Untitled material" and "Unused" | `projectTreeModel.ts` |
| pasting into the WRITING | `capturePaste`: a paste of 24+ characters that matches a material's text at 0.6 similarity links the section to that material and says "Linked to source: [title]" | `StudioProvider.tsx` 5371-5384; `lineage.ts` 313-364 |

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1, 2, 3 | Add material ▸ From a file… · From a web address… · Paste text; and a file dropped on the Materials branch or the tree | The record's three ways in. The studio's `+` becomes the one control that opens them (NotebookLM's "Add sources"); the file kinds are the readers the studio has (.docx, .md, .txt) plus the ones the record requires (PDF, images) as units of their own; a web address is fetched and kept as text with the address as its first source row. The words are the studio's, on the menu record's rules (`the-text-context-menu.md`'s sources for menu rows) | ADR 0002 (availability is data per type); ADR 0179, ADR 0182 (the readers); **open point**: PDF and image readers, and fetching, are new units |
| 4 | as today, from the `+` | Kept; paste is the studio's only way today and stays one of the three | ADR 0040 |
| 5 | one `+`, on the tree's Materials row | One act, one home. The pane is a reader (`the-reading-pane-beside-the-editor.md`) and loses its `+`; the empty pane state goes with it | ADR 0039; ADR 0237 §2 |
| 6 | the file's name, or the page's title, or "Untitled material" for a paste | Scrivener names an imported file for the file; a paste has no name and the studio's placeholder stands | ADR 0040; the tree's `materialName` |
| 7 | the limits are the studio's own: not found in any source for a browser app | NotebookLM's limits are its own service's; the studio keeps the project on the writer's machine and its limit is the store's (ADR 0153's memory work). The record states none | ADR 0153; **open point** |
| 8 | not shown | Word's placeholder is for a citation whose details come later; the studio's blank material is the same thing without a mark, and the tree's "Untitled material" is the mark | ADR 0026 |
| the paste link | as today | The studio's own instrument (ADR 0020's coarse link on paste); no source has it; kept in Differences | ADR 0020 |

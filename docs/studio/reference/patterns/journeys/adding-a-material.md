# Adding a material

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25. Draft for the main session; nothing here is in the repository yet._

- **Journey:** A writer has something to write from (a report, an interview, an article, a page on the web, a file someone sent) and puts it into the project so it can be read beside the writing and quoted from.
- **Who walks it:** the writer; once per material, many times per project.
- **Primary product:** Scrivener. Its Research folder is the one documented place in a writing tool that takes any file and a web page, by menu and by drag, and its blog walks the path from import to reading beside the draft. The studio's own ADR 0031 and ADR 0040 named it.
- **Cross-checks:** NotebookLM (the fullest list of kinds and limits), Obsidian (paste and drag into an editor), Pinpoint (upload from disk and Drive), Ulysses (an attachment beside a sheet), Google Docs and Word (a source's details only).
- **Sources:** Literature & Latte, "How to Use the Research Folder in Scrivener", https://www.literatureandlatte.com/blog/how-to-use-the-research-folder-in-scrivener; Literature & Latte KB, "The Three Root Folders", https://scrivener.tenderapp.com/help/kb/features-and-usage/the-three-root-folders; Gemini Notebook Help, "Add or discover new sources for your notebook", https://support.google.com/gemininotebook/answer/16215270; Obsidian Help, "Attachments", https://obsidian.md/help/attachments; Pinpoint Help, "Managing collections and documents", https://support.google.com/pinpoint/answer/11955480; Ulysses, "Fancy an Attachment?", https://blog.ulysses.app/fancy-an-attachment/; Google Docs Editors Help, "Add citations and a bibliography", https://support.google.com/docs/answer/10090962. The words are quoted in `../patterns/adding-a-material.md`.
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | has the project open, the writing in the editor, the research list in the sidebar | the Binder's Research folder | `../patterns/adding-a-material.md` | "Every Scrivener project has three root folders: Draft (or Manuscript, in some templates), Research, and Trash." |
| 2 | app | drags the file onto the research folder, or clicks the folder and chooses Import > Files and picks the file | the file chooser | `../patterns/adding-a-material.md` | "Just drag the archive onto the Research folder icon, or click the Research folder, then choose File > Import > Files, and select the file you want to import." |
| 2' | app | or chooses Import > Web Page and types the address, and a title if wished | a small dialog: the URL, a title | `../patterns/adding-a-material.md` | "choose File > Import > Web Page, enter a URL, and, if you wish, a title." |
| 3 | app | sees the item in the research folder, named for the file or the page | the research list | `../patterns/a-material-in-the-project-tree.md` | "Text files, PDFs, graphics, audio files, videos, and more." |
| 4 | app | clicks it; it opens in the editor; renames it by double-clicking the name if wished | the item's page | `../patterns/a-materials-own-page.md` | "Double-click the name, and type what you want." |

**Counts:** a file: 2 steps · 0 emails · 0 typed fields. A web page: 2 steps · 0 emails · 1 typed field (2 with the title). A drag: 1 step. NotebookLM's file: 3 steps (Add sources, the kind, the file) · 0 fields; its paste: 3 steps · 1 typed field (the text). Docs' citation source: 7 steps · the fields typed (`../patterns/adding-a-material.md`).

## Variants

- **From a file** (.txt, .md, .docx, .pdf, an image): the path. Scrivener: "any file type anywhere in the Binder that isn't the Draft folder"; NotebookLM: "Microsoft Word (docx), Text (txt), Markdown (md), PDF files (pdf)", "Images"; Pinpoint: "Select one or more documents from your computer or from Google Drive."
- **From a web address:** step 2'. Scrivener keeps the page; NotebookLM keeps "Web URLs"; Obsidian's Web Clipper "lets you highlight pages and save web content to your vault."
- **By paste:** NotebookLM "Copy and pasted text"; Obsidian "You can paste attachments directly into your notes." Same as the path from step 3, with no name until typed.
- **By drag and drop:** step 2's first clause; Obsidian "If you drag a file from your file system into an open editor, Obsidian copies the file to the default attachment location."
- **Several at once:** Pinpoint "Select one or more documents"; Scrivener's Import > Files takes several (the blog says "the file"; several: not found).
- **On a phone:** not found in any source read; the studio shows one area at a time on a phone (`EditorPage.tsx`, `mobileArea`).
- **A received brief:** out of this pass's scope (`scratchpad/brief-journey-brief-2026-09-25.md`). Where they meet: a brief that arrives as a file or a paste is a material by this path, kept as received and read beside the writing; the Brief page is that pass's own surface and this record does not touch it.
- **Too big or the wrong kind:** NotebookLM refuses a source over "500,000 words or up to 200MB"; Pinpoint "You can upload only supported file formats." The studio's limits: not found for a browser app; an open point.

## The studio's path today

| # | Where | The person does | Meets | Where in the code |
|---|---|---|---|---|
| 1 | app | clicks `+` on the tree's Materials row, or drops a file on that row or on the pane | the menu "Add material": From a file… · From a web address… · Paste text | `ProjectTree.tsx`; `EditorPage.tsx` `addMaterialRows`, `onFileDrop` |
| 2 | app | picks a file in the computer's own dialog, or picks "From a web address…" or "Paste text" | the new material, open in the pane beside the writing: named for the file; or "Untitled material" with the caret in its "Web address" or in its text | `EditorPage.tsx` `showAdded`; `MaterialReader.tsx` |
| 3 | app | pastes the text into "Paste the research document here.", or types the page's address and opens it from the ⋮ ("Open in new tab") | the page, then Done | `MaterialReader.tsx` |
| 4 | app | renames it by double-clicking the pane's header, if wished | — | `MaterialReader.tsx` `PaneMaterial` |
| 5 | app | fills "Link or citation" under Sources if wished, "Add another source" for more | Sources | `MaterialReader.tsx` |

**Counts today:** a file: 2 steps (the `+`, the file) · 0 typed fields; a drop: 1 step. A web address: 2 steps · 1 typed field (2 with the title). A paste: 3 steps to a material with a name (the `+`, the paste, the title) · 2 typed fields; a third (the source) if filled. One `+`, one destination: the pane.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | one `+` on the tree's Materials row opens the ways in: From a file… · From a web address… · Paste text; a dropped file lands on that row or on the pane | The record's three ways; the studio's `+` is the one control (NotebookLM's "Add sources"). The pane's two `+` go, with the pane's list (`../patterns/the-reading-pane-beside-the-editor.md`). A web address is kept as a link and never fetched: a browser page cannot read another site's text, so the text is pasted if it is wanted | ADR 0244 §1 and §2; ADR 0039; ADR 0237 §2; reading a PDF or an image beside the writing is MB-4; .docx, .md and .txt already read (ADR 0179, ADR 0182) |
| 3 | the item is named for the file; a paste or a web address is "Untitled material" until typed | Scrivener and Obsidian keep the file's name; the studio reads no page, so it has no page title to take | ADR 0040; ADR 0244 §2 |
| 4 | the new material opens in the pane beside the writing, not on a page of its own: its name a heading renamed in place | Every added material opens in the pane, where it is read beside the writing (Scrivener's copyholder); its own page stays one press away ("Open in full") | ADR 0244 §2; ADR 0222 §3 |
| 5 | Sources, as today | The corpus's placement of attribution below the body | `research/many-sources-on-one-research-item.md`; ADR 0170 |

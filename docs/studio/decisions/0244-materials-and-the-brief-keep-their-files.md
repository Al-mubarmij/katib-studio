# ADR 0244 — Materials and the brief keep their files: one material read beside the writing in a pane that resizes and scrolls like every studio's, and a brief that is a page with properties, files and a document

- **Status:** Accepted (2026-09-25); point 3 rewritten 2026-09-26 to the pane as built after the owner's review (ADR 0246), then the same day to the pane's own list and empty state (the owner: "in materials you can't open it unless you use the navigator"). Supersedes ADR 0182 §3 (no file is stored) and ADR 0179 §1 in part. Revises ADR 0040 §1 and its addenda (the pane shows one material, not an accordion; the body is a rendered page edited as an act, not a text box), ADR 0031's pane rule (the pane stays with its document) and ADR 0054's row-first way back (one click opens the source beside, at the words). ADR 0026's fields stand. Amended by ADR 0248 (2026-09-26): every signed-in project's files count toward the 15 GB, and MB-3 comes before the move at sign-in. Amended by ADR 0249 (2026-09-26): a material's file is at most 25 MB, kept in R2, and fetched on a device when the material is opened. Amended by ADR 0254 (2026-10-09): the server serves a kept file as a download under a sandbox unless its kind cannot run, and deletes a project's files when the project is deleted forever.
- **Date:** 2026-09-25
- **Numbering:** 0244, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0026 (the brief's fields), ADR 0040 (materials), ADR 0044 §8 (the shared resizer), ADR 0003 (non-modal), ADR 0011 (no autosave in a writer's own project), ADR 0236 (shared projects), ADR 0240 (the storage limit), ADR 0237 (every surface copies a record).
- **Evidence:**
  - The brief: `reference/brief-journey-2026-09-25.md` and `reference/brief-audit-2026-09-25.md`, with the records `patterns/the-brief-page.md`, `attaching-a-file.md` and `an-attached-file-in-a-list.md` and the journey `patterns/journeys/receiving-and-working-from-a-brief.md`.
  - Materials: `reference/materials-journey-2026-09-25.md` and `reference/materials-audit-2026-09-25.md`, with the records `patterns/the-window-splitter.md`, `the-reading-pane-beside-the-editor.md`, `a-materials-own-page.md`, `adding-a-material.md` and `linking-a-passage-to-the-writing.md`, and six journeys in `patterns/journeys/`.

## Context

The owner, 2026-09-25, on the Brief page: "the brief page looks pretty fucked up and highly invented and you can upload a file you can't remove, don't patch, what caused it is you didn't look how to do things end to end, i need full solutions, full journeys". The same day, on materials: "there's a huge problem in materials view in terms of resizing and the nested scroll, it's not professional at all and clearly invented [...] materials idea and current functionality in general needs to be audited end to end, not patched".

What the passes found:

- **The brief page.** No tool holds a brief as a column of boxes. Each holds the job's few facts as properties, its files in a list, and the brief itself as a document, and every one keeps the file. The studio's page is a raw file control, a fill that runs straight into the record and leaves its leftover lines on the page, a file it never keeps and so can never remove, and an explainer under every field.
- **Materials in the pane.** The pane is an accordion of every material. Its `<header>` and each auto-grown `<textarea>` sit inside one scroller, so the header scrolls away and the text box scrolls inside a scrolling pane. The divider changes a number, but the pane is capped by the writing's 34rem floor and by `max-inline-size: 50%`, so its width never moves, and the divider itself scrolls away. The heading wraps to "Materia / ls" beside three chips and two buttons.
- **Adding.** A material can only be pasted in; file, web address and drop are dead ends. Five other findings: Remove is refused after the choice; materials cannot be searched; the way back from a linked passage ends on a page that replaces the writing; the pane closes on every document switch; and the hand-off's script-with-sources writes every material's whole body.

## Decision

1. **A material may keep its file.** A material dropped, chosen or pasted as a file keeps the file's bytes as well as its readable text:
   - In IndexedDB the bytes are an ArrayBuffer, which reads back as itself in every browser (a stored Blob comes back from the tests' in-memory store as a plain object). A `.ktb` carries them, and a copy made from it has them.
   - The text of `.txt`, `.md` and `.docx` is read as today (`fileImports.ts`). A PDF or an image is kept and opens in the browser's own viewer. A `.csv` or an `.xlsx` opens as a table and a recording plays, both on the material's page and in the pane (ADR 0259 point 4).
   - A kept file can be opened, downloaded, replaced with a new version (the old one stays as its own material) and removed.
   - Locally, the only limit is the browser's storage. In a shared project, a file is kept in R2 at most 25 MB, and counts toward the owner's 1 GB with the rest of what their projects hold (MB-3; ADR 0249 point 1), fetched on a device when the material is opened.
2. **Adding a material** is one "+" on the Navigator's Materials row, or the same rows under the pane's title menu, with three choices: a file, a web address or a paste. Files can also be dropped on the row or the pane. Several chosen or dropped together all come in, one material each.
   - **A web address** is kept as a link: its address and a title the writer can edit, opened in a new tab. A browser page cannot read another site's text, so the text is pasted if it is wanted. That limit is stated in the row's help.
   - **A web page with no name goes by its address** wherever a material is named.
   - **Every added material opens in the pane,** the last of several.
3. **The pane shows one material, beside the writing at full height.** The pane's title is a menu of the project's materials, the one showing ticked, with the add choices under them (Scrivener's header bar); the Navigator's Materials branch is a second list.
   - **Where it stands:** on the trailing side of the writing, at the stage's full height, never under it on a desk (`the-reading-pane-beside-the-editor.md` row 8). The owner, on the first build's three-line strip under the script: "the material is much much worse than before". When the stage cannot hold the writing's 34rem and the pane's reading floor (Butterick's 45 characters at the reading size), the Navigator gives way, then Properties (Apple, Sidebars); each comes back by itself when there is room, or from its own button.
   - **The layout:** the pane's header is the docks' own (41px: the material's title, Open in full, its ⋮ menu and Close) and stays fixed. The body is the one scroll area, a rendered page at the page's own size and leading (18px on 1.6, Arabic on 1.7), 49 to 54 characters a line. Editing a material's text is an act ("Edit" on its ⋮) that ends as a text field's does, with a click away or Escape; text pasted into an empty material is the page at once (the owner, 2026-09-26, turned down a "Done" button). A material "kept as received" is never edited. The docks' header and the formatting toolbar share one height, so the top row's lines run straight across.
   - **Acts at the selection:** words selected in a source, while it is read or edited, show "+ keyword" and "Insert into the writing" beside them (Zotero's placement). No permanent bar holds an occasional act, and the "Used" and "Unused" labels, the boxes around read text and the help sentences go.
   - **The divider** is the APG window splitter, and the studio's shared resizer becomes it for every pane:
     - `role="separator"` with its value, and keys that move it;
     - double-click to restore the default width;
     - a minimum for each side and no 50% cap;
     - it stands outside the scroller, and the width it sets is the width drawn.
   - **Which material the pane shows:** it stays with its document. The status bar's Materials button opens the one read last, or the first. With no materials, the pane opens empty, with "No materials yet" and an "Add material" button (VS Code's empty view); the Navigator is never opened for it (the owner, 2026-09-26).
4. **Every pane scrolls once.** Each docked pane with a header and a body gets the same rule: the header fixed, one scroll area, no text box growing inside a scrolling parent. The build walks every pane, not only materials.
5. **Linking and the way back.** Words inserted from a source are linked to it, and the notice names the section and the source. A ⌘-click on them opens the source in the pane with the words lit (Zotero's "Show on Page"). The writing stays where it is.
6. **Removing a material always works.** The writing's links to it become detached (the states the studio already has), and ⌘Z brings it back with its links. Nothing is refused after the choice. Delete for good (C9-4, ADR 0259 point 2) is the other act, under Remove: the material, its file and its links leave the project, every version, Trash and this device's stores, it is asked once, and it is not undone.
7. **At hand-off,** script-with-sources lists the materials the script used, each by its title and sources, never their whole bodies.
8. **The Brief is a page with properties, files and a document.** It keeps its tree row. Linear's order and Notion's rows:
   - **The properties:** the line and choice fields (ADR 0026) as label-and-value rows, with no paragraph under any of them. The trade's word for each field is on its label's hover and on the Help page, once.
   - **The files:** GOV.UK's drop zone with "Choose file". Each file is a row with Open, Read beside the writing, Download, Replace with a new version and Remove, and it is also a material in the tree (point 1).
   - **The document:** the block fields as the brief's own text, one heading per field, written under like any page.
   - **Filling from a file** is an act on the file's row, "Fill the brief from this file". It shows a review in place, never a dialog: one row per field the file named, each editable, and nothing is written until "Update" (Zoho's word). It fills only empty fields unless the writer picks one. Anything that matched no field stays in the file, one press away, and nothing is printed on the page. Leaving the review applies nothing. One ⌘Z undoes the whole fill.
   - **Help's sentence** saying three fields are "deliberately not here" is corrected for the campaign, which has them (ADR 0158).

## Units

| # | Unit | State |
|---|---|---|
| MB-1 | Points 1 to 7: files kept locally and in a `.ktb`, adding, the one-material pane on its records, the window splitter in the shared resizer, one scroll per pane across the studio, the way back, removing and the hand-off's sources. Proved on screen by `e2e/materials.spec.ts` (12 checks per engine, three sizes, English and Arabic: 18 to 25 lines of a source in view, up from 8 to 22) | landed 2026-09-26 |
| MB-2 | Point 8, the Brief page on its three records, its files as MB-1's materials | planned, after MB-1 |
| MB-3 | Files in a shared project, stored by the server under the studio's own limit (ADR 0249 point 1). A file added on one device is kept there and sent to the server under the same key; a device that opens the material and does not hold it fetches it from the server and keeps it for next time. The server keeps each file under its project's id, so a project reads only its own files. Proved on screen by `e2e/materialFileOnTheServer.spec.ts` (Chromium and WebKit, English and Arabic): a file kept on the device that added it and sent to the server; a second device, which never held it, fetches it and downloads the same bytes; a file over 25 MB refused before anything is kept | landed 2026-09-27 |
| MB-4 | A PDF or an image read beside the writing, after one check that a blob URL may be framed under the studio's CSP; Find over materials | planned |

## Stated limits

- A kept file whose every material was only removed keeps its room until one of them is deleted for good or the browser's own storage for the studio is cleared.
- "From a web address…" and "Paste text" each make an "Untitled material" until the writer names it.
- Three of the pane's measures have no published number: the title's size (the tree row's), the own page's title size, and the Sources field's line.
- In WebKit, closing a test's browser context after `materials.spec.ts` sometimes stalls past the suite's 60-second limit, on a different test each run, after every step has passed. The cause is not found.
- No text is read from a PDF or an image. The studio has no reader for either, and reading one would need a PDF library or OCR, which is a separate decision.
- The brief packet's Arabic label ("الموجز" against the trade's "البريف") waits on the owner's native check (A12).

## Consequences

A file the writer brings stays theirs: kept, opened, replaced and removed. A material reads beside the writing in a pane that resizes and scrolls the way every studio's panes do, and the same rule reaches every pane. The Brief page stops being a form: the job's facts stay short, its files stay listed, and the brief is written like any other page.

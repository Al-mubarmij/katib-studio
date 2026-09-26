# Linking a passage, and the way back

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25. Draft for the main session; nothing here is in the repository yet._

- **Journey:** A writer reading a material beside the writing finds the words a sentence rests on, links them so the writing knows its source, and later, from the writing, goes back to the exact place in the source.
- **Who walks it:** the writer, and later a reader of the hand-off who wants to check a claim.
- **Primary product:** Zotero. Its reader documents the whole round trip in its own help: mark a passage, take it into a note, the note keeps a link back, "Show on Page" from the note, "Show Item" from a citation.
- **Cross-checks:** LiquidText and MarginNote (the same round trip), Obsidian (block links and live embeds), Google Docs and Zotero's word plugin (the citation, one way).
- **Sources:** as quoted in `../patterns/linking-a-passage-to-the-writing.md`: Zotero, "PDF Reader", https://www.zotero.org/support/pdf_reader; "Notes", https://www.zotero.org/support/notes; "Using the Zotero Word Plugin", https://www.zotero.org/support/word_processor_plugin_usage; LiquidText, https://www.liquidtext.net/features; MarginNote, https://www.marginnote.com/; Obsidian, https://obsidian.md/help/links and https://obsidian.md/help/embeds; Google Docs Editors Help, https://support.google.com/docs/answer/10090962.
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | reads the source beside the writing | the reader | `../patterns/the-reading-pane-beside-the-editor.md` | — |
| 2 | app | selects the words and marks them (highlight or underline) | the mark in the source, kept with the item | `../patterns/linking-a-passage-to-the-writing.md` | "The reader supports two highlighting/underlining modes." "stored in the Zotero database" |
| 3 | app | takes the mark into the note: Add Item Note from Annotations, or drags the mark in | the words in the note, with a link back | `../patterns/linking-a-passage-to-the-writing.md` | "click one of the '+' buttons and select Add Item Note from Annotations"; "Annotations added to notes will automatically include links back to the PDF page" |
| 4 | app | writes on | — | — | — |
| 5 | app | later, from the words in the note, clicks the link back: Show on Page | the source, open at the page, the mark lit | `../patterns/linking-a-passage-to-the-writing.md` | "click the annotation and click 'Show on Page' in the popup that appears"; "Zotero will open the PDF to the page where the annotation was made" |
| 6 | app | from a citation in the text, Show Item | the item | `../patterns/linking-a-passage-to-the-writing.md` | "click the citation and select 'Show Item'" |

**Counts:** 3 steps to link (select, mark, take into the note) · 0 emails · 0 typed fields. The way back: 1 click ("Show on Page"; LiquidText "tap within your document to find that excerpt"). MarginNote: the same, "Bidirectional links between card and source page."

## Variants

- **From the writing first** (the writer has a sentence and wants to say where it came from): the sources go source → note only; Docs and Word cite at the caret (Cite; Insert Citation), one way, with no passage. Zotero's plugin: Add/Edit Citation, type, Enter, Enter: 4 steps · 1 typed field; "Show Item" back to the item, not to a passage.
- **The words in the source change** (the material is edited): Obsidian keeps file links across renames; a link whose words moved: not found in any source. The studio's own states: Attached, Detached, Reattach (ADR 0020).
- **The words in the writing change:** same; not found.
- **The linked words are quoted verbatim in the writing:** Zotero's note holds the words with the link; the studio's "Insert into the writing" (ADR 0230) does the same into the text.
- **Several sources for one sentence:** Zotero's citation dialog takes several items (not quoted); the studio: several links on overlapping ranges, not found in the code as a rule.
- **On a phone:** not found.
- **At the hand-off:** `materials-at-the-hand-off.md`.

## The studio's path today

| # | Where | The person does | Meets | Where in the code |
|---|---|---|---|---|
| 1 | app | selects words in the writing, chooses Edit ▸ Link source passage (or the right-click row) | the pane opens if closed; the banner "Linking from the [script]", the quote, "Select the words in the source that those words rest on, then link them.", "Cancel"; the caret goes into the sole expanded material's body | `commands.ts` 1492-1508; `EditorPage.tsx` 3950-3966; `MaterialReader.tsx` 1584-1597, 1512-1517 |
| 2 | app | selects the words in the source's `<textarea>` | "Link selection" (compact, in the body) | 433-445 |
| 3 | app | presses Link selection | notice "Link recorded; source not checked."; the writing shows an underline on the words; the pane's list "[n] linked passage(s)" | `StudioProvider.tsx` 5386-5411; `canvas/chrome.ts` 333-337; `MaterialReader.tsx` 672-754 |
| 1' | app | or, in the source: selects words and presses "Insert into the writing" | the words land at the caret, linked; notice "Inserted into [section], linked to [material]." | 465-491; `StudioProvider.tsx` 5466-5502 |
| 4 | app | later clicks the underline in the writing | the Inspector's Sources row lights: "[title]", "Source attached · Manuscript attached", "Source: “…”", "Manuscript: “…”", "Go to passage", "Go to source", "Unlink" | `EditorPage.tsx` `openAnchoredRecord`; `InspectorTab.tsx` 372-470 |
| 5 | app | presses "Go to source" | the material's page opens with the link row | `InspectorTab.tsx` |
| 6 | app | from the source's list, "Go to the [script]" | the writing at the words | `MaterialReader.tsx` 672-754 |

**Counts today:** from the writing: 5 steps (select, the command, the pane and banner, select in the source, Link selection) · 0 typed fields. From the source: 4 (open the pane, expand, select, Insert). The way back: 2 clicks (the underline, then "Go to source"), and the source opens as a PAGE, replacing the writing, not beside it. Dead ends: the quotation card's field cannot arm the link (ADR 0047 §7, C-073); the underline's `title` is hover-only; Findings lists only detached links.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | select in the source's rendered body (not a `<textarea>`), then "Insert into the writing" or "+ keyword" at the selection | The record's mark is on a read document; the studio's selection seam moves off the text field with the pane's rebuild | ADR 0031's seam; `../patterns/a-materials-own-page.md` |
| 3 | "Insert into the writing" is the record's step 3 | Kept as today with its notice | ADR 0230 |
| 1 (from the writing) | kept as the studio's second direction, with the banner | Zotero has no writing → source arming; the studio's is its own instrument. Kept, its words in Differences | ADR 0020 |
| 5 | one click on the underline opens the source BESIDE the writing at the passage, lit; the Inspector row stays for the detail and Unlink | Zotero's "Show on Page" is one click and shows the page; the studio's two clicks ended on a page that replaced the writing. "Go to source" and Findings' row for a loose writing end take the same way; a detached source end keeps the row, then the page, where Reattach source is | ADR 0244 §5 (revises ADR 0054) |
| the states | Attached · Detached · Reattach source · Reattach manuscript | The studio's own, no source; kept | ADR 0020 |

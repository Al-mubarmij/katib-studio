# An attached file in a list

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 for a file that has been added to a project, shown as a row: on the Brief page first (`journeys/receiving-and-working-from-a-brief.md`, steps 4 and 5) and in the tree's Materials branch, which `a-material-in-the-project-tree.md` already records for the right-click. Draft for the main session; nothing here is in the repository yet. Nothing here is guessed: an element no source gives is left out._

- **Pattern:** A file that has been added, shown as a row in a list: its name, its state, and what can be done with it: open it, download it, replace it with a new version, and remove it.
- **Sources:** all read on 2026-09-25.
  - MOJ Design System, "Multi file upload": https://design-patterns.service.justice.gov.uk/components/multi-file-upload. The list heading "Files added"; each row the file's name with "Uploading" then "Uploaded"; a "Delete" link per row; errors one per file through the GOV.UK error summary.
  - IBM Carbon, "File uploader" (from its source, `usage.mdx`, see `attaching-a-file.md`): the anatomy has the uploaded file and a delete icon; states loading, success, uploaded; a file is removed by its delete icon.
  - Notion Help, "Database properties": https://www.notion.com/help/database-properties. On a file in the Files & media property, "•••" gives "Delete," "Download," "Full screen" or "View original"; "use the ⋮⋮ to the left of uploaded files to drag and re-order them." Notion Help, "Images, files & media": https://www.notion.com/help/images-files-and-media: download from "the download icon at the top right"; Replace and Delete in the block's menu.
  - Atlassian, Jira Software Data Center, "Attaching files and screenshots to issues": https://confluence.atlassian.com/jirasoftwareserver/attaching-files-and-screenshots-to-issues-939938913.html. The "attachments section"; sorting from "the three dots to the right of the attachments section"; thumbnail and list views; to delete, "hover over the attachment and select the bin icon", or "Manage attachments"; the permissions "Delete own attachments" and "Delete all attachments". Confluence Cloud, "Manage uploaded files": https://support.atlassian.com/confluence-cloud/docs/manage-uploaded-files/. "Select Show details from the floating toolbar at the bottom right of your screen and then select Attachments."; "Right click on the name of the file you'd like to download to save it to your computer, or select Download All."; "Click Properties next to the attachment you want to edit" to "Change the file name."; a new version: "Upload a file with the same name as the current version to the page" or "select the up arrow icon"; "You can download or share previous versions of an attachment, but it is not possible to revert to a previous version."; "Delete next to the attachment you want to delete"; "Space administrators can restore files from the trash, but when a specific version is deleted, it cannot be restored."
  - Basecamp 5, "Docs & Files": https://5.basecamp-help.com/article/1079-docs-and-files. "rename files and add notes after uploading"; the "⋮" menu with "Move"; "Replace with a new version"; "Download files or folders"; "Preview images, PDFs, and uploaded files directly in Docs & Files." "Archiving, Trash, and Restoring": https://5.basecamp-help.com/article/1133-archiving-trash-and-restoring: "Put in the trash"; "Items stay in the trash for 25 days before being permanently deleted, or until you empty the trash - whichever comes first."
  - Linear Docs, "Project overview": https://linear.app/docs/project-overview. A resource is edited from the "⋮" icon shown on hover; "Add a link label to give the link a title, otherwise we'll show the link source".
  - Google Drive Help, "View & open files": https://support.google.com/drive/answer/2423485. Previews "videos, PDFs, Microsoft Office files, audio files, and photos."; a PDF "in preview mode in the same tab"; other programs by "Open with".
  - Literature & Latte, Scrivener's Research folder (2021-10-27): https://www.literatureandlatte.com/blog/use-scriveners-research-folder-to-store-information-about-your-project. Files kept as they are; read beside the text by "choose View > Editor Layout, then Split Horizontally or Split Vertically". Its binder menu's rows (Open, in Other Editor, in Copyholder, Move to Trash, Reveal in the Finder) are quoted in `a-material-in-the-project-tree.md`.
  - Ulysses (2018-02-12): https://stories.ulysses.app/attachments-tips/. "They belong to a sheet, but not to the text on that sheet, i.e. they will not be included when you export."; "the paperclip icon on the editor toolbar"; "I can even detach images and PDFs, adapt the window size as I need and leave them permanently open." How one is removed: not on the page.
  - Zoho Recruit, "Import Candidates from Documents": https://help.zoho.com/portal/en/kb/recruit/talent-sourcing/import-candidates/articles/import-candidates-from-documents. "Import > Import from Document"; "review the extracted details on the Parsing Review screen. Make any necessary edits, then click Update."
  - ClickUp Help, "Delete attachments", search summary only (403): hover, "..." then "Delete"; "When you delete an attachment from a task or comment, the file is removed from that location and from any other place in ClickUp where the same attachment is reused or referenced." monday.com Support, "The Files Column", search summary only (403): hover, the "Delete" icon, then confirm.
  - **Where they differ, and which this record follows.** The row's acts open from "•••" (Notion), "⋮" (Basecamp, Linear), the bin icon on hover (Jira), a link on the row (MOJ "Delete"), or the right-click (Scrivener). The record follows the studio's own material record for the right-click and puts the same rows behind "⋮" on hover, Linear's and Basecamp's control on a row in a list. The word for removing: "Delete" (MOJ, Notion, Confluence, ClickUp, monday), "Put in the trash" (Basecamp), "Move to Trash" (Scrivener), a bin icon (Jira); the studio's word for taking a material out is "Remove", with ⌘Z where the products confirm or keep a trash (`a-material-in-the-project-tree.md`, Differences row 4); the record keeps the studio's word and lists the precedents'. A new version: Basecamp "Replace with a new version" (the words) and Confluence (the old version kept to download); the record takes Basecamp's words with Confluence's keeping. Open: Notion "View original", Basecamp "Preview", Drive "preview mode"; the studio's word is "Open" (`a-material-in-the-project-tree.md` row 1). Views: Jira's thumbnail and list views, Atlassian's "File view switcher"; the record takes the list only, as MOJ, Confluence's Attachments and Basecamp show it.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Files added | The list's heading (MOJ). |
| 2 | text | [file name] | The row's name, the file's own (MOJ; GOV.UK; Linear: "otherwise we'll show the link source"). |
| 3 | text | Uploading | The row's state while the file comes in (MOJ; Carbon: loading). |
| 4 | text | Uploaded | The row's state once it is in (MOJ; Carbon: uploaded). |
| 5 | other control | ⋮ | On hover or focus, opens the row's acts (Linear; Basecamp; Notion "•••"). |
| 6 | menu item | View original | Opens the file as it is (Notion; Basecamp: "Preview images, PDFs, and uploaded files directly in Docs & Files."; Drive: "in preview mode in the same tab"). |
| 7 | menu item | in Other Editor | Opens the file beside the text being written (Scrivener; Ulysses: "leave them permanently open"). |
| 8 | menu item | Download | Saves the file back to the computer (Notion; Confluence: "Right click on the name of the file you'd like to download to save it to your computer"; Basecamp: "Download files or folders"). |
| 9 | menu item | Replace with a new version | Takes a new file in the old one's place (Basecamp; Confluence: "select the up arrow icon"); the old version stays to download (Confluence: "You can download or share previous versions of an attachment"). |
| 10 | menu item | Properties | Renames the file (Confluence: "Change the file name."; Basecamp: "rename files and add notes after uploading"). |
| 11 | menu item | Delete | Takes the file out of the list (MOJ; Notion; Confluence; Basecamp "Put in the trash"; Jira: "the bin icon"). Last. |
| 12 | other control | ⋮⋮ | Drags the row to reorder the list (Notion). |
| 13 | other control | — | The right-click on the row, with the same rows (Scrivener's binder menu; `a-material-in-the-project-tree.md`). |
| 14 | text | [the error for this file] | Under the row, one message per file (MOJ). |
| 15 | menu item | Import from Document | Fills the record from this file, after a review (Zoho). |

## Steps

1. A file is picked (`attaching-a-file.md`). Its row appears at the end of the list (row 1), named as the file is (row 2), "Uploading" (row 3), then "Uploaded" (row 4).
2. The person hovers or focuses the row; ⋮ (row 5) shows. Pressing it, or right-clicking the row (row 13), opens the acts: open (rows 6, 7), download (row 8), replace (row 9), rename (row 10), then, last, Delete (row 11).
3. View original (row 6) shows the file in the main view; in Other Editor (row 7) opens it beside the writing.
4. Replace with a new version (row 9) opens the file dialog again; the new file takes the row; the old version stays to download.
5. Delete (row 11) takes the row out. Confluence, monday and ClickUp confirm first; Basecamp keeps it 25 days in the trash.
6. A file that could not be taken keeps its row with its error under it (row 14) until it is deleted or replaced.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Files | The Brief page's section heading (`the-brief-page.md` Differences row 5; `attaching-a-file.md` Differences row 1) | open point 8; ADR 0039 |
| 3 | Reading… | The studio reads the file on the writer's machine; nothing is uploaded (`attaching-a-file.md` Differences row 6) | the Charter; ADR 0182 |
| 4 | not shown | Once the file is in, the row shows its name and nothing else; the studio's row for a material carries a "Used" or "Unused" stamp in the reading pane (`MaterialReader.tsx`), which is the studio's own state | ADR 0031 |
| 5 | ⋮ | Kept. The tree's rows open the same acts on the right-click today (`CONTEXT_MENUS['tree-material']`); the ⋮ on hover is the row's control in a list, as Linear and Basecamp show it | `a-material-in-the-project-tree.md`; ADR 0040 |
| 6 | Open "[title]" | The studio's row (`a-material-in-the-project-tree.md` row 1). On the tree's row it opens the material's reading surface. On the ⋮ of a material that keeps its file (its page and the pane beside the writing), it opens the file itself in a new tab, in the browser's own viewer, as every precedent opens it; a kind that could run script there is handed over as bytes, which the browser saves | ADR 0031; ADR 0244 §1 |
| 7 | Read "[title]" beside the [Script] | The studio's row, with its tick while the pane shows it (`a-material-in-the-project-tree.md` row 2) | ADR 0031, ADR 0040 |
| 8 | Download | Kept as written, on the ⋮ of a material that keeps its file: the file as it was received, under its own name | ADR 0244 §1 |
| 9 | Replace with a new version | Kept as written. The material keeps its sources and its links and takes the new file and its text (a name the writer never changed follows the file); the old version stays as a material of its own, just after it, named for its file, that the writer can still open (Confluence's keeping). One ⌘Z undoes it. On the Brief page the fill runs again on the new one if asked, filling only what is empty | ADR 0244 §1; ADR 0182 |
| 10 | not shown | A material's title is edited on its own reading surface; the registry has no rename for it (`a-material-in-the-project-tree.md` Differences row 3) | its open point 5 |
| 11 | Remove "[title]" | The studio's word; undone with ⌘Z, so nothing is asked and nothing waits in a trash. It always acts; the writing's links to the material detach, where the products confirm | `a-material-in-the-project-tree.md` Differences row 4; ADR 0244 §6; ADR 0236 §2a for a role that cannot edit |
| 12 | not shown | The Brief page's files are in the order they were added; the tree's Materials branch keeps its own order | not found in the studio |
| 14 | That file could not be read. It takes .txt, Markdown and Word (.docx) files. | Today's sentence (`StudioProvider.tsx:2153`), shown as the greyed reason on row 15 for a file whose text the studio cannot read (a PDF, an image), not as an error under the row, since the file itself is kept | ADR 0182; ADR 0013 (greyed, never hidden) |
| 15 | Fill the brief from this file | The studio's own act, on the file's row where Zoho puts "Import from Document" on the record; its review and Update are on the Brief page (`the-brief-page.md` rows 13, 14). Shown greyed with row 14's reason when the file's text cannot be read; not shown on a row outside the Brief page | ADR 0182; the words are the main session's to rule, since today's "Fill the fields it names" (`BriefView.tsx:370`) names no file |
| Step 5 | ⌘Z | As row 11 | `a-material-in-the-project-tree.md` |

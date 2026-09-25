# Restoring a deleted page inside a shared item

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-12._

- **Pattern:** An editor brings back a page, sheet, tab or file that someone deleted from inside a shared item.
- **Sources:** eight, read on the date below. The sources have two ways back. Where the deleted part is an item of its own (Notion's pages, the files in a Dropbox shared folder, Linear's documents), it goes to a list of deleted items that the others can open and restore from: Notion's Trash, Dropbox's deleted files ("any member of the folder can restore the file") and Linear's "Recently deleted". Where it is part of one file (a tab in a Google Doc, a sheet in Google Sheets, a page in a Figma file), it comes back from the file's version history, by restoring the version before the delete or by copying from it. The record follows the list of deleted items, the way three of the five take and the one that fits a project's documents, each an item of its own like Notion's pages; the version history comes second, as Notion itself offers both. The list's name follows Notion, "Trash", the word Drive and Figma use for their own; Linear says "Recently deleted" and Dropbox "Deleted files". The sources agree that restoring is for those who can edit: Dropbox, Figma and Docs say so outright, and Notion's version history asks for at least Can edit; Notion's help does not say who may restore from its Trash.
  - Notion Help, "Delete & restore content": https://www.notion.com/help/duplicate-delete-and-restore-content ("Hover over the page in your left sidebar, select ••• (or right click) and select Delete from the menu."; "You'll see Trash at the bottom of your sidebar"; "Search for a specific page. Filter by the following: Last edited by ... In ... Teamspace"; "Open a deleted page to see its contents. From there, you can restore the page or permanently delete it from the trash. Note that you won't be able to edit a page that's in the trash unless you restore it."; "To access version history for a page, you will need at least Can edit access."; "Open the desired version and click Restore."; "To recover only specific content blocks from a previous version, click on a certain version of a page, copy those blocks, and paste them into your current page."), with its screenshots of a page's ••• menu ("Page history", "Show deleted pages", "Delete") and of the mobile menu ("Move to Trash", "Version history")
  - Dropbox Help, "What happens when I delete a file from my Dropbox account?": https://help.dropbox.com/delete-restore/deleted-files ("When you delete a file from a shared folder, any member of the folder can restore the file.")
  - Dropbox Help, "How to restore or recover deleted files or folders in Dropbox": https://help.dropbox.com/delete-restore/recover-deleted-files-folders ("You can only restore a shared file if you have Can edit access."; "Select Show deleted files."; "Click Restore.")
  - Linear Docs, "Delete and archive issues": https://linear.app/docs/delete-archive-issues ("You can also recover deleted issues, projects, initiatives, or documents from the corresponding Recently deleted tab for up to 30 days."; "If you accidentally delete an issue, the fastest way to restore it is to use Cmd/Ctrl Z.")
  - Google Docs Editors Help, "Use document tabs in Google Docs": https://support.google.com/docs/answer/15499791 ("You only get the 'Delete' option if: You're an editor of the document. You have more than one tab."; Tab options, then Delete)
  - Google Docs Editors Help, "Find what's changed in a file": https://support.google.com/docs/answer/190843 ("To browse earlier versions of a file, you need permission to edit that file."; "At the top right, click Last edit."; at the top, Restore this version, then Restore; next to a version, More, then Make a copy), for documents and spreadsheets alike
  - Figma Help, "Create and manage pages": https://help.figma.com/hc/en-us/articles/360038511293-Create-and-manage-pages ("Right-click the page and select Delete.")
  - Figma Help, "View a file's version history": https://help.figma.com/hc/en-us/articles/360038006754-View-a-file-s-version-history ("Only people with Can edit access to the file can create, name, remove, or restore a file's version history."; "Select Show Version History from the options."; "Find and copy accidentally deleted assets."; "select Restore This Version."; "Click the Edit current version to exit version history.")
- **Date:** 2026-09-25

## Elements

_Rows 1 and 2 are on the shared item, rows 3 to 8 the Trash, rows 9 to 11 the version history. In the studio each row of the Trash is the Trash page's own row (`deleting-a-shared-item.md` rows 4 to 11), which shows when the document went (its row 5)._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Delete | On a page inside the shared item: moves it to the Trash (Notion; Figma's page list; Docs' Tab options, for an editor; Notion on a phone "Move to Trash"). |
| 2 | menu item | Show deleted pages | On the shared item's own menu (Notion's page menu, on its screenshot; Notion's Trash can also be filtered by the page a deleted one lived in, row 6). Dropbox's "Show deleted files", in a shared folder's settings, shows the folder's deleted files in place. |
| 3 | link | Trash | At the bottom of the sidebar; opens the deleted pages (Notion; Linear "Recently deleted", Dropbox "Deleted files"). |
| 4 | field | — | Searches the deleted pages (Notion: "Search for a specific page."). |
| 5 | other control | Last edited by | Filters by the last person to edit the page (Notion). |
| 6 | other control | In | Filters by the page the deleted one used to live in (Notion). |
| 7 | text | [page name] | Each deleted page (Notion). Opening it shows its contents, which cannot be edited until it is restored (Notion). |
| 8 | menu item | Restore | Puts the page back where it was (Dropbox; Notion "restore the page"; Linear). |
| 9 | menu item | Version history | On the item's menu: opens the list of its versions (Notion; Docs "Last edit"; Figma "Show Version History"). |
| 10 | button | Restore this version | Makes the chosen version the current one, which brings back what was deleted after it (Docs; Figma "Restore This Version"; Notion "Restore"). |
| 11 | button | Restore | Confirms row 10 (Docs). |

## Steps

1. An editor deletes a page inside the shared item (row 1). It leaves the item for everyone and goes to the Trash (Notion), or to the folder's deleted files (Dropbox), or, where the page is part of one file, it is simply gone from the current version (Docs, Figma).
2. Another editor opens the Trash (row 3), or the item's own list of what was deleted from it (row 2). They find the page by name or by filter (rows 4 to 7) and press Restore (row 8). The page is back where it was (Notion; Dropbox restores files "directly in the folder they were deleted from"). Right after deleting, undo brings it back as well (Linear, for an issue: "Cmd/Ctrl Z").
3. Where the page was part of one file, the editor opens Version history (row 9), picks the version before the delete and presses Restore this version, then Restore (rows 10 and 11). Figma first keeps the version as it was before the restore; in Notion "you can always go back to the page as it was". Or the editor copies what was lost out of the old version and pastes it into the current one (Notion, Figma), or makes a copy of the old version (Docs, "Make a copy").
4. A deleted page stays restorable for a time: Notion's Trash keeps it 30 days, Linear's Recently deleted 30 days, Dropbox's deleted files 30 days or more by plan.

Notion's Trash can also be filtered by "Teamspace", a unit the other sources do not have.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Show deleted documents | A project's parts are documents, not pages | ADR 0039, one word one thing; the studio's unit is a project and its parts are documents |
| 4 | Search | The sources give the field no name; a field needs one a screen reader can say | ADR 0046, accessibility at strict with no rule off |
| 3 | Nothing in Trash. | The sources give no words for an empty Trash; the project's Trash says what the studio's Trash page says, one Trash with one set of words | ADR 0141, the Trash |
| 8 | You can view this project but not change it. | Restore stays in a viewer's row, greyed, with the reason on hover, where the sources leave it to those who can edit | ADR 0236 §2a |
| 8 | You can comment on this project but not change it. | The same, for a commenter | ADR 0236 §2a |
| 7 | — | Notion's permanent delete from its Trash is not offered in a shared project: a document deleted inside it stays on the server, where anyone who can edit restores it; the writer's own project's documents have the Trash's Delete forever (`deleting-a-shared-item.md` rows 7 to 11) | ADR 0236's row S-12, "a document deleted inside a shared project stays on the server" |

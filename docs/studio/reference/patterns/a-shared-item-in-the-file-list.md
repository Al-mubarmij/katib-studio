# A shared item in the file list

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-12._

- **Pattern:** How a file that is shared shows in the person's list of files: where it sits, whose it is, and the menu it carries for its owner and for everyone else.
- **Sources:** ten, read on the date below. The sources mark a shared item by where it sits, not by a word on the item: Google Drive lists what others shared under "Shared with me", newest share first, with its owner, the date it was shared and its type; Figma lists it in Recents, under a tab its own screenshot cuts off at "Shared w" and its forum calls "Shared files"; Notion and Dropbox put it under "Shared" in the sidebar, and Notion puts the pages the person shared there too. A shared-icon beside the name in Drive is attested only by the titles of Drive community threads, not by a help page, so it is left out. The record follows Drive for the place and the row, the product ADR 0236 §1 point 2 names for a shared project, and because its view holds only what others shared ("Files shared with you."), so the owner's own item stays in the owner's own list. For the menu the sources agree that the owner deletes and everyone else only takes the item out of their own list: Drive's help says so in two sentences ("Move to Trash", or "Remove" when someone else is the owner); Figma's file menu is the one read whole on a screenshot, and there a person who is not the owner leaves from the Share dialog instead (`leaving-a-shared-item.md`). The menu's words follow Figma's screenshot, with Drive's "Remove" for the person who is not the owner. Drive's help writes "Move to Trash" in one article and "Move to trash" in others; the record takes "Move to trash", the form Figma's screenshot and the Docs File menu show.
  - Google Drive Help, "Find files shared with you in Drive": https://support.google.com/drive/answer/2375057 ("On the left, click Shared with me."; "Starting with the most recent file that was shared with you, you'll see: The date the file was shared with you. The owner of the file. The document type.")
  - Google Drive Help, "Delete files in Google Drive": https://support.google.com/drive/answer/2375102 ("Right-click the file and: Click Move to Trash. If someone else is the owner of the file, click Remove."; "Other people will have access to the file since you're not the owner.")
  - Google Drive Help, "Stop, limit, or change sharing": https://support.google.com/drive/answer/2494893 ("The file will be removed from your Drive, but other collaborators can still access it."; to get it back, open its link, then File, then Add to My Drive)
  - Google Docs Editors Help, "Delete a document, spreadsheet, presentation, or video": https://support.google.com/docs/answer/6023494 (with the file open, File, then Move to trash)
  - Google Drive Help, "Use buttons in your Drive toolbar": https://support.google.com/drive/answer/13318592 (share, download, rename, star, move and remove, as buttons on a selected file)
  - Figma Help, "Guide to the file browser": https://help.figma.com/hc/en-us/articles/14381406380183-Guide-to-the-file-browser ("The Recents page helps you quickly revisit any files you've opened, as well as files and folders people have recently shared with you."), with its screenshot of Recents and the tabs "Recently viewed" and "Shared w…"
  - Figma Help, "Delete and restore files": https://help.figma.com/hc/en-us/articles/360047512294-Delete-and-restore-files, its screenshot of a file's right-click menu
  - Figma Help, "Leave a file or prototype": https://help.figma.com/hc/en-us/articles/4420221688343-Leave-a-file-or-prototype
  - Figma Forum, "Delete the 'Shared Files' content in the 'Recents' navigation page": https://forum.figma.com/t/delete-the-shared-files-content-in-the-recents-navigation-page/66600 (Figma's reply of 2024-03-13: "At this time, the feature to remove a file from 'Shared files' is not supported.")
  - Notion Help, "Navigate with the sidebar": https://www.notion.com/help/navigate-with-the-sidebar ("Any pages that you've shared with select individuals in your workspace will appear under your sidebar's Shared section."), and Dropbox Help, "How to leave and remove a shared Dropbox folder": https://help.dropbox.com/share/leave-shared-folder ("Click Shared in the left sidebar.")
- **Date:** 2026-09-25

## Elements

_Rows 1 to 5 are the list of what others shared, rows 6 to 12 the item's menu._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | link | Shared with me | In the left sidebar; opens the list of items others shared with the person, the most recent share first (Drive; Notion and Dropbox "Shared", Figma's Recents tab "Shared files"). |
| 2 | text | [file name] | The item's name on its row (Drive). |
| 3 | text | [owner's name] | Whose the item is (Drive: "The owner of the file."). |
| 4 | text | [date shared] | When it was shared with the person (Drive: "The date the file was shared with you."). |
| 5 | text | [type] | What kind of item it is (Drive: "The document type."). |
| 6 | menu item | Open | Opens the item (Figma). |
| 7 | menu item | Copy link | Copies the item's link (Figma). |
| 8 | menu item | Share | Opens the item's Share dialog (Figma; a button on Drive's toolbar). |
| 9 | menu item | Duplicate | Makes a copy of the item (Figma). |
| 10 | menu item | Rename | Renames the item (Figma; a button on Drive's toolbar). |
| 11 | menu item | Move to trash | The owner's: puts the item in the Trash (`deleting-a-shared-item.md`). Figma shows it to anyone who can edit the file and its folder; Drive's help gives it to the owner. |
| 12 | menu item | Remove | Shown instead of row 11 to someone who is not the owner: takes the item out of their own list, and others keep their access (Drive). |

## Steps

1. Someone shares an item with the person. It shows at the top of their Shared with me (row 1), with rows 2 to 5 (Drive). In Figma it shows in Recents; in Notion under Shared in the sidebar.
2. The owner's own item stays in the owner's own list, since Shared with me holds only what others shared (Drive); Notion lists the pages the person shared under Shared as well.
3. The person right-clicks the item. The owner's menu holds rows 6 to 11. Someone who is not the owner sees row 12 in place of row 11 (Drive); in Figma they leave from the Share dialog (`leaving-a-shared-item.md`), since Figma's Shared files tab has no way to remove a file.
4. Someone who is not the owner presses Remove. The item leaves their list; they and everyone else keep their access, and opening its link, then File, then Add to My Drive, brings it back (Drive).

Figma's file menu also holds "Open in new tab", "Create new branch", "Add to your favorites", "Pin to project" and "Move file...", and Drive's Shared with me offers Organize, then Add shortcut, to file a shared item in the person's own folders; no other source has them.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 6 to 12 | More actions | The menu also opens from the card's ⋯ button, the library's one card menu, whose name shows on hover; a right click opens it too, as the record says | ADR 0136 |
| 6 to 12 | More actions for [file name] | The ⋯ button's name for a screen reader, told apart from the next card's by the project's name | ADR 0136 |
| 10 | You can view this project but not change it. | Rename stays in a viewer's menu, greyed, with the reason on hover, where the sources leave it out | ADR 0236 §2a |
| 10 | You can comment on this project but not change it. | The same, for a commenter | ADR 0236 §2a |

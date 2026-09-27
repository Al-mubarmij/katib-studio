# A shared item in the file list

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-12._

_Extended on 2026-09-25 for the studio's other right-click menus (ADR 0237, C-3): the menu's groups, where it opens and how, and the writer's own project card, which sits in the same grid. Everything above the extension notes is unchanged._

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
  - _Extension, 2026-09-25:_ Figma Help, "Delete and restore files", its screenshot https://help.figma.com/hc/article_attachments/27172086045591, read whole for its groups: **Open, Open in new tab ⁄ Create new branch ⁄ Add to your favorites, Pin to project ⁄ Copy link, Share, Duplicate ⁄ Rename, Move file..., Move to trash**. The menu opens at the pointer over the right-clicked file's card, which shows selected (outlined); no row shows a shortcut; the menu has no title.
  - _Extension:_ Google Drive Help, "Download a file": https://support.google.com/drive/answer/2423534 ("Right-click [and then] click Download."); "How to use Google Drive": https://support.google.com/drive/answer/2424384 ("To find more actions you can take on a file or folder, you can use “More actions.”", listing Rename, Share, Move to, Download; "Under the Search bar, click More actions"); "Use buttons in your Drive toolbar": https://support.google.com/drive/answer/13318592 (a selected file's buttons in order: Share, Download, Rename, Add to "Starred", Move, Remove, then "Find additional menu actions").
  - _Extension:_ Apple, Human Interface Guidelines, "Context menus": https://developer.apple.com/tutorials/data/design/human-interface-guidelines/context-menus.json ("Support context menus consistently throughout your app. If you provide context menus for items in some places but not in others, people won't know where they can use the feature and may think there's a problem."; "Show keyboard shortcuts in your app's main menus, not in context menus."; "Depending on the location of the selected content, a context menu might open above or below it"); Microsoft Learn, "Contextual commanding for collections and lists": https://learn.microsoft.com/en-us/windows/apps/design/controls/collection-commanding (Mouse "Right click"; Keyboard "Shift+F10, Menu button"; Touch "Long press on item"; "you should make all commands for an item available in the item's context menu"); Microsoft Learn, "Windows 7 Menus": https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus ("Context menus don't show shortcut keys.").
  - _Extension:_ VS Code, source at tag 1.108.0, `src/vs/base/browser/ui/contextview/contextview.ts` (a menu that does not fit after its anchor is laid "before the anchor") and `src/vs/base/browser/ui/list/listWidget.ts` (the keys that open an item's menu, "ContextMenu key" and "Shift F10", anchor it to the focused item): https://raw.githubusercontent.com/microsoft/vscode/1.108.0/src/vs/base/browser/ui/contextview/contextview.ts
  - _Extension:_ Chromium, `event_handler.cc`, `ShowNonLocatedContextMenu`: https://raw.githubusercontent.com/chromium/chromium/main/third_party/blink/renderer/core/input/event_handler.cc, and Firefox, `PresShell.cpp`, `AdjustContextMenuKeyEvent`: https://raw.githubusercontent.com/mozilla-firefox/firefox/main/layout/base/PresShell.cpp. A menu opened from the keyboard on a focused element reports a point on that element: its visible centre (Chromium), its left edge below its first line (Firefox); neither reports 0,0. Safari was not checked.
  - _Extension:_ the writer's own project card, the owner's ruling of 2026-08-27 in ADR 0138 §3 ("Rows, in Material 3's card-overflow order with the house destructive-last fence: **Rename… · Download a copy (.ktb)… · ⎯ · Delete…**"), and its §2, where a press anywhere on the card opens the project.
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
| 13 | separator | — | _Extension:_ Figma's menu stands in five groups (Sources). Of the rows this record keeps, that is three: row 6 ⁄ rows 7 to 9 ⁄ rows 10 and 11 (or 12). |
| 14 | menu item | Download | _Extension:_ saves a copy of the item to the computer (Drive: "Right-click [and then] click Download."; in Drive's "More actions" and on its toolbar). Figma's menu has no such row. |
| 15 | other control | More actions | _Extension:_ a button that opens the item's actions without a right-click (Drive: "Under the Search bar, click More actions"; its toolbar's "Find additional menu actions"). |
| 16 | other control | — | _Extension:_ the right-click on the item (Drive, Figma), a long press (Microsoft), or from the keyboard Shift+F10 or the Menu key on the focused item (Microsoft; VS Code). |

## Steps

1. Someone shares an item with the person. It shows at the top of their Shared with me (row 1), with rows 2 to 5 (Drive). In Figma it shows in Recents; in Notion under Shared in the sidebar.
2. The owner's own item stays in the owner's own list, since Shared with me holds only what others shared (Drive); Notion lists the pages the person shared under Shared as well.
3. The person right-clicks the item. The owner's menu holds rows 6 to 11. Someone who is not the owner sees row 12 in place of row 11 (Drive); in Figma they leave from the Share dialog (`leaving-a-shared-item.md`), since Figma's Shared files tab has no way to remove a file.
4. Someone who is not the owner presses Remove. The item leaves their list; they and everyone else keep their access, and opening its link, then File, then Add to My Drive, brings it back (Drive).

Figma's file menu also holds "Open in new tab", "Create new branch", "Add to your favorites", "Pin to project" and "Move file...", and Drive's Shared with me offers Organize, then Add shortcut, to file a shared item in the person's own folders; no other source has them.

_Extension, 2026-09-25:_

5. The person right-clicks an item, or presses row 15's button, or focuses the item and presses Shift+F10 or the Menu key (row 16). Every item in the list opens its menu the same ways (Apple: "Support context menus consistently").
6. On a right-click the item shows selected and the menu opens at the pointer (Figma's screenshot), above or below it as the room allows (Apple), laid before the pointer when it does not fit after it (VS Code). From row 15 it drops from the button. From the keyboard it opens at the focused item.
7. The menu holds rows 6 to 11 (or 12) in row 13's three groups, the same on every route. No title and no shortcuts (Apple; Microsoft; none on Figma's screenshot).
8. It closes on a choice, on Escape, which gives the focus back to where the menu was opened from, and on a click outside it (the research corpus, `research/keyboard-and-popover-contracts.md`: the APG Menu pattern, Material 3, Apple's transient popover).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 to 5, in the whole list | [type] · [owner's name] · [documents] · [last worked on] | A project on the account carries the facts a project in the browser carries, in their order, the owner added when it is someone else's; "Shared with me" keeps the date shared as its time, the order it lists in (Drive) | ADR 0248 point 3, one kind of project (ACCT-3) |
| 6 to 12 | More actions | The menu also opens from the card's ⋯ button, the library's one card menu, whose name shows on hover; a right click opens it too, as the record says | ADR 0136 |
| 6 to 12 | More actions for [file name] | The ⋯ button's name for a screen reader, told apart from the next card's by the project's name | ADR 0136 |
| 10 | You can view this project but not change it. | Rename stays in a viewer's menu, greyed, with the reason on hover, where the sources leave it out | ADR 0236 §2a |
| 10 | You can comment on this project but not change it. | The same, for a commenter | ADR 0236 §2a |
| 12 | Leave, confirmed by "Remove my access" | The studio's act for someone who is not the owner ends their access, Figma's Leave (`leaving-a-shared-item.md`). Drive's Remove, which takes the item out of the list and keeps the access, has no act in the studio | ADR 0236, S-8 and S-12 ("Leave for anyone else") |
| 6 to 12, for the writer's own card (a project not shared) | Rename… · Download a copy (.ktb)… ⁄ Delete… | The owner's rows for the writer's own card. Open is a press anywhere on the card (ADR 0138 §2); Download a copy is row 14 in the studio's words for its project file; Delete… asks first, hence the ellipsis; Rename… opens the name field first. The shared card beside it carries rows 6 to 11 instead, so one grid holds two menus | ADR 0138 §2 and §3 (the owner's cards ruling, 2026-08-27); ADR 0134 (the Download words); **open point 10**: whether the two cards in one grid share one menu |
| 16, for the writer's own card | the ⋯ button only; no right-click | The shared card opens its menu on a right-click (S-12), the writer's own card beside it does not, which is the case Apple warns against ("people won't know where they can use the feature") | none yet; **open point 10** |
| Step 7 (shortcuts), for the writer's own card | Rename… prints F2 | The card's code prints the key because "a shortcut nobody can see is a shortcut nobody uses", citing VS Code's Explorer, which prints it; Apple and Microsoft print none, and the shared card prints none | none yet; **open point 11** |

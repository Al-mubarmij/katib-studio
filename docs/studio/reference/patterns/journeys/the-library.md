# The library: coming back, and keeping projects in order

_A journey record (ADR 0237), written from the precedents' own pages. J2 and J22 of the own-project pass (`../own-journeys-2026-09-25.md`). Provenance: Fable 5.1 · subagent · 2026-09-25._

- **Journey:** a writer opens the studio, opens a project of their own, and keeps the library in order — rename, duplicate, move to trash, restore, delete forever.
- **Who walks it:** every writer, every session; the ordering acts a few times a month.
- **Primary product:** Figma's file browser for the item's menu and its Trash (the C-4 record `a-shared-item-in-the-file-list.md` already copies it for the shared card); DaVinci Resolve's Project Manager for opening (the library's own named precedent, `LibraryPage.tsx`).
- **Cross-checks:** Notion (delete, Trash), Google Drive (Trash, delete forever), Descript's Drive (rename, duplicate), the Finder and VS Code (rename by a menu and by F2).
- **Sources:** CalArts, "DaVinci Resolve Project Manager", https://2pop.calarts.edu/technicalsupport/davinci-project-manager/ · Figma Help, "Delete and restore files", https://help.figma.com/hc/en-us/articles/360047512294-Delete-and-restore-files · Notion Help, "Delete & restore content in Notion", https://www.notion.com/help/duplicate-delete-and-restore-content · Google Drive Help, "Delete and restore files", https://support.google.com/drive/answer/2375102 · Descript Help, "Drive view", https://help.descript.com/hc/en-us/articles/10163815138061-Drive-view; "Duplicate a project…", https://help.descript.com/hc/en-us/articles/10612359826061 · Apple, "Rename files, folders, and disks on Mac", https://support.apple.com/guide/mac-help/rename-files-folders-and-disks-on-mac-mchlp1144/mac.
- **Date:** 2026-09-25.

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | browser | opens app.katibstudio.com | the library: text-only cards, a fixed corner control for new, one Trash card | — (`the-library-page.md`, proposed; the corpus G10 verdict holds its evidence) | "The Project Manager opens automatically each time you launch DaVinci Resolve." |
| 2 | app | presses a card | the editor, on that project's document | — (`the-library-page.md`) | "Double-click a project thumbnail to open it, or select a project and press Open." |
| 3 | app | right-clicks a card, or presses its ⋯ | the item's menu: Open ⁄ Duplicate, Download a copy (.ktb)… ⁄ Rename…, Move to trash | — (`an-item-in-the-file-list.md`, proposed: the own-card half of `a-shared-item-in-the-file-list.md`) | Figma: "Open, Open in new tab ⁄ … ⁄ Copy link, Share, Duplicate ⁄ Rename, Move file..., Move to trash"; Finder: "Control-click one of them. In the shortcut menu, choose Rename." |
| 4 | app | chooses Rename, types the name, presses Return | the name field on the card | same record | Descript: "Rename: Change the project name." |
| 5 | app | chooses Duplicate; where there is something to choose, names the copy and ticks what comes along, then Duplicate | a second card, the same name with a mark, or the name given | same record; `duplicating-a-project.md` | Descript: "created in your Drive with the same name, followed by" "(Copy)."; Drive: "Click Make a copy" |
| 6 | app | chooses Move to trash | the card leaves; a passing notice with Undo | `notices-that-pass.md` (exists) | Notion: "Once you delete a page, it will end up in Trash."; Figma: "Move to trash" |
| 7 | app | presses the Trash card | the Trash page: rows newest first, when each was moved | — (`the-trash-page.md`, proposed) | Figma: "You can access the Trash from the sidebar of the file browser." |
| 8 | app | presses Restore on a row | the card is back in the library | same record | Figma: "Right-click on the file and select Restore." |
| 9 | app | presses Delete forever, then confirms | the row is gone | same record | Figma: "Right-click on the file and select Permanently delete. Click Permanently delete file to confirm the action."; Drive: "Delete forever" |

**Counts:** open 2 · rename 4 (F2: 3) · duplicate 2 · move to trash 2 · restore 2 · delete forever 3 · 0 emails · 1 typed field (the name).

## Variants

- **A project with no documents** (its last one deleted): opens like any other, onto the editor with the type's landing document made at open — the ruling the main session must make (G2). Today it refuses with a sentence that names an act with no route.
- **The default project** (writing with no project of its own): Move to trash greyed with its reason (`LibraryPage.tsx:425`); same as the path otherwise.
- **A shared project:** `a-shared-item-in-the-file-list.md`; its Trash rows state 30 days.
- **From the keyboard:** F2 renames the focused card (VS Code), Return opens it; same counts less one.
- **On a phone:** the wall (ADR 0150); no path.
- **Retention:** none stated for a writer's own (Figma states none either; Notion and Drive purge at 30 days) — same as today.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | a project with no documents refuses to open (`StudioProvider.tsx:3679`) | the notice's act has no route (G2) | open it; the main session rules how |
| 3 | the menu opens from ⋯ only (`ProjectRow.tsx:87`) | Figma, Descript, Notion, VS Code and the studio's own shared card answer a right-click (G6) | copy the shared card's opening |
| 5 | no Duplicate on an own card | the shared card has one; four of five precedents have one (G5) | add the row |
| 6 | "Delete…" then a corner confirm "Delete “[title]”? [Delete] [Cancel]" (`ProjectRow.tsx:235, :285-288`) | the act is reversible and already carries Undo (ADR 0141); Notion and Drive do not confirm; the studio's own document delete does not (I3, D2) | "Move to trash", no confirm, the Undo notice |
| 9 | keeps its confirm (`TrashCard.tsx:66, :112`) | Figma and Drive confirm the permanent act | same as the precedent |

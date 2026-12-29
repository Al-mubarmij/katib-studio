# Folders in the project tree

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the folders a long project's pages stand in (ADR 0259 point 12), in the tree, in the Notebook's list and on a phone, and for the field that filters the tree. Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** the writer makes a folder, names it, puts pages in it by dragging or from their menu, and finds a page by typing part of its name.
- **Sources:** each read on its own page on 2026-12-29. Google Drive is followed for the words, since it gives them for a computer and for a phone.
  - Google Drive Help, Organize your files in Google Drive, https://support.google.com/drive/answer/2375091: New, Folder, a name, Create; Organize, Move, "Select or create a folder", Move; or the item dragged over the folder and released. On an iPhone: Add, Folder, a name, Create; More, Move.
  - Apple, Notes User Guide for Mac, Add and remove folders, https://support.apple.com/guide/notes/add-and-remove-folders-apd558a85438/mac: File, New Folder, a name; a note dragged onto the folder; Control-click for Rename Folder and Delete Folder.
  - Visual Studio Code, User interface, https://code.visualstudio.com/docs/getstarted/userinterface: the Explorer is filtered by typing part of a file's or a folder's name, and Down goes to the first that matches.
  - Literature & Latte, See more of your project, https://www.literatureandlatte.com/blog/see-more-of-your-project-splitting-the-scrivener-editor, and the Scrivener manual, read for `a-document-in-the-project-tree.md`: the binder's pages stand in folders in the writer's own order, and are moved by dragging.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Folder | Under New: asks for the new folder's name. |
| 2 | field | [a name for the folder] | Has a name in it, chosen, so that typing replaces it. |
| 3 | button | Create | Makes the folder. |
| 4 | other control | [the folder's name and how many it holds] | A press opens or closes it; on a phone it shows its own list. |
| 5 | menu item | Move | Asks which folder: one of a list, or a new one. |
| 6 | button | Move | Puts it there. |
| 7 | other control | — | A page dragged onto the folder goes in; onto the list, comes out. |
| 8 | menu item | Rename Folder | Asks for its name. |
| 9 | menu item | Delete Folder | Takes the folder away. |
| 10 | field | [part of a name] | Keeps the rows whose name has it, and the folders they stand in. |
| 11 | button | Cancel | Closes the window; nothing is made or moved. |

## Steps

1. The writer right-clicks a page and presses Move to a folder…, then New folder…, and types its name. The page stands in it.
2. She drags others onto it, or onto a page in it, and one goes to that place. A finger holds a row for its menu.
3. She closes the folder. It stays closed, with its number.
4. She takes the folder away. Its pages stand in the list again, and Undo puts it back with them in it.
5. With forty-five pages she types part of a name. The rows that have it are left, each under its folder, which is shown open. Escape clears the field.

## Sizes, states and gestures

- The folders stand over the pages that are in none, as Drive, Notes and Code have them, so a new one is seen where it is made. They and the pages keep the writer's own order.
- A folder holds pages and no folders. One level is what forty-five pages need; Scrivener's and Drive's go deeper.
- With nothing in it a folder says so in its row's place. With no folder there is no row for them.
- A field stands over the tree from 20 pages on. An Arabic name is found with or without its marks and hamzas.
- From the keyboard: the arrows open and close a folder, and its menu opens with the tree's own keys.
- On a phone a folder is a row that shows its own list, with the Back the lists there have. It has a folder's mark before its name there and in the Notebook, where the row has no chevron to tell it from a page, as Drive and Notes have it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | New folder… | The File menu's own words for what is made, and a name to begin from, as Drive has it. | ADR 0259 point 12 |
| 1 | New folder | The File menu's own words for what is made, and a name to begin from, as Drive has it. | ADR 0259 point 12 |
| 1 | Untitled folder | The File menu's own words for what is made, and a name to begin from, as Drive has it. | ADR 0259 point 12 |
| 2 | Name | The field's name, for a screen reader. | ADR 0259 point 12 |
| 4 | Folders | The group's name in the Notebook and in the window that moves; the menu's name; an empty folder. | ADR 0259 point 12 |
| 4 | Folder | The group's name in the Notebook and in the window that moves; the menu's name; an empty folder. | ADR 0259 point 12 |
| 4 | No documents yet | The group's name in the Notebook and in the window that moves; the menu's name; an empty folder. | ADR 0259 point 12 |
| 5 | Move to a folder… | A page also moves to a project from the Notebook, so the row says which. No folder is out of all of them. | ADR 0259 point 12 |
| 5 | Move to a folder | A page also moves to a project from the Notebook, so the row says which. No folder is out of all of them. | ADR 0259 point 12 |
| 5 | No folder | A page also moves to a project from the Notebook, so the row says which. No folder is out of all of them. | ADR 0259 point 12 |
| 8 | Rename… | One word for a page and a folder. | ADR 0225 |
| 8 | Rename | One word for a page and a folder. | ADR 0225 |
| 9 | Remove folder | Nothing in it is deleted, so it does not say Delete. | ADR 0259 point 12 |
| 9 | Removed the folder “[the folder's name]” | The notice, with Undo. | ADR 0259 point 12 |
| 10 | Filter documents | What it does; Find in project looks in the words. | ADR 0259 point 12 |
| 10 | Filter documents… | What it does; Find in project looks in the words. | ADR 0259 point 12 |
| 10 | Clear search | The studio's own for every search field. | ADR 0262 |
| 10 | No matches for [what is typed] | The studio's own for every search field. | ADR 0262 |
| 1 | Add document | What a folder's own menu starts in it, in the File menu's words. | ADR 0135 |
| 1 | Add document… | What a folder's own menu starts in it, in the File menu's words. | ADR 0135 |
| 1 | Add [the kind] | What a folder's own menu starts in it, in the File menu's words. | ADR 0135 |
| 1 | This project already has its [the kind]. | What a folder's own menu starts in it, in the File menu's words. | ADR 0135 |
| 8 | Document | A closed page's own menu (`a-document-in-the-project-tree.md`). | ADR 0259 point 12 |
| 8 | Open | A closed page's own menu (`a-document-in-the-project-tree.md`). | ADR 0259 point 12 |
| 8 | Move to trash | A closed page's own menu (`a-document-in-the-project-tree.md`). | ADR 0259 point 12 |
| 8 | Arabic | The two pages of one row (`a-page-in-the-other-language.md`). | ADR 0259 point 12 |
| 8 | English | The two pages of one row (`a-page-in-the-other-language.md`). | ADR 0259 point 12 |
| 4 | Back to the notes | The Notebook's own way back from a list. | ADR 0262 |

# A document menu in the title

_A pattern record (ADR 0237), for a surface the phone's path needs and no record held. Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25._

- **Pattern:** on a project's screen, the project's name in the top bar is also a button. Tapping it opens the commands that act on the project as a whole: rename, duplicate, share, download a copy, hand off, move to trash. It is the phone's form of the desktop's File menu for one project.
- **Sources:**
  - Apple HIG, Toolbars, https://developer.apple.com/design/human-interface-guidelines/toolbars: the leading edge can hold "a document menu that contains standard and app-specific commands that affect the document as a whole, such as Duplicate, Rename, Move, and Export"; "keep the title under 15 characters".
  - Apple HIG, The menu bar, https://developer.apple.com/design/human-interface-guidelines/the-menu-bar (iPadOS): the File menu's order, "New Item, Open, Open Recent, Close, Save, Duplicate, Rename…, Move To…, Export As…, Revert To, Print…".
  - Pages for iPhone, "Save and name a document", https://support.apple.com/guide/pages-iphone/save-and-name-a-document-tan95caaa4ff/15.3/ios/1.0: "Tap [the More button] in the toolbar, tap Document Options, then tap Rename."; "Move a document", https://support.apple.com/guide/pages-iphone/move-a-document-tandb9f7c3b0/15.3/ios/1.0: More ▸ Document Options ▸ Move.
  - Notion Help, https://www.notion.com/help/workspaces-on-mobile: the page's ••• menu holds "Page history", "Export", "Move to".
  - For the desk's bar (2026-09-26, Opus 5.5): Figma Learn, "Rename files and folders", https://help.figma.com/hc/en-us/articles/360038511473-Rename-files-and-folders: "Figma displays the file's location and name at the top of the left sidebar. Click on the existing file name to edit the name. Click outside of the field or press Enter to apply your changes." (search summary; the page was not fetched). Figma Learn, "Explore the navigation bar and left sidebar", https://help.figma.com/hc/en-us/articles/360039831974 (fetched): "To access the Edit file menu, click next to the file name", a menu for "renaming the file"; it names no separator. Notion Help, search summary of "Create a subpage" and "Intro to workspaces": "At the top of your page, you'll see breadcrumbs that show you what page you're in, and where that page lives"; a click on a breadcrumb goes to that page, and Rename is in the sidebar's ••• menu. "Navigate with the sidebar", https://www.notion.com/help/navigate-with-the-sidebar (fetched), says nothing of the breadcrumb. No page reached states the separator's glyph.
  - Where they differ: the HIG puts the document menu on the title (iOS 18 and later); Pages, written for 15.3, puts it under More ▸ Document Options. This record follows the HIG for the project, because the project's screen is a list whose More already holds the list's own commands (the next document, the view), and a project's name is the thing the menu acts on.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | [the project's name, with a small chevron after it] | opens the menu |
| 2 | menu item | "Rename…" | turns the title into a field holding the name, the keyboard up; Done or Return keeps it |
| 3 | menu item | "Duplicate" | adds a copy to the library |
| 4 | menu item | "Share…" | opens the share window as a sheet (shown only when accounts are shown) |
| 5 | menu item | "Download a copy (.ktb)…" | makes the project file and offers it through the share sheet (`the-share-sheet.md`) |
| 6 | menu item | "Hand off…" | opens the hand-off view |
| 7 | menu item | "Show deleted documents" | opens the documents deleted from inside the project, each with Restore (`commands.ts:1170-1181`) |
| 8 | menu item | "Move to trash" | last, in red; the project leaves and a passing notice offers Undo |

## Steps

1. The person taps the project's name (1). The menu opens under it.
2. The person taps "Rename…" (2). The name becomes a field with the text selected and the keyboard up.
3. The person types and taps Done. The new name shows in the title, on the library's card and on the desk.

## Sizes, states and gestures

- The title button: 44 pt tall at least; a name longer than the bar truncates at its end, with the full name in the menu's head.
- Rows as in `the-overflow-menu.md`.
- No double-tap: a double-tap on the name does nothing on a touch screen (the desk keeps its double-click, `ProjectBar.tsx:221`).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2-8 | the words are the desktop's File-menu words (`commands.ts:857`, `:887`, `:1014`, `:1043`, `:1175`, `:1223`) and the library card's menu words (`ProjectRow.tsx:215-235`) | one word, one thing | ADR 0039 |
| 3, 8 | "Duplicate" and "Move to trash" follow the desktop library journey's proposed rows, not the built card's "Delete…" | the desktop journey found both (`reference/patterns/journeys/the-library.md`, Differences rows 5 and 6) | as that record rules |
| 1 | today the project's name renames only by double-click (`ProjectBar.tsx:221`), which a touch screen does not give | no touch path to rename the project from inside it | this record |
| 2 | the document's screen: its More's "Rename…" turns the top bar's title into the field, as row 2 does for the project | the page shows no line for the document's name, so the title that shows it is where it is renamed, as Docs, Word and Pages rename a document in the bar that names it | the owner's ruling, 2026-09-26 |
| 2 | Document name | the field's accessible name, in the form the project's own field has ("Project name", `ProjectBar.tsx`, `PhoneProjectRow.tsx`) | ADR 0039 |
| 2 | a tablet's top bar: its More's "Rename…" turns the title into the field, as on a phone | the tablet's top bar shows the document's name as its title too | the owner's ruling, 2026-09-26 |
| — | the desk's bar: the project's name, "/", the open document's name, while the writing fills the middle; a click on the name, File ▸ Rename… and the palette turn it into the field; Enter or a click away keeps it, Escape keeps the old name; the Navigator row's own "Rename…" renames in the row | the page shows no line for the name, so with the Navigator hidden it showed nowhere; Figma renames a file by a click on its name, and Notion's breadcrumb shows where a page lives (Sources, the desk's bar). Escape is the studio's one rename behaviour (`useInlineRename`); Figma's page says nothing of it | the owner's ruling, 2026-09-26 |
| — | "/" between the two names | the glyph Figma's older toolbar and Notion's breadcrumb draw; no page reached states it | this record |

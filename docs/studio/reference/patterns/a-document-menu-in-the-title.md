# A document menu in the title

_A pattern record (ADR 0237), for a surface the phone's path needs and no record held. Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25._

- **Pattern:** on a project's screen, the project's name in the top bar is also a button. Tapping it opens the commands that act on the project as a whole: rename, duplicate, share, download a copy, hand off, move to trash. It is the phone's form of the desktop's File menu for one project.
- **Sources:**
  - Apple HIG, Toolbars, https://developer.apple.com/design/human-interface-guidelines/toolbars: the leading edge can hold "a document menu that contains standard and app-specific commands that affect the document as a whole, such as Duplicate, Rename, Move, and Export"; "keep the title under 15 characters".
  - Apple HIG, The menu bar, https://developer.apple.com/design/human-interface-guidelines/the-menu-bar (iPadOS): the File menu's order, "New Item, Open, Open Recent, Close, Save, Duplicate, Rename…, Move To…, Export As…, Revert To, Print…".
  - Pages for iPhone, "Save and name a document", https://support.apple.com/guide/pages-iphone/save-and-name-a-document-tan95caaa4ff/15.3/ios/1.0: "Tap [the More button] in the toolbar, tap Document Options, then tap Rename."; "Move a document", https://support.apple.com/guide/pages-iphone/move-a-document-tandb9f7c3b0/15.3/ios/1.0: More ▸ Document Options ▸ Move.
  - Notion Help, https://www.notion.com/help/workspaces-on-mobile: the page's ••• menu holds "Page history", "Export", "Move to".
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

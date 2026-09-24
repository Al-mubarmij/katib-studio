# The Edit menu

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the gap the surface audit names (`reference/research-2026-09-25-surface-audit.md`, row 3: "No Cut, Copy, Paste or Select all")._

- **Pattern:** The Edit menu of a document app's menu bar: undoing and redoing changes, moving content to and from the clipboard, selecting everything, and finding text.
- **Sources:** eight, all read on 2026-09-25. Only Apple's HIG states an explicit order for the Edit menu ("the following top-level menu items, listed in the following order"); Microsoft's own Edit-menu example (Undo, Cut, Copy, Paste) agrees with it as far as it goes, so the record follows Apple's order and folds Microsoft's, Google Docs' and Word's items into it by what each documents. Redo's shortcut splits by platform, not by product: Ctrl+Y on Windows (Microsoft's own guidance, Word) against Ctrl+Shift+Z (Google Docs); Shift-Command-Z on Mac (Apple, Google Docs) against Command-Y (Word). The record takes each platform's own standard — Ctrl+Y on Windows, Shift-Command-Z on Mac — since Word is the one source that departs from its own platform on both, while the rest agree with it. For matching-style pasting, Apple calls it "Paste and Match Style," Word "Paste Special" (a dialog of paste options), and Google Docs "Paste without formatting"; the record takes Google Docs' name and its Ctrl+Shift+V / Command-Shift-V pair, the plainest wording and the one closest to a browser document app. For the next match, Apple's Edit menu names "Find Next"; Google Docs' shortcuts page calls the same action "Find again"; the record keeps Apple's "Find Next" as the term the menu itself uses, and notes Google's alternative here. Google Docs writes "Select all" in sentence case; Apple's menu-item table writes "Select All"; the record follows Apple's capitals, since its table is the one source documenting actual menu-item text rather than a shortcuts list. Spelling and Grammar, Substitutions, Transformations, Speech, Start Dictation and Emoji & Symbols come from Apple alone — macOS system features with no Windows, Google Docs or Word equivalent in these sources.
  - Apple, Human Interface Guidelines, "The menu bar": https://developer.apple.com/design/human-interface-guidelines/the-menu-bar (the Edit menu's table of item, action and guidance, "the following top-level menu items, listed in the following order"; the menu-bar-wide rule "Always show the same set of menu items... If a menu bar item isn't actionable, disable the action instead of hiding it from the menu")
  - Apple Support, "Mac keyboard shortcuts": https://support.apple.com/en-us/102650 (the Mac key combinations the HIG page itself doesn't list: Command-X, Command-C, Command-V, Option-Shift-Command-V, Command-Z, Shift-Command-Z, Command-A, Command-F, Command-G, Shift-Command-G)
  - Microsoft Learn, "Menu flyout and menu bar - Windows apps": https://learn.microsoft.com/en-us/windows/apps/design/controls/menus (its own Edit menu example: Undo, Cut, Copy, Paste, in that order)
  - Microsoft Learn, "Keyboard accelerators - Windows apps": https://learn.microsoft.com/en-us/windows/apps/design/input/keyboard-accelerators (the "Common Keyboard Accelerators" table: Ctrl+A, Ctrl+H, Ctrl+Z, Ctrl+Y, Ctrl+X, Ctrl+C or Ctrl+Insert, Ctrl+V or Shift+Insert, Ctrl+Alt+V, Ctrl+F, F3)
  - Google Docs Editors Help, "Keyboard shortcuts for Google Docs": https://support.google.com/docs/answer/179738 (its Windows/Chrome OS and Mac tables: Copy, Cut, Paste, Paste without formatting, Undo, Redo, Select all, Find, Find and replace, Find again, Find previous)
  - Google Docs Editors Help, "Copy and paste text and images": https://support.google.com/docs/answer/161768 ("for security reasons, most browsers don't allow web apps (like Docs, Sheets, and Slides) to use your computer's clipboard through menus")
  - Microsoft Support, "Keyboard shortcuts in Word": https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2 (its Windows and Mac tables: Ctrl+X/C/V, Ctrl+Shift+V, Ctrl+Z, Ctrl+Y, Ctrl+A, Ctrl+F, and the Mac function-key alternates F1-F4)
  - Microsoft Support, "Copy and paste in Office for the web": https://support.microsoft.com/en-us/word/copy-and-paste-in-office-for-the-web ("If you're using Firefox and you want to use the Copy, Cut, and Paste commands on the Word for the web ribbon, you need to allow JavaScript to use the clipboard"; the Chrome workaround, "install the Office - Enable Copy and Paste Extension, which will allow you to cut, copy, and paste with your mouse")
- **Date:** 2026-09-25

## Elements

_Rows 1-2 are undo and redo; rows 3-8 are the clipboard and selection; rows 9-14 are Find's own submenu; rows 15-20 are macOS-only system items, each single-sourced from Apple, with no Windows, Google Docs or Word equivalent in these sources. Apple's own text draws no divider line for this menu the way it does for the App menu's About item, so the groups above follow how Apple's prose describes each item's role, not a stated separator position._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Undo | Reverses the previous action; the title may name what it undid, such as "Undo Typing" (Apple). Keyboard: Windows Ctrl+Z; Mac Command-Z (Apple, Microsoft, Google Docs, Word all agree). |
| 2 | menu item | Redo | Reverses the previous Undo; the title may likewise name it, such as "Redo Typing" (Apple). Keyboard: Windows Ctrl+Y (Microsoft, Word); Mac Shift-Command-Z (Apple, Google Docs) — see Sources for the platform split. |
| 3 | menu item | Cut | Removes the selection and stores it on the clipboard, replacing what was there (Apple). Keyboard: Windows Ctrl+X; Mac Command-X (all four sources; Word also offers F2). |
| 4 | menu item | Copy | Copies the selection onto the clipboard (Apple). Keyboard: Windows Ctrl+C; Mac Command-C (all four; Word also F3). |
| 5 | menu item | Paste | Inserts the clipboard's contents at the insertion point; the clipboard itself is unchanged, so Paste can be chosen again (Apple). Keyboard: Windows Ctrl+V; Mac Command-V (all four; Word also F4). |
| 6 | menu item | Paste without formatting | Inserts the clipboard's contents matching the surrounding text's style (Apple: "Paste and Match Style"; Word: "Paste Special," a dialog of paste options). Keyboard: Windows Ctrl+Shift+V; Mac Command-Shift-V (Google Docs); Apple's own shortcut for the same action is Option-Shift-Command-V, and Word's Mac "Paste Special" is Command-Control-V. |
| 7 | menu item | Delete | Removes the selection without placing it on the clipboard, the same as pressing the Delete key (Apple: "Choosing Delete is the equivalent of pressing the Delete key"). No product-specific shortcut beyond the Delete key itself. |
| 8 | menu item | Select All | Highlights everything selectable in the document (Apple). Keyboard: Windows Ctrl+A; Mac Command-A (all four). |
| 9 | menu item | Find | Opens a submenu of search commands over the current document (Apple); in Word and Google Docs, whose help pages don't describe a submenu, the same shortcut opens a find bar. Keyboard: Windows Ctrl+F; Mac Command-F (all four). |
| 10 | menu item | Find and Replace | Searches and replaces text in the document (Apple's submenu; Google Docs gives it its own shortcut). Keyboard: Windows Ctrl+H (Microsoft, Google Docs); Mac Command-Shift-H (Google Docs). |
| 11 | menu item | Find Next | Moves to the next match (Apple; Google Docs calls the same action "Find again"). Keyboard: Windows Ctrl+G; Mac Command-G (Google Docs, Apple's own Mac shortcuts page). |
| 12 | menu item | Find Previous | Moves to the previous match (Apple; Google Docs "Find previous"). Keyboard: Windows Ctrl+Shift+G; Mac Shift-Command-G (Google Docs, Apple's Mac shortcuts page). |
| 13 | menu item | Use Selection for Find | Loads the current selection as the next thing to find (Apple only). |
| 14 | menu item | Jump to Selection | Scrolls the document to show the current selection (Apple only). |
| 15 | menu item | Spelling and Grammar | Opens a submenu of spelling- and grammar-checking commands (Apple only). |
| 16 | menu item | Substitutions | Opens a submenu that toggles automatic substitutions while typing, such as Smart Quotes and Smart Dashes (Apple only). |
| 17 | menu item | Transformations | Opens a submenu that changes the case of the selected text (Apple only). |
| 18 | menu item | Speech | Opens a submenu with Start Speaking and Stop Speaking, which read the selected text aloud (Apple only). |
| 19 | menu item | Start Dictation | Opens dictation and inserts the spoken words at the insertion point; the system adds this item at the bottom of the Edit menu automatically (Apple only). |
| 20 | menu item | Emoji & Symbols | Opens the Character Viewer to insert an emoji, symbol or other character at the insertion point; the system adds this item at the bottom of the Edit menu automatically (Apple only). |

## Steps

1. The person opens Edit from the menu bar. Every item in rows 1-20 always shows; one that doesn't apply to the current selection is disabled, not removed (Apple: "Always show the same set of menu items... If a menu bar item isn't actionable, disable the action instead of hiding it from the menu").
2. The person chooses an item. Undo and Redo act on the last change; Cut, Copy, Paste, Paste without formatting and Delete act on the clipboard and the current selection; Select All highlights the whole document; Find and its submenu search the document; the macOS-only rows open their own submenu or system feature.
3. In a browser, the same Cut, Copy and Paste commands need the browser's own permission to reach the system clipboard. Google Docs' own help says so directly: "for security reasons, most browsers don't allow web apps (like Docs, Sheets, and Slides) to use your computer's clipboard through menus" — its fix is the keyboard shortcut instead. Word for the web tells Firefox users to "allow JavaScript to use the clipboard," and Chrome users to install an extension that "will allow you to cut, copy, and paste with your mouse"; without either, it tells them to use the Ctrl/Command+C, +X and +V keys, which the browser always allows because the person, not the page, triggers them.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|

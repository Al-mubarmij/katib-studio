# The overflow menu: the More button of a screen

_A pattern record (ADR 0237). Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25._

- **Pattern:** each screen has one More button (•••, or ⋮ on Android) at the trailing end of its top bar. It opens a menu of that screen's less frequent commands, and only that screen's. The library's More holds the library's commands; a document's More holds the document's. On a phone this is where the desktop menu bar's commands go, split by the screen they act on.
- **Sources:**
  - Apple HIG, Toolbars, https://developer.apple.com/design/human-interface-guidelines/toolbars: "Add a More menu to contain additional actions"; the trailing edge holds "buttons that open nearby inspectors… the More menu"; iOS: "Create a More menu to include additional items"; "aim for a maximum of three" groups of items in a toolbar.
  - Apple HIG, Pull-down buttons, https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons: "Avoid putting all of a view's actions in one pull-down button."; "listing a minimum of three items"; "Consider using a More pull-down button… the ellipsis icon doesn't necessarily help them predict its contents."
  - Apple HIG, Menus, https://developer.apple.com/design/human-interface-guidelines/menus: "Prefer using a submenu to indenting menu items."; submenus: "restrict them to a single level"; "Show people when a menu item is unavailable. An unavailable menu item often appears dimmed"; "Prefer listing important or frequently used menu items first."; separators between groups; iOS small, medium and large layouts ("Notes uses the medium layout… Scan, Lock, and Pin").
  - Apple HIG, Context menus, https://developer.apple.com/design/human-interface-guidelines/context-menus: "Show keyboard shortcuts in your app's main menus, not in context menus."
  - Apple HIG, Layout, https://developer.apple.com/design/human-interface-guidelines/layout: "Don't change your app's functionality based on the space it occupies. However, you can change the amount of functionality that's visible onscreen… expose functionality that might otherwise be grouped into an overflow menu."
  - Material 3, App bars, https://m3.material.io/components/app-bars/guidelines: "App bars should only have one action, two if necessary."; "If the product has many actions, place those in a toolbar. Avoid placing an overflow menu in the app bar when possible."
  - Material 3, Toolbars, https://m3.material.io/components/toolbars/guidelines: an overflow menu in the toolbar's trailing slot.
  - Google Drive for Android, "Share files from Google Drive", https://support.google.com/drive/answer/2494822?hl=en&co=GENIE.Platform%3DAndroid: "On the right, tap More options."; "Organize files", https://support.google.com/drive/answer/2375091?hl=en&co=GENIE.Platform%3DAndroid: "Next to the file's name, tap More". What Google Docs for Android holds in its own More menu was not found in the pages read.
  - Pages for iPhone, "Save and name a document", https://support.apple.com/guide/pages-iphone/save-and-name-a-document-tan95caaa4ff/15.3/ios/1.0: "Tap [the More button] in the toolbar, tap Document Options, then tap Rename."; "Show word count", https://support.apple.com/guide/pages-iphone/show-word-count-and-other-statistics-tand47165437/15.3/ios/1.0: More ▸ View Options ▸ Show Word Count; "Export", https://support.apple.com/guide/pages-iphone/export-to-word-pdf-or-another-file-format-tance1161f26/15.3/ios/1.0: "Tap [the More button] in the toolbar, tap Export".
  - Notion Help, https://www.notion.com/help/workspaces-on-mobile: "The ••• menu contains additional options": typography, Customize page, Lock page, Page history, Export, Move to.
  - Apple Notes for iPhone, "Search notes", https://support.apple.com/guide/iphone/search-notes-iphb8628c6b8/27/ios/27: "Tap [the Note Actions button], then tap Find in Note."
  - Where they differ: Material's app-bar page prefers a bottom toolbar to an overflow in the top bar; Google's own Drive, Apple's HIG, Pages, Notes and Notion all put a More menu at the top of the screen. This record follows the products and Material's own toolbar page, which keeps an overflow slot too.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | — (•••; accessible name "More") | opens the screen's menu |
| 2 | menu item | [the screen's commands, most used first, in groups split by separators] | runs the command |
| 3 | menu item | [a group name with a trailing chevron: Pages "Document Options", "View Options"] | opens a submenu in place of the menu, one level deep, with a back row at its head |
| 4 | menu item | [a toggled row with a checkmark: Pages "Show Word Count"] | turns a view option on or off |
| 5 | menu item | [a command that cannot run now, dimmed] | does nothing; the menu stays open |
| 6 | menu item | [a destructive command, last, in red] | runs after its own confirmation where the act cannot be undone |

## Steps

1. The person taps More (1). A menu opens below the button, as tall as its rows, or as a sheet from the bottom when it is long.
2. The person taps a row (2). The command runs and the menu closes; for a group row (3), the menu shows that group's rows with a back row at the top.
3. The person taps outside the menu, or swipes it down when it is a sheet. The menu closes.

## Sizes, states and gestures

- Each row at least 44 pt tall (HIG) or 48dp (M3); the built rows are 44px (`mobileMenu.css:98`).
- No keyboard shortcuts in the rows on a phone; a tablet with a hardware keyboard shows them in the studio's own menu bar, as on the desktop.
- Unavailable rows are dimmed, not hidden (HIG Menus; the studio's greyed-not-hidden rule). A row that can never run on this screen belongs to another screen's menu, not dimmed in this one. The studio's reason for a dimmed row is a hover tooltip on the desk (`MobileMenu.tsx:92`); no source gives a touch form for it. That is an open point, not a ruling.
- Gestures: tap; a long-press on More does nothing.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | the built phone has one "Menu" button for the whole desktop menu bar, in its own 56px bar above the page (`MobileMenu.tsx:147-157`; `mobileMenu.css:12`) | the pattern is one More per screen; one menu for every screen is what put 108 greyed rows in the library (`reference/first-hand-phone-walk-2026-09-25.md`) | a More per screen; the desktop's six menus split by screen, command by command, in `../journeys/every-command-on-a-phone.md` |
| 3 | the built sheet prints each submenu inline as an indented group under a small heading (`MobileMenu.tsx:125-130`) | HIG: "Prefer using a submenu to indenting menu items" | a submenu row that opens in place |
| 2 | the built rows print desktop shortcuts, "Ctrl+S" and 24 more (`MobileMenu.tsx:109-113`) | a phone has no keyboard to press them on; HIG keeps shortcuts in the main menus of a device with a keyboard | no shortcut on a phone; a tablet with a keyboard keeps the desktop menu bar |
| 2 | the rows keep the desktop's words, in sentence case: "Rename…", "Download a copy (.ktb)…" | one word, one thing across desk and phone; Apple asks title case, but the studio's vocabulary is shared by every surface | ADR 0039 |
| 3 | Back to [title] | the back row at the head of a group opened in place; the sources give the row and no words for it, so it takes the words of the stack's Back, which names the screen it returns to (`the-navigation-stack.md`; HIG Toolbars) | ADR 0247 point 2 |
| 3 | [group], [choice in force] | a group whose rows are one choice (File ▸ Language) shows the choice in force trailing its row, as an iOS option row shows its answer, and its name to a screen reader carries it | the phone design's §1.6 and §3.3 (ADR 0247) |
| 4 | the tick trails the row in the accent, and an unticked row of the same menu keeps its room | Apple's menus put the checkmark leading; the phone design follows the option list's rule, a trailing tick where a tap only chooses | the phone design's §3.3 and §3.4 (ADR 0247) |

# A long-press menu on a row

_A pattern record (ADR 0237). Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25._

- **Pattern:** the person touches and holds a row (a project in the library, a document in a project's list). The row lifts, and a menu of that item's commands opens beside it. The same commands sit behind the row's ⋮ button, so the long press is a shortcut, never the only way.
- **Sources:**
  - Apple HIG, Context menus, https://developer.apple.com/design/human-interface-guidelines/context-menus: opened by touch and hold; "Always make context menu items available in the main interface, too."; "Hide unavailable menu items, don't dim them."; "Show keyboard shortcuts in your app's main menus, not in context menus."; destructive items at the end, in red; about three groups; a preview of the item above the menu; "Provide either a context menu or an edit menu for an item, but not both."
  - Apple HIG, Gestures, https://developer.apple.com/design/human-interface-guidelines/gestures: "Touch and hold: Reveal additional controls or functionality".
  - Pages for iPhone, "Delete a document", https://support.apple.com/guide/pages-iphone/delete-a-document-tancfc4d5c02/15.3/ios/1.0: "Touch and hold the document thumbnail, lift your finger, then tap Delete."; duplicate: "Touch and hold the thumbnail… lift your finger, then tap Duplicate."
  - Apple Notes for iPhone, https://support.apple.com/guide/iphone/delete-and-recover-notes-iph904eee369/27/ios/27: "Or touch and hold the note, then tap Delete."
  - Files for iPad, "Files basics", https://support.apple.com/guide/ipad/files-basics-ipad4aaf0d7f/27/ipados/27: "Locate the file or folder, touch and hold it, then tap Copy, Move, Share, or Delete."
  - Material 3, Gestures, https://m3.material.io/foundations/interaction/gestures: "Long pressing a list item selects it"; "A long press and drag allows people to reorder content."
  - Google Drive for Android, https://support.google.com/drive/answer/2375091?hl=en&co=GENIE.Platform%3DAndroid: "Next to the file's name, tap More".
  - Where they differ: on Apple's platforms a long press opens the item's menu; on Android it selects the item, and the menu is the ⋮ button. The studio's library has no multiple selection, so a long press that selects would lead nowhere. This record follows Apple for the long press, and keeps the ⋮ button on every row for both platforms. Chrome on Android itself answers a long press with a menu on a page's links ("Touch and hold what you want to download, then tap Download link", Chrome Help, cited in `../../mobile-instruments-evidence-2026-09-25/export-and-share.md`), so an Android writer meets the same act in the browser.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — (the row, lifted, as the menu's preview) | shows which item the menu acts on |
| 2 | menu item | [the item's commands, the same rows as its ⋮ menu, in the same order] | runs the command |
| 3 | menu item | [the destructive command, last, in red] | runs; a move to trash offers Undo |
| 4 | button | — (⋮, on the row; accessible name "More actions for [title]") | opens the same menu without a long press |

## Steps

1. The person touches and holds a row. After the platform's long-press time the row lifts and the menu opens beside it.
2. The person lifts the finger and taps a row of the menu. The command runs and the menu closes.
3. The person taps outside. The menu closes and the row settles.

## Sizes, states and gestures

- The menu's rows at least 44 pt (HIG) or 48dp (M3).
- No keyboard shortcuts in this menu (HIG).
- A row the item cannot take is hidden in this menu (HIG Context menus) but dimmed in the ⋮ menu and the More menu (HIG Menus). Both follow Apple; the studio's greyed-not-hidden rule holds in the main menus.
- The long press also starts a drag where the list can be reordered (M3); the library's cards cannot be reordered, so it only opens the menu there.
- The long press must not start the browser's own text selection or link callout on the row (`-webkit-touch-callout: none` on the row, `user-select: none` on its title).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | the rows of the desktop card's menu: "Rename…", "Download a copy (.ktb)…" and the rows the desktop journey adds (`reference/patterns/journeys/the-library.md`, Differences rows 3, 5 and 6) | one word, one thing | ADR 0039 |
| — | the built card opens its menu from ⋮ only (`ProjectRow.tsx:87`); a long press does nothing (`reference/first-hand-phone-walk-2026-09-25.md`) | Pages, Notes and Files all answer the long press | this record |
| 2 | Project | the menu's name, for the long press and the ⋮ alike: the desk card's menu (`ProjectRow.tsx`, its `ContextMenu` label) | ADR 0039 |
| 1 | Open [title] | the row's own control, which opens the item; the desk card's name for it (`ProjectRow.tsx`) | ADR 0039 |
| 1 | · | between the row's facts (its type, how many documents, when last worked on), as on the desk card (`ProjectRow.tsx`); hidden from a screen reader | ADR 0039 |
| 2 | Project name | the name field that Rename… opens in place on the row; the desk card's (`ProjectRow.tsx`) | ADR 0039 |
| 2 | Document | the menu's name on a phone's project screen, where the open document's row lifts with it: the desk tree's document menu (`contextMenus.ts`, `tree-document`), "Rename…", the hand-off rows, "Delete "[title]"" | ADR 0039; the phone design's Part 5 |
| 4 | — (no ⋮ on a document's row on a phone's project screen; its held press is the shortcut, and its rows are the document's More's too, on the document's screen) | the design draws the project's rows with the chevron alone (mock 08) | the phone design's Part 5 |

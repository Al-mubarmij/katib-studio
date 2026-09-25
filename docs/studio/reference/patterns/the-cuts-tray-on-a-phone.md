# The Cuts tray on a phone

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). It is the phone form of the desk's `docs/studio/reference/patterns/the-cuts-tray.md` (cited as "the desk's record"), for `CutsTab.tsx` inside the Navigator (`NavigatorDock.tsx:255-267`), on a compact size class. Cutting a section on the page is Pass B's (`b-page`). Journey: `../journeys/the-cuts-tray-on-a-phone.md`. Draft for the main session._

- **Pattern:** The place removed parts wait, on a phone: a list of them on its own screen, searchable, each row with its own restore, and a restore that shows the part back in the work.
- **Sources:** all read on 2026-09-25. **Notion's mobile Trash is the primary product**: a searchable list whose rows each carry Restore, the same on iOS and Android. Apple's Files and Notes and Google Drive are the cross-checks for the row's gestures. **Where they differ:** Notion and Drive restore from a row's control; Files by touch and hold, then "Recover"; Notes by a swipe, then "Move". The record follows Notion for the row's own control and Files for the long press; the swipe is Pass A's record to rule on.
  - Notion Help, "Delete & restore content": https://www.notion.com/help/duplicate-delete-and-restore-content ("On both iOS and Android, Trash is located in the ••• menu in the top left of the sidebar"; a searchable list; each row with a Restore and a permanent delete).
  - Apple Support, "Delete files or recover deleted files in the Files app on iPhone": https://support.apple.com/en-us/104953 ("Under Locations, tap Recently Deleted"; "Touch and hold the file, then tap Recover."; iPad one step shorter, the sidebar always there).
  - Apple, iPhone User Guide, "Delete and recover notes": https://support.apple.com/guide/iphone/delete-and-recover-notes-iph904eee369/ios ("In the folder list, tap 'Recently Deleted.'"; "Swipe left on the note, then tap 'Move.'").
  - Google Drive Help, "Recover a deleted file", Android and iOS tabs: https://support.google.com/drive/answer/1716222 ("Next to the file you want to recover, tap Menu", "Restore").
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Trash | Opens the list (Notion, in the sidebar's ••• menu; Drive, from Menu). |
| 2 | field | [search] | Finds a removed item by its words (Notion; the desk's record, row 2). |
| 3 | text | [title] | The removed item, by its words (the desk's record, row 3). |
| 4 | button | Restore | On the row: puts the item back (Notion; Drive "Restore"). |
| 5 | other control | — | Touch and hold the row, then "Recover" (Files). |
| 6 | other control | — | Swipe left on the row, then "Move" (Notes). |

## Steps

1. The person opens the list from the sidebar's menu. The removed items show, searchable.
2. They type a word. The list narrows.
3. They tap Restore on a row. The item is back where it was.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Cuts, a group on the project's list (Pass A's `the-navigation-stack.md` keeps it inline), and "Cuts" in the document's More menu | The desk's word; today the Navigator's panel sits under a half-height tree (`reference/first-hand-phone-walk-2026-09-25.md`); whether the group opens inline with the search at its head or pushes a list is open with Pass A | the desk's record, row 1; open point for the main session |
| 2 | Search cuts | The desk's words | the desk's record, row 2 |
| 3 | [the cut's words] · Cut [when] | The desk's words | the desk's record, rows 3 and "Cut [when]" |
| 4 | Restore, for a section and for a take (today a take says "Put back", `CutsTab.tsx:154-157`) | The desk's ruling: one act, one word | the desk's record, row 4 |
| 5 | touch and hold opens the row's menu, with Restore | Files' touch and hold; Pass A's long-press record | Pass A |
| 6 | Pass A's swipe-actions record rules | Notes restores by a swipe; whether the studio's rows swipe is Pass A's | Pass A |
| restore | Restore shows the page with the section in view, pulsed | The desk's record: "the restored section revealed: pulsed, in view"; today the phone stays on the Navigator after a restore (`restoreCut`, `EditorPage.tsx:5448, as read 2026-09-26`) | the desk's record; the audit |
| emptying | the tray is never emptied by hand | The desk's record, row 5 | the Charter |
| Arabic | a cut's words keep their direction; an Arabic interface would put Restore on the row's left | the HIG, "Right to left" | the owner's D11 |

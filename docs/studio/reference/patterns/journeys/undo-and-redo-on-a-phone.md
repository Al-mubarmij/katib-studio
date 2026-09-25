# Undo and redo on a phone

_A journey record (ADR 0237), Pass B of the mobile grounding. The evidence is in `../mobile-page-journey-2026-09-25.md` Part 3. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session._

- **Journey:** a writer takes back the last change, or several, and puts one back, on a phone.
- **Who walks it:** every writer.
- **Primary product:** Apple's own rule and gestures [HIG-UR] [IPH-TEXT]: the system gestures stay, and dedicated buttons go "in a toolbar".
- **Cross-checks:** Pages for iPhone's Undo "at the top" [PG-UR]; Notion's ••• menu [NOT-EDIT]; iPad hardware-keyboard shortcuts [PG-KEYS].
- **Sources:**
  - https://developer.apple.com/design/human-interface-guidelines/undo-and-redo
  - https://support.apple.com/guide/iphone/select-edit-and-move-text-iph1a9cae52c/ios
  - https://support.apple.com/guide/pages-iphone/undo-or-redo-changes-tana7e101d4c/ios
  - https://www.notion.com/help/writing-and-editing-basics
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | taps Undo on the bar | the last change taken back | `../the-bar-above-the-keyboard.md` | "Undo"; HIG: "use the standard system-provided symbols and put the buttons in a toolbar" |
| 2 | phone | taps it again | the change before | same | Pages: "Tap multiple times to undo all your recent actions." |
| 3 | phone | taps Redo | one change put back | same | "Redo" |
| 4 | phone | or swipes left with three fingers, or shakes | the system's Undo confirm, then the studio's undo (K7) | — (the system's) | iPhone: "Swipe left with three fingers, then tap the Undo button or Undo at the top." |
| 5 | phone | with the keyboard down, opens the page's overflow, then Undo | the change taken back | Pass A's overflow record | Notion: "the ••• menu at the top right [...] Undo/Redo" |

**Counts:** undo 1 tap with the keyboard up, 2 with it down (today 2 and a scroll in the Menu sheet, at the top) · redo the same.

## Variants

- **Today's studio:** Menu, then scroll the 118-row sheet, then Undo. The gestures reach the studio's stack if Safari sends `historyUndo` (`useProseCanvas.ts:221-236`; K7).
- **After a structural act** (a section removed, split or joined): the passing notice's Undo too (`notices-that-pass.md`).
- **A hardware keyboard:** ⌘Z and ⇧⌘Z [PG-KEYS].
- **Tablet:** the keys, the gestures and the desk's Edit menu (Pass A). No Undo button is added to the desk toolbar.
- **Android:** the bar and the overflow. No system gesture was found (`research/mobile-text-editing-and-rtl.md` Q4).

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | Undo and Redo on the bar above the keyboard, not at the top as in Pages | the thumb is at the keyboard while typing; the bar is a toolbar, so HIG-UR's rule holds | HIG-UR; the journey file Part 3.3 |
| 3 | Redo is its own button, not Pages' "Touch and hold [the Undo button], then tap Redo." | a hold is hidden; HIG-UR speaks of "buttons" | HIG-UR |

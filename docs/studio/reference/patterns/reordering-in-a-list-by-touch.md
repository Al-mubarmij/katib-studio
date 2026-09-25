# Reordering in a list by touch

_Pass B of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session. The desk's record is `reordering-sections-by-drag.md`, a pointer drag in the tree with its line indicator. This record is the touch form, used in the outline sheet on a phone and in the tree on a touch tablet. Evidence: `../mobile-page-journey-2026-09-25.md` Part 6._

- **Pattern:** the writer picks up a row with a long press, or by its handle, drags it to a new place in the list while a line shows where it will land, and lets go. A way to move it without dragging is always there.
- **Sources:**
  - Material 3, "Gestures", https://m3.material.io/foundations/interaction/gestures
  - Apple UIKit, `UITableViewCell.showsReorderControl`, https://developer.apple.com/documentation/uikit/uitableviewcell/showsreordercontrol
  - Apple HIG, "Lists and tables", https://developer.apple.com/design/human-interface-guidelines/lists-and-tables, and "Drag and drop", https://developer.apple.com/design/human-interface-guidelines/drag-and-drop
  - Ulysses Help, "Sheets & Groups", https://help.ulysses.app/567894-sheets-groups
  - Pages for iPhone, "Basic touchscreen gestures" (Pass A's copy Pass A's capture `pages-iphone-gestures.txt` (not filed))
  - Material 3, "Lists" (Pass A's copy Pass A's capture `m3-lists.txt` (not filed)), for the other way to reach a hidden act
  - WriterDuet's knowledge base, as `reordering-sections-by-drag.md` quotes it, for the product that gives the job up on a phone
  - Where they differ: UIKit shows its handle only in an edit mode; Material and Ulysses pick up the row with a long press. This record takes both, without the edit mode, because the outline has no selection to protect.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | A long press on the row picks it up: "A long press and drag allows people to reorder content." (M3); "tap and hold the group, subgroup, or sheet, and then move it to the desired position" (Ulysses); "To move an object, touch and hold the object, then drag it to where you want it." (Pages). |
| 2 | other control | — | The handle: "The reordering control is gray, multiple horizontal bar control on the right side of the cell." "Users can drag this control to reorder the cell within the table." (UIKit). |
| 3 | other control | — | The edit mode that shows the handles: "In iOS and iPadOS, people must enter an edit mode before they can select table items." (HIG). |
| 4 | other control | — | Where it will land: "display an insertion point or highlight a containing view only when the destination can accept a dragged item" (HIG). |
| 5 | other control | — | Undo: "Prefer letting people undo a drag-and-drop operation." (HIG). |
| 6 | other control | — | Another way in: "Swipeable list items should include alternative ways to access hidden actions, such as a more icon." (M3 Lists). |
| 7 | text | Cards cannot be edited or rearranged in the mobile app or on mobile/tablet device web browsers. | WriterDuet's statement: the job given up on a phone. |

## Sizes, states and gestures

- **The row** is at least 44px tall under `pointer: coarse` (AC-5.1). The handle's target is 44px, at the row's trailing end.
- **Picking up:**
  - by the handle, at once;
  - elsewhere on the row, after a long press. The press's length is the platform's; the build reads no value into it (not found in the sources as a number).
  - A plain tap on the row keeps its own meaning (in the outline: go to that section).
- **While dragging:**
  - the row follows the finger, raised above the others;
  - a line shows between the rows where it will land;
  - the list scrolls when the finger nears its top or bottom edge;
  - `touch-action: none` is set on the handle alone, so the rest of the list still scrolls by a swipe.
- **Letting go:**
  - the row takes its place;
  - a polite live region says where it went (ADR 0242 §5);
  - the section pulses once on the page when it is in view (ADR 0054);
  - Undo takes the move back.
- **Without dragging:** the row's "•••" holds `Move "[title]" up` and `Move "[title]" down` (ADR 0242 §5), and a hardware keyboard has ⌃⌘↑ and ⌃⌘↓.
- **The drag is built from pointer events.** It does not use HTML5 drag and drop, which the desk's tree uses (`ProjectTree.tsx:302-319`) and whose start from a touch is unverified (device check K9).
- **Edges:** no drag starts in the screen's outer edge zones, which belong to the system's back swipe (AC-5.4).

## Steps

1. The writer opens the outline (`jumping-through-a-long-document.md`). Each section is a row with its handle.
2. The writer presses and holds "Payoff beat", or takes its handle. The row lifts.
3. The writer drags it up. A line shows between "Hook" and "Setup".
4. The writer lets go. The row is second, the screen reader hears where it went, and the page, once in view, pulses the section in its new place.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 3 | no edit mode: the handle is always shown | the outline is a list for going to a section and for moving one; it has no selection to guard, so an edit mode would be one more tap for nothing | open point for the main session |
| 6 | Move "[title]" up · Move "[title]" down | the way to move without a drag, in the row's own menu | ADR 0242 §5 |
| 7 | not shown: the studio keeps the job on a phone | the studio does every section job on a phone (ADR 0008); Ulysses does too | ADR 0008 |

# Reordering in a list by touch

_Pass B of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Rewritten 2026-09-27 by P2A (ADR 0247) to the phone design the owner approved (`../phone-design-2026-09-26/phone-design.md` §6.10): the handles show in an edit mode, and a long press on a row opens its menu. The desk's record is `reordering-sections-by-drag.md`, a pointer drag in the tree with its line indicator. This record is the touch form, used in the Outline sheet on a phone and, since P2C (2026-09-28), in Properties' Held Beats, both through one implementation (`shared/phone/rowReorder.ts`). Evidence: `../mobile-page-journey-2026-09-25.md` Part 6._

- **Pattern:** the writer turns on the list's edit mode, takes a row by its handle, drags it to a new place while a line shows where it will land, and lets go. A way to move it without dragging is always there.
- **Sources:**
  - Apple UIKit, `UITableViewCell.showsReorderControl`, https://developer.apple.com/documentation/uikit/uitableviewcell/showsreordercontrol
  - Apple HIG, "Lists and tables", https://developer.apple.com/design/human-interface-guidelines/lists-and-tables, and "Drag and drop", https://developer.apple.com/design/human-interface-guidelines/drag-and-drop
  - Material 3, "Gestures", https://m3.material.io/foundations/interaction/gestures
  - Ulysses Help, "Sheets & Groups", https://help.ulysses.app/567894-sheets-groups
  - Material 3, "Lists" (Pass A's capture `m3-lists.txt`, not filed), for the other way to reach a hidden act
  - WriterDuet's knowledge base, as `reordering-sections-by-drag.md` quotes it, for the product that gives the job up on a phone
  - Where they differ: UIKit shows its handle only in an edit mode; Material and Ulysses pick up the row with a long press. This record follows UIKit, because in the Outline a long press on a row opens the row's menu (the phone design's §3.3, "A row's menu (touch and hold, or its ⋯)"), so it cannot also pick the row up.
- **Date:** 2026-09-25 (sources); rewritten 2026-09-27

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The edit mode that shows the handles: "In iOS and iPadOS, people must enter an edit mode before they can select table items." (HIG). |
| 2 | other control | — | The handle: "The reordering control is gray, multiple horizontal bar control on the right side of the cell." "Users can drag this control to reorder the cell within the table." (UIKit). |
| 3 | other control | — | Where it will land: "display an insertion point or highlight a containing view only when the destination can accept a dragged item" (HIG). |
| 4 | other control | — | Undo: "Prefer letting people undo a drag-and-drop operation." (HIG). |
| 5 | other control | — | Another way in: "Swipeable list items should include alternative ways to access hidden actions, such as a more icon." (M3 Lists). |
| 6 | text | Cards cannot be edited or rearranged in the mobile app or on mobile/tablet device web browsers. | WriterDuet's statement: the job given up on a phone. |

## Sizes, states and gestures

- **The row** is at least 44px tall. The handle's target is 44×44, at the row's trailing end, a grey three-bar glyph.
- **Edit** is the sheet's act: "Edit" turns the handles on, "Done" turns them off. While in it, a tap on a row does not go to the section.
- **Picking up:** by the handle, at once. A plain tap on the row keeps its own meaning (go to that section), and a long press opens the row's menu.
- **While dragging:**
  - the row follows the finger, raised above the others;
  - a line shows between the rows where it will land;
  - the list scrolls when the finger nears its top or bottom edge;
  - `touch-action: none` is set on the handle alone, so the rest of the list still scrolls by a swipe.
- **Letting go:**
  - the row takes its place, and the section moves on the page;
  - a polite live region says where it went: "“[title]”, 2 of 6" (ADR 0242 §5);
  - Undo takes the move back.
- **Without dragging:** the row's menu (a long press) holds "Move section up" and "Move section down" (ADR 0242 §5; WCAG 2.5.7).
- **The drag is built from pointer events.** It does not use HTML5 drag and drop, which the desk's tree uses, and whose start from a touch is unverified (device check K9).

## Steps

1. The writer opens the Outline (`jumping-through-a-long-document.md`) and taps Edit. Each row shows its handle.
2. The writer takes the handle of "How the word traveled". The row lifts.
3. The writer drags it up. A line shows between "A word you already know" and "Where the word starts".
4. The writer lets go. The row is second, the screen reader hears where it went, and the section stands second on the page. The writer taps Done.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Edit · Done | the edit mode's own words, in the sheet's act place | the phone design's §6.10 |
| 2 | Reorder “[title]” | the handle's name for a screen reader: UIKit's reorder control, with the row it moves | the phone design's §6.10 |
| 4 | “[title]”, [n] of [total] | where the row went, said once by a polite live region | ADR 0242 §5 |
| 5 | Move section up · Move section down | the way to move without a drag, in the row's own menu | ADR 0242 §5; the phone design's §6.7 |
| 6 | not shown: the studio keeps the job on a phone | the studio does every section job on a phone (ADR 0008); Ulysses does too | ADR 0008 |
| 1 | Edit · Done, on the Held beats heading | in Properties the sheet's bar holds the segmented control and the close, so a group's Edit stands at its heading's trailing end, as iOS Health's Summary puts Edit beside its Pinned heading | the phone design's §6.12 (ADR 0247, P2C) |
| 2 | Reorder Held Beat [n] | the handle's name: a beat has no title, so its place in the section names it, as the desk's card does | the desk's Held Beats card (`InspectorTab.tsx`) |
| 5 | Move earlier · Move later | a Held Beat's move without a drag, in its row's ⋯: the desk card's own two words | ADR 0242 §5; the desk's Held Beats card |
| 1 | no Edit, in a set of jokes | the handles stand on every row, as in the queue of Apple Music on an iPhone: the list is there to be put in order | ADR 0262 SU-2 |

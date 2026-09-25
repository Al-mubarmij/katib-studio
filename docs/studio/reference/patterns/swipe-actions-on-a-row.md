# Swipe actions on a row

_A pattern record (ADR 0237). Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25._

- **Pattern:** the person swipes a row towards the leading edge. A button is revealed at the trailing end; tapping it acts on the item. A full swipe acts at once. The same act is always in the row's menu too.
- **Sources:**
  - Apple Notes for iPhone, "Delete and recover notes", https://support.apple.com/guide/iphone/delete-and-recover-notes-iph904eee369/27/ios/27: "In the notes list, swipe left on the note, then tap Delete."; in Recently Deleted: "Recover a note: Swipe left on the note, then tap Move."; "Permanently delete a note: Swipe left on the note, tap Delete, then tap Delete Note."
  - Apple HIG, Designing for iOS, https://developer.apple.com/design/human-interface-guidelines/designing-for-ios: "let people swipe to navigate back or initiate actions in a list row."
  - Apple HIG, Gestures, https://developer.apple.com/design/human-interface-guidelines/gestures: "Swipe: Reveal actions and controls; dismiss views; scroll".
  - Material 3, Lists, https://m3.material.io/components/lists/guidelines: "On Android, list items can reveal buttons on swipe."; "The primary action must be the final end-aligned option. A full swipe triggers this action, clearing the list item and all other actions off-screen."; "Swipeable list items should include alternative ways to access hidden actions, such as a more icon."
  - Material 3, Gestures, https://m3.material.io/foundations/interaction/gestures: "Swiping a list item can reveal additional actions".
  - Where they differ: they do not, on the act. Google's Drive and Docs help pages for Android name no swipe on a file (they name "More"); this record keeps the ⋮ button for that reason too.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | [the act's word: Notes "Delete"; in Recently Deleted "Move" and "Delete"] | revealed at the trailing end by the swipe; tapping it acts |
| 2 | other control | — (a full swipe past the button) | runs the last, end-aligned act at once and clears the row (M3) |
| 3 | button | "Delete Note" (Notes, the confirm of a permanent delete only) | confirms an act that cannot be undone |

## Steps

1. The person swipes a row towards the leading edge. The row slides and the act's button shows at the trailing end.
2. The person taps the button, or keeps swiping to the end. The act runs; the row leaves.
3. The person swipes back, or taps elsewhere. The row closes and nothing happens.

## Sizes, states and gestures

- The revealed button is as tall as the row, at least 44 pt wide; a destructive act is red.
- A horizontal swipe must not start the page's horizontal scroll or the browser's back: `touch-action: pan-y` on the list lets the row take horizontal moves while the list scrolls vertically.
- One row open at a time; scrolling the list closes it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | "Move to trash", in the library; in the Trash, "Restore" and "Delete forever" | the studio's words for the reversible and the permanent acts (`reference/patterns/journeys/the-library.md`, rows 6, 8 and 9); Notes' single word "Delete" names both acts in the studio's vocabulary | ADR 0039 |
| 3 | the Trash's own confirm for "Delete forever" (`TrashCard.tsx:66`, `:112`) | the permanent act keeps its confirm, as Notes and the desk do | as the desktop record rules |
| — | no swipe on any built row (`reference/first-hand-phone-walk-2026-09-25.md`) | the pattern is standard on iOS and in Material | this record |

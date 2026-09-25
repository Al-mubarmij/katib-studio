# Find, and find and replace, on a phone

_A journey record (ADR 0237), Pass B of the mobile grounding. The evidence is in `../mobile-page-journey-2026-09-25.md` Part 5. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session._

- **Journey:** a writer finds a word in the document on a phone, steps through the matches, and replaces one or all.
- **Who walks it:** every writer, and an editor in a shared project.
- **Primary product:** Pages for iPhone's Find [PG-FIND], with its "Search Options" and "Find & Replace". Apple's system find panel sets where it sits: it "presents as a part of the onscreen keyboard when visible" [UIK-FIND].
- **Cross-checks:** Notes' Find in Note [NOTES-FIND]; Docs on Android and iPhone [GD-FIND-A] [GD-FIND-I]; HIG "Searching" [HIG-SR] and "Virtual keyboards" [HIG-KB]; the desk's `find-in-arabic-text.md`.
- **Sources:**
  - https://support.apple.com/guide/pages-iphone/find-and-replace-text-tan72486d0d/ios
  - https://developer.apple.com/documentation/uikit/uifindinteraction
  - https://support.google.com/docs/answer/62754?hl=en&co=GENIE.Platform%3DAndroid
  - https://support.google.com/docs/answer/62754?hl=en&co=GENIE.Platform%3DiOS
  - https://developer.apple.com/design/human-interface-guidelines/searching
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | opens the page's overflow, then "Find and replace" | the find row docked above the keyboard, its field focused | `../find-on-a-phone.md` | "Find and replace" (the desk's word); Pages: "Tap [the More button], then tap Find." |
| 2 | phone | types the word | matches highlighted as they type; the count | same | "Find in document"; "N of M"; Pages: "Matches are highlighted as you enter text." |
| 3 | phone | taps Search on the keyboard, or ∨ | the next match, scrolled into view | same | "Next match"; HIG: "a search Return key type" |
| 4 | phone | taps ∧ | the previous match | same | "Previous match" |
| 5 | phone | opens "Find options", then "Show replace" | the replace row above the find row | same | Pages: "Tap [the Search Options button], then tap Find & Replace." |
| 6 | phone | types the new word, then "Replace" or "Replace all" | the match or every match replaced | same | "Replace with", "Replace", "Replace all" |
| 7 | phone | taps "Close" | the find row gone; the bar back | same | "Close find and replace" (the desk's name); Docs iPhone: "Tap Close" |

**Counts:** to the first match 2 taps + 1 typed field (today 2 taps, a scroll and 1 typed field, with 24px arrows at the top) · replace all 2 more taps + 1 typed field.

## Variants

- **Today's studio:**
  - The bar opens at the top, under three bars.
  - Its buttons are 24px.
  - The field is `type="text"` with no search key (`FindReplaceBar.tsx:129`).
- **Keyboard down** (after Search): the row stays at the foot with the count and the arrows [PG-FIND].
- **Arabic:** the folds are always on; "Match case" does nothing for Arabic and says so (`find-in-arabic-text.md`).
- **Tablet:** the desk's bar above the page, with 44px buttons under a coarse pointer. ⌘F opens it. ⌘G and ⇧⌘G are not bound today, on any width (the journey file's open point 12).
- **A reviewer:** "Replace" and "Replace all" greyed with the role's reason.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the row docks at the bottom, where the desk's sits at the top | the system panel sits with the keyboard; the thumb and the keyboard are there | UIK-FIND; HIG-SR (Notes' bottom toolbar) |
| 6 | "Replace all" is a visible button | Pages hides it behind a hold on Replace; Docs iPhone shows "Replace" and "All" | the desk's words; GD-FIND-I |

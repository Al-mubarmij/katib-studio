# Find on a phone

_Pass B of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session. The desk's find bar is `FindReplaceBar.tsx`, and its Arabic rules are `find-in-arabic-text.md`. This record is the phone form: the same finding, docked with the keyboard. Evidence: `../mobile-page-journey-2026-09-25.md` Part 5. Search across a project or the library is Pass A's (`search on a phone`), not this record._

- **Pattern:** the writer opens find from the document's menu, types, and steps through the highlighted matches with arrows at the keyboard. They can replace one match or all of them, and close find to go back to writing.
- **Sources:**
  - Pages for iPhone, "Find and replace text", https://support.apple.com/guide/pages-iphone/find-and-replace-text-tan72486d0d/ios
  - Apple UIKit, `UIFindInteraction`, https://developer.apple.com/documentation/uikit/uifindinteraction
  - iPhone User Guide, "Search through your notes" (Pass A's copy Pass A's capture `notes-iphone-search.txt` (not filed))
  - Google Docs Help, "Find and replace", Android https://support.google.com/docs/answer/62754?hl=en&co=GENIE.Platform%3DAndroid and iPhone https://support.google.com/docs/answer/62754?hl=en&co=GENIE.Platform%3DiOS
  - Apple HIG, "Searching" and "Virtual keyboards"
  - Where they differ: Pages and Docs put find at the top of the screen; Apple's system panel "presents as a part of the onscreen keyboard". This record follows the system panel for the place, since the thumb and the keyboard are at the bottom and Notes puts its search there. It follows Pages for the words.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Find | Opens find: "Tap [the More button], then tap Find." (Pages); "Tap [the Note Actions button], then tap Find in Note." (Notes); "Tap More" then "Find and replace" (Docs). Keyboard: "Command+F for find" (UIKit). |
| 2 | other control | — | The panel: "a find panel for entering a string to search, with buttons for navigating between results. When supporting replacement, this also includes a field for the text replacing matches. The find panel presents as a part of the onscreen keyboard when visible, or inline as part of the receiver's view hierarchy." (UIKit). HIG: "in the Notes app, a search field is in the bottom toolbar alongside other important actions." |
| 3 | field | — | The word to find; "Matches are highlighted as you enter text." (Pages). HIG: "if your app initiates a search, you can use a search Return key type". |
| 4 | button | Search | The keyboard's return key: it hides the keyboard, leaving the matches and the arrows (Pages). Docs: "Tap the Search button". |
| 5 | button | — | The up and down arrows between matches (Pages); "the arrows in the top right" (Docs Android); "the arrows at the top of the screen" (Docs iPhone). Keyboard: "Command+G for find next, and Command+Shift+G for find previous" (UIKit). |
| 6 | button | — | Search Options: "tap [the Search Options button], then choose either Whole Words or Match Case (or both)." (Pages). |
| 7 | toggle | Whole Words | Matches whole words only (Pages). |
| 8 | toggle | Match Case | Matches capitals as typed (Pages). |
| 9 | menu item | Find & Replace | "Tap [the Search Options button], then tap Find & Replace." (Pages). Docs Android: "Tap More," then "Replace" or "Replace all". |
| 10 | field | Replace with | The new word (Docs iPhone: "Tap Replace with"). |
| 11 | button | Replace | Replaces the current match (Pages; Docs). |
| 12 | button | Replace All | "Touch and hold Replace, then tap Replace All" (Pages). Docs iPhone: "All"; Docs Android: "Replace all". |
| 13 | button | Close | Closes find: "Tap Close" (Docs iPhone). Docs Android: "Tap Done". |

## Sizes, states and gestures

- **Place:**
  - At compact width, find takes the bar's place above the keyboard. It is the frame's last row, sized with the visual viewport (`the-bar-above-the-keyboard.md`, Placement).
  - The replace row, when shown, sits directly above the find row.
  - With the keyboard down (after Search), both rows stay at the bottom edge, above the safe area.
- **Order, left to right:** the field (row 3), the count, ∧ (previous), ∨ (next), the options (row 6), the close (row 13).
- **Sizes:**
  - every button has a 44px target, with 8px between (AC-5.1);
  - the field takes what is left, about 120px on a 375px screen;
  - the count sits inside the field's end.
- **The field:** `type="search"` or `type="text"` with `inputmode="search"` and `enterkeyhint="search"` (AC-4.5), `dir="auto"`, and folds always on for Arabic (`find-in-arabic-text.md`).
- **States:**
  - the count reads "N of M", or "No results" (the desk's words), in a polite live region;
  - ∧ and ∨ are dimmed with no results;
  - the current match is drawn differently from the others, and the page scrolls "only as much as necessary" to show it (HIG, "Scroll views").
- **Gestures:** taps only. A swipe on the page scrolls it and leaves find open.
- **On a tablet:** the desk's bar above the page, with 44px buttons under `pointer: coarse`; ⌘F opens it.

## Steps

1. The writer opens the page's overflow and taps "Find and replace". The find row stands on the keyboard with the field focused.
2. The writer types. The matches are highlighted and the count reads "1 of 6". The page shows the first.
3. The writer taps Search on the keyboard. The keyboard goes, and the find row stays at the bottom with its arrows.
4. The writer taps ∨. The page shows the next match, "2 of 6".
5. The writer opens the options and turns on "Show replace". The replace row appears above.
6. The writer types the new word and taps "Replace all". Every match is replaced, as one undoable change.
7. The writer taps "Close". Find is gone. The bar returns if the page has focus, or the tab bar if it has not.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Find and replace | the desk's command, which opens both (`commands.ts:1377`) | ADR 0039 |
| 3 | Find in document | the desk's placeholder and name (`FindReplaceBar.tsx`) | ADR 0039 |
| 5 | Previous match · Next match | the desk's names for the arrows | ADR 0039 |
| 6 | Find options | one control for "Match case" and "Show replace", which do not fit the row beside the field as two; Pages' "Search Options", in the studio's verb | open point for the vocabulary check (ADR 0039) |
| 7 | not shown | the desk's find has no whole-words option | `find-in-arabic-text.md` (the desk's option set) |
| 8 | Match case | the desk's word and capitals; for Arabic it does nothing and says so, as on the desk | `find-in-arabic-text.md` |
| 9 | Show replace · Hide replace | the desk's disclosure words | ADR 0039 |
| 12 | Replace all | a visible button, the desk's word; Pages hides it behind a hold on Replace | the desk's words; Docs Android and iPhone show it |
| 13 | Close find and replace | the desk's name for the close, shown as "Close" | ADR 0039; Docs iPhone's word |
| 3 | N of M · No results | the desk's count | `FindReplaceBar.tsx` |
| 2 | the find row docks at the bottom, where the desk's sits at the top of the page | the system panel is part of the keyboard; the thumb is there | UIKit `UIFindInteraction`; HIG "Searching" |

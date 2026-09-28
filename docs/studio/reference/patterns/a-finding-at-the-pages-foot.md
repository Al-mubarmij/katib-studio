# A finding at the page's foot

_A pattern record (ADR 0237), for the phone design's §6.13 (`../phone-design-2026-09-26/phone-design.md`) and unit P2D of ADR 0247. Provenance: Opus 5.5 · subagent · 2026-09-28. The desk's Findings list is `FindingsPanel.tsx` (the Shelf); this record is the phone's way through it, one finding at a time over the page._

- **Pattern:** the writer goes through the writing checks one finding at a time. A tap on a finding in the list lowers the list and shows that finding in a bar at the foot of the page, its words marked in the writing above it. The writer fixes it, ignores it, or opens More for the acts that reach every copy of the words; the next finding of the same kind comes. Closing the bar brings the list back.
- **Sources:**
  - Google Docs Editors Help 57859, "Check spelling & grammar in Google Docs", Android tab, https://support.google.com/docs/answer/57859 (read 2026-09-26 through a fetch's summary; `../../research/phone-instrument-screens.md` §2): "Spelling suggestions will show at the bottom"; "To use a suggested spelling, tap Change"; "To ignore a suggestion, tap Ignore"; "tap More... and then Change all"; "tap More... and then Ignore all". The page names no next or previous arrows.
  - Microsoft Support, "Check grammar, spelling, and more in Word", https://support.microsoft.com/en-us/office/check-grammar-spelling-and-more-in-word (search-aggregated, `../../research/fix-from-a-findings-list.md`): in the Editor pane the writer picks a category and steps "through every issue of that type one at a time". Microsoft Support, "Accept or reject tracked changes in Word" (same file, part I): "Accept and Move to Next" acts on the current change and moves to the next one in one command.
  - Apple UIKit, `UIFindInteraction`, https://developer.apple.com/documentation/uikit/uifindinteraction (`find-on-a-phone.md`'s source): a find panel "presents as a part of the onscreen keyboard when visible, or inline as part of the receiver's view hierarchy", the place this record's bar takes while the keyboard is up.
  - Where they differ: Docs names its acts for spelling (Change); the studio's acts are its own Findings' (the fix's label, Ignore, Ignore all, Add to Names and terms), in Docs' places. Docs does not say how it moves to the next suggestion; this record follows Word, whose steps stay inside the kind the writer chose and whose act moves on by itself.
- **Date:** 2026-09-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The bar at the foot of the page: "Spelling suggestions will show at the bottom" (Docs). While the keyboard is up it stands on the keyboard, in the place of the bar above it (UIKit's find panel). |
| 2 | text | [kind] · “[words]” | What was found and the words (the studio's Findings kind; Docs shows the word). |
| 3 | button | Close | Ends the round: the bar goes and the list comes back (the phone design's §6.13). |
| 4 | text | [the check's sentence] | Says what was noticed, the desk's own sentence. |
| 5 | button | [the fix's label] | "To use a suggested spelling, tap Change" (Docs): applies the finding's one fix, and the next one comes (Word's "Accept and Move to Next"). |
| 6 | button | Ignore | "To ignore a suggestion, tap Ignore" (Docs), and the next one comes. |
| 7 | button | More | "tap More... and then Ignore all" (Docs): the acts on every copy of the words. |
| 8 | menu item | Ignore all | Ignores the words everywhere in the document (Docs). |

## Steps

1. The writer taps a finding in the list. The list lowers; the bar shows the finding at the page's foot, its words marked on the page above it.
2. The writer taps the fix, Ignore, or More ▸ Ignore all. The next finding of the same kind shows in the bar, its words marked (Word's Editor pane, one category at a time).
3. The writer taps Close, or goes back. The bar goes and the list returns where it was.

## Sizes, states and gestures

- About 118 tall: line 1 at 13 in the secondary ink with the close glyph beside it, line 2 at 15, then a 48px row of the acts in the accent. The words stay in view above it, and 14 lines of the page with them at 375 by 812 (mock 26).
- The page's own bar above the keyboard gives way to it while a round is on; the keyboard stays down until the writer taps into the page.
- The words are marked as find marks its current match: the accent's tint and a 2px ring. A finding with no words of its own (an empty section) brings its section up instead.
- When the kind has no finding left, the round ends and the list comes back.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 5 | Remove · [the replacement] | the desk's fix label (`findingFixLabel`): "Remove" for a fix that only takes characters out, else the words it puts in | ADR 0176 |
| 6 | Ignore this finding | the desk's name for its Ignore to a screen reader | ADR 0177 |
| 8 | Add to Names and terms | the desk's third answer on a spelling finding, in More beside Ignore all | ADR 0186 |
| 2 | Finding | the bar's name for a screen reader | the phone design's §6.13 |

# Controls on a phone

_A pattern record (ADR 0237), for the phone design's Part 0 and §3.5 (`../phone-design-2026-09-26/phone-design.md`) and unit P0 of ADR 0247. Provenance: Opus 5.5 · subagent · 2026-09-26._

- **Pattern:** a phone's forms and settings use four controls, each in a row of a list: a field with its label above it, a choice whose answers open as a list, a switch for yes or no, and a stepper for a whole number that moves by one. A sheet's kinds of content are chosen with a segmented control at its top.
- **Sources:**
  - Material 3, Text fields, https://m3.material.io/components/text-fields/guidelines, read 2026-09-26 (`research/phone-instrument-screens.md` §6): "Text fields with adjacent labels"; "Label text should always be visible"; supporting text "can be either persistently visible or visible only on focus"; "multi-line text fields grow to accommodate multiple lines of text"; a counter where there is a limit, under the field.
  - Apple HIG, read 2026-09-26 (`research/phone-instrument-screens.md` §5): Toggles, https://developer.apple.com/design/human-interface-guidelines/toggles: "Use the switch toggle style only in a list row." Steppers, https://developer.apple.com/design/human-interface-guidelines/steppers: "A stepper sits next to a field that displays its current value, because the stepper itself doesn't display a value." "Make the value that a stepper affects obvious." Segmented controls, https://developer.apple.com/design/human-interface-guidelines/segmented-controls: "Consider using a segmented control to help people switch views in a toolbar or inspector pane." "Aim for … no more than about five segments on iPhone."
  - Apple HIG, Lists and tables (Pass A's saved copy): a list of options "highlights a row only briefly before adding an image", a checkmark on the choice (`rows-and-lists-on-a-phone.md`).
  - GOV.UK Design System, Character count, https://design-system.service.gov.uk/components/character-count/ (the studio's `CharacterCount.tsx`, ADR 0024): the count sits below the field and counts down.
  - Where they differ: nowhere on these four; the phone design takes Material's field and Apple's switch, stepper, option list and segmented control, and keeps three segments at most (the studio's sheets have two or three).
- **Date:** 2026-09-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | [a field's label, above it] | names the field |
| 2 | field | [what the person types; its own direction] | holds the words; grows a line at a time |
| 3 | text | [the field's help, under it, only while it has focus] | says what the field wants |
| 4 | text | [the count against a cap, under the field] | says how many characters are left |
| 5 | menu item | [a choice's label, and its answer trailing, or under it when both do not fit] | opens the answers as a list |
| 6 | menu item | [an answer, a checkmark on the chosen one, its help as its second line] | chooses it |
| 7 | toggle | [the row's label names the switch] | turns it on or off |
| 8 | button | − | lowers the value by one |
| 9 | button | + | raises the value by one |
| 10 | other control | [the segments: two or three of the sheet's kinds] | shows that kind of content |

## Steps

1. The person taps a field. The keyboard comes up; the field's help shows under it; Return goes to the next field.
2. The person taps a choice. Its answers open as a list; a tap on one ticks it and goes back, and the choice's row shows it.
3. The person turns a switch or taps − or +. The value changes at once.

## Sizes, states and gestures

- A field: 48 for one line, growing 22px a line; the text at 17; a 1px control edge on its box, radius 10, on the card's colour. A count's line is kept while the count is quiet, so nothing jumps.
- A switch 51×31, on in the accent. A stepper's halves 44×32. An option row 48, 64 with a one-line help, 88 with two.
- A segmented control fills the sheet's bar in the title's place, 36 tall.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 8, 9 | − and + drawn, each half named to a screen reader by its act in the desk's words (the Teleprompter's text size) | a − alone reads as "minus"; each half is named by what it does, as the desk names the same act | ADR 0039; the phone design's §3.5 |
| 2 | the edge is on the field's box, the text control inside it flat | the studio's fields are flat (R-D4, `ui-craft-audit-2026-08-12.md` §4); Material's outlined field draws its outline on its container | R-D4; the phone design's Part 0 |
| 5 | a choice's answer trails whenever the words of both fit the row, measured on the screen, with no share of the row kept back for the label | the rule is "under it when both do not fit"; a cap on the answer's width sent "Reading ≈ 3 min · Speaking ≈ 4 min" under a four-letter label with half the row empty (mock 23c) | the phone design's Part 0 (ADR 0247, P2C 2026-09-28) |
| 5 | a fact is the choice's row without its chevron: "Words" · "140", read and not changed (`FactRow`) | Properties' facts sit among its choices, and iOS Settings draws a read-only value (About ▸ Version) as the same row with no chevron | the phone design's §6.12 (ADR 0247, P2C) |
| 2 | a number in its row: the label, a field 72 wide and its unit ("Runtime target", "minutes"), the whole row the field's label | iOS Settings' text rows put the caret in the field from a tap anywhere on the row | the phone design's §6.12 (ADR 0247, P2C) |

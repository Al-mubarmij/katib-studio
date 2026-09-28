# Rows and lists on a phone

_A pattern record (ADR 0237), for the phone design's Part 0 and §3.4 (`../phone-design-2026-09-26/phone-design.md`) and unit P0 of ADR 0247. Provenance: Opus 5.5 · subagent · 2026-09-26._

- **Pattern:** every list on a phone is made of one row. A row has one, two or three lines, its title first; trailing, a value, a count, a checkmark and a chevron where it opens a screen. A list is plain, rows edge to edge, when it holds one kind of thing, and grouped, rows in rounded cards under headings, when a screen holds groups or a form.
- **Sources:**
  - Apple HIG, Lists and tables, https://developer.apple.com/design/human-interface-guidelines/lists-and-tables (Pass A's saved copy, read 2026-09-25; `mobile-instruments-evidence-2026-09-25/tables-and-boards.md`): "the row-based format is especially well suited to making text easy to scan and read"; "the grouped style uses headers, footers, and additional space to separate groups of data"; "a table that helps people navigate through a hierarchy persistently highlights the selected row to clarify the path people are taking"; a disclosure indicator "reveals the next level in a hierarchy"; a list of options "highlights a row only briefly before adding an image", a checkmark.
  - Material 3, Lists, https://m3.material.io/components/lists/overview and /guidelines (read 2026-09-25; `a-table-or-grid-on-a-phone.md`): "Use lists to help people find a specific item and act on it"; "Keep items short and easy to scan"; items "either 56dp, 72dp, or 88dp"; "If a list is 88dp or larger, or contains three or more lines of text, elements are top-aligned"; "Lists should extend edge-to-edge in compact windows."
  - Where they differ: Material's rows are 56, 72 and 88; Apple's are 44 at least. The phone design's Part 0 takes 48, 64 and 88 (48 is Material's target and meets Apple's 44), Material's top alignment at three lines, and Apple's two list styles.
- **Date:** 2026-09-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | [line 1: the row's title, at 17] | names the row |
| 2 | text | [lines 2 and 3: its facts, at 15, secondary] | says what it holds |
| 3 | text | [a value trailing: "Automatic"] | the answer in force for a choice |
| 4 | text | [a count trailing: "8"] | how many the row holds |
| 5 | other control | — (a checkmark: trailing where a tap only chooses, leading where the row also opens or many can be ticked) | shows what is chosen |
| 6 | other control | — (a chevron trailing, on a row that opens a screen) | shows that the row opens a screen |
| 7 | other control | — (the current row's tint and bar at its leading edge) | shows the path taken; read as current |
| 8 | heading | [a group's heading over its card: in capitals in English, as typed in Arabic] | names the group |
| 9 | text | [a group's footer under its card] | a rule the group is bound by |

## Steps

1. The person scans the list and taps a row. A row with a chevron opens its screen; a row of an option list chooses and goes back.
2. The person comes back. The row they opened is still marked as the current one.

## Sizes, states and gestures

- One line 48, two lines 64, three lines 88, top-aligned. The text starts 16px from the edge or the card's edge; a hairline parts rows, inset to the text.
- Plain: edge to edge on the screen's colour, and inside a sheet over the page. Grouped: cards 16px from the screen's edges, radius 10, a heading 32 tall over each, a footer 8 under, 24 before the next heading.
- A dimmed row gives its reason as its second line, unless its label already says why. An act row is text in the accent; a destructive row is red.
- A group with nothing in it holds one row that says so ("No section selected.", a lane's "No keywords yet."), its sentence in the secondary ink, wrapping (`.phone-item--none`).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 7 | the current row keeps its mark while its screen is not showing (the document last open, on the project's screen) | the phone design reopens where the writer left off; Apple's highlight is for the path taken, this is the same mark kept across a return | the phone design's §1.4 and §3.4 (ADR 0247) |
| 8 | Projects [the count] | the Library's list header, shown with "Shared with me" while the writer is signed in: the desk's section label and its count (`LibraryPage.tsx`) | the phone design's §4.1 |
| 8 | Projects | the list's name to a screen reader, the desk's section label | ADR 0039 |
| 2 | · | the dot between a line's facts ("YouTube video · 3 documents · just now"), drawn and not read: a row's lines are its name, so a screen reader hears the facts as words, never "dot" (`shared/PathSeparator.tsx`) | the phone design's Part 0 (ADR 0247 P2G) |

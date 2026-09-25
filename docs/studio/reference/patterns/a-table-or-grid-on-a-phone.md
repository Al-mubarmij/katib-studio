# A table or grid on a phone

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent) for every surface that is a table on the desk: the shot list (`deliverables/DeliverablesView.tsx:472-600`, `deliverables.css:190-201`), the pronunciation list (`DeliverablesView.tsx:1300-1390`, `deliverables.css:318-329`), the email sequence's two columns (`sequence/sequence.css:86-93`), and ADR 0239's proposed running order (I-1) and production board (I-2). The desk's tables are unchanged (ADR 0110, AC-0.1). Journeys: `../journeys/a-videos-production-surfaces-on-a-phone.md`, `../journeys/a-campaigns-surfaces-on-a-phone.md`. Draft for the main session._

- **Pattern:** A set of records with several fields each, on a screen too narrow for the fields side by side: a list of the records, each row showing the one or two values that identify it, and a row that opens the record with every field labelled, stepped through with previous and next.
- **Sources:** all read on 2026-09-25. **Apple Numbers' form is the primary product**: a first-party phone and tablet form over a table, one record at a time, in step with the table, with previous and next. Excel's Cards View and Airtable's record view are the cross-checks; NN/g's mobile tables article is the guidance, and Apple's HIG and Material 3 the platforms. **Where they differ:** NN/g names five patterns and ties each to a job, including a fixed first column with sideways scroll; Apple's HIG gives no sideways-scrolling table for iPhone or iPad, and Material 3 no data table at all. The record follows the platforms (no sideways scroll) and NN/g's own rule for the case where the job is one record at a time ("if users need to see data, but don't need to compare it"). Where the job is comparing, the record keeps the compared values in the row.
  - Apple, Numbers User Guide for iPhone, "Enter data using forms": https://support.apple.com/guide/numbers-iphone/enter-data-using-forms-tan66fd732f9/ios, and the iPad page at the same slug under `numbers-ipad` ("each row of your table is shown as a record, and each column corresponds with a field"; Add Sheet, "New Form"; "Form Setup"; previous and next buttons; an add button; a delete button; "Go To Source Table"; "You can create a form for an existing table if the table doesn't include any merged cells").
  - Microsoft 365 Blog, "Cards View in Excel now generally available on mobile": https://techcommunity.microsoft.com/blog/microsoft_365blog/cards-view-in-excel-now-generally-available-on-mobile/1266783 ("the data from each row of the spreadsheet"; "columns often span beyond the limits of a screen and as you scroll to view the data…it can be difficult to keep track of which row you are viewing"; "tap on the Card View icon in the bottom left corner of the screen").
  - Airtable Support, "Mobile interfaces in Airtable": https://support.airtable.com/articles/2483653332-mobile-interfaces-in-airtable (Grid, List, Record overview on iOS and Android; "full screen record detail pages will not load on iPads", opened "as a sidesheet experience instead").
  - Nielsen Norman Group, "Mobile Tables: Comparisons and Other Data Tables": https://www.nngroup.com/articles/mobile-tables/ ("You must first create a usable table for a large screen before translating it to a small one."; sticky column headers; a fixed first column; columns the person picks; accordions; detail after narrowing, "if users need to see data, but don't need to compare it").
  - Apple HIG, "Lists and tables": https://developer.apple.com/design/human-interface-guidelines/lists-and-tables ("the row-based format is especially well suited to making text easy to scan and read"; "an ellipsis in the middle of text"; column sorting and resizing on macOS only; a list of options highlights a row "only briefly" before a checkmark).
  - Material Design 3, "Lists": https://m3.material.io/components/lists/overview ("Use lists to help people find a specific item and act on it"; "Keep items short and easy to scan"; items "either 56dp, 72dp, or 88dp"; "If a list is 88dp or larger, or contains three or more lines of text, elements are top-aligned"). Material 2's data table: "iOS not available".
  - For a board read as a list: Linear's phone app ships a list and no board (a search summary, secondary; its changelog speaks of "mobile lists"); Trello moves a card by dragging it to the next list or by "Move Card" from its menu (secondary); `../mobile-instruments-evidence-2026-09-25/tables-and-boards.md`.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | [the record's identifying value] | The row's title: the value a person finds the record by (M3: "help people find a specific item"). |
| 2 | text | [one or two more values] | The row's second and third lines, top-aligned when there are three (M3). |
| 3 | text | [a state] | The row's trailing value, short (HIG: "succinct … to minimize truncation"). |
| 4 | other control | — | A tap on the row opens the record (NN/g's detail; Numbers' form; Airtable's record overview; Excel's card). |
| 5 | field | [field label] | In the record: each field labelled, full width, one under another (Numbers: "each column corresponds with a field"). |
| 6 | button | — (previous) | Shows the record before (Numbers). |
| 7 | button | — (next) | Shows the record after (Numbers). |
| 8 | button | — (add) | Adds a record, a row in the table (Numbers). |
| 9 | button | — (delete) | Removes the shown record (Numbers). |
| 10 | button | Go To Source Table | Returns from the form to the table (Numbers). |
| 11 | other control | — | A group heading over the rows of one kind (the HIG's grouped list; NN/g's accordions for grouped data). |
| 12 | menu item | Move Card | On a board read as a list: moves an item to another group, chosen from a list (Trello). |

States: the record and the table are the same data, "in step" (Numbers); an edit in one is an edit in the other. On a tablet at regular width the table itself, where it fits (Numbers and Airtable keep the grid on the tablet).

Not in the record, because the platforms give none: a table that scrolls sideways on a phone (the HIG has none for iPhone or iPad; Material 3 has no table); sorting by a column header on a phone (the HIG's sort is macOS's).

## Steps

1. The person opens the list. Each record is a row with its identifying value, one or two more lines, and its state at the trailing edge.
2. They tap a row. The record opens, every field labelled, with previous and next.
3. They change a field, then tap next. The next record shows.
4. They go back. The list shows, with the changed row.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1, 2, 3 (shot list) | the passage; its Start and End; its Visual; its Delivery mark trailing | The shot list's own columns and words (`DeliverablesView.tsx:475-484`); the passage identifies a shot | ADR 0025; ADR 0089 |
| 11 (shot list) | the section's heading over its shots | The desk's table groups shots under each section (`dl-shot-group__head`) | ADR 0025 |
| 5 (shot list) | Delivery · Visual · Footage type · Source · Notes, the desk's labels, and the passage and times read-only at the top | The desk's fields and words; the passage and times are derived, not typed | ADR 0025; ADR 0089 |
| 6, 7 | Previous shot · Next shot; Previous term · Next term | The studio's own step words (the desk's "Previous section"/"Next section" pair) with the record's noun; the Numbers buttons are icons | ADR 0039 |
| 8, 9 | Add a term (the pronunciation list's desk words); Remove, as the desk's rows say | The desk's words | `DeliverablesView.tsx:1290-1300`; ADR 0039 |
| 10 | not shown | The list is the table's phone form; Back returns to it (Pass A's navigation stack) | Material list-detail |
| 1, 2 (pronunciation) | the term; "Say it like" on the second line | The desk's fields (Term · Say it like · Transliteration · IPA · Variant); a reader finds a term by itself and its respelling | ADR 0073 |
| 1, 2 (email sequence) | not this record | The sequence is already a list; at compact width its row's two fields stack, the gap over the reason | ADR 0205 |
| 1, 2, 3 (running order, I-1) | the item's title; its front time, its length and its back time on the second line | ADR 0239 I-1's three values; no rundown product documents a phone view (`../mobile-instruments-evidence-2026-09-25/tables-and-boards.md` Q4) | ADR 0239, proposed |
| 11, 12 (production board, I-2) | a group per stage, from the type's own words; a piece's stage changed from its row's menu, which pushes the list of stages with the current one checked | ADR 0239 I-2: "a list with a stage column, not a card kanban"; Trello's "Move Card"; the HIG's option list | ADR 0239, proposed |
| comparing | Translations keep source above target, not a record form | NN/g: when the job is comparing, keep the comparison | the record |
| on the desk | the row that opens its record is asked for on the desk too | The desk has no way to step shot by shot today | open point for the main session |
| Arabic | each field keeps its own direction (`autoDir`); in an Arabic interface previous and next flip | the HIG, "Right to left": "next or previous buttons that let people access items in an ordered list need to flip in the RTL context" | CHARTER principle 7; the owner's D11 |

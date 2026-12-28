# A table read and filtered

_A pattern record (ADR 0237), written from `TEMPLATE.md` for a spreadsheet somebody sent (unit C9-3, ADR 0259 point 4). Provenance: Opus 5.6 · subagent · 2026-12-28._

- **Pattern:** a person is sent a spreadsheet and reads it: its headings stay in view, each column is narrowed to the values they pick, a press on a heading puts the rows in order, and the table always says how many rows of how many it shows. On a phone the same rows are a list, and each opens whole.
- **Sources:** all read through a fetch tool on 2026-12-28.
  - Apple, Numbers User Guide for Mac, "Filter data", https://support.apple.com/guide/numbers/filter-data-tan28bd63a8a/mac. **The primary**: Quick Filter is a list of a column's own values with a checkbox each.
  - Google Docs Editors Help, "Sort & filter your data", https://support.google.com/docs/answer/3540681: "Filter by values", with a search box over the list; and a filter somebody who may only view can use for themself, "a temporary filter view that only you can use", which "only applies to your view".
  - Microsoft Support, "Filter data in a range or table", https://support.microsoft.com/en-us/office/filter-data-in-a-range-or-table-7fbe34f4-8382-431d-942e-41e9a88f6a96: "(Blanks)" is the value for empty cells, listed only where the column has one; "Clear Filter" takes a column's filter off.
  - W3C, ARIA Authoring Practices, "Sortable Table Example", https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/: the heading holds a button, `aria-sort` is on the one heading that sorts. With the grid pattern of the same guide: one stop for Tab, and the arrows go from cell to cell.
  - The table on a phone is `a-table-or-grid-on-a-phone.md`: Numbers' form, one record at a time, with previous and next; its words are recorded there.
  - **Where they differ:** Numbers' and Sheets' filters both belong to the file, so somebody else's filter changes what you see, and Sheets gives a viewer a separate, temporary one. This record follows the temporary one for everybody: the studio never changes a file a client sent. Sheets starts with every value ticked; the record follows the lists where nothing is ticked at first and one tick keeps that value, since the first act here is "only the one-star ones".
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | [the column's heading] | A pop-up for one column, in a line over the table that stays. It opens that column's values. |
| 2 | other control | [a value] | A checkbox. Ticked, its rows are kept; with none ticked, every row is. |
| 3 | text | [number] | How many rows a value has. |
| 4 | field | Search | Finds a value in a long list. |
| 5 | button | Clear | Takes every tick in the column away. |
| 6 | text | [number] of [number] rows | How many are shown of how many there are. |
| 7 | button | [the column's heading] | The heading itself sorts: up, then down, then the order the file has. An arrow and `aria-sort` say which. |
| 8 | menu item | Sort ascending | Puts the rows in this column's order. The word is a table's usual one; the pages read do not show a menu of it. |
| 9 | menu item | Sort descending | The other way. |
| 10 | text | [a cell's words] | Words that can be selected, and so linked, marked and inserted, as any source's. |
| 11 | other control | Sheet | Which of a workbook's sheets is shown. |

## Steps

1. The person adds the file. Its page opens on the table.
2. They press a column's pop-up, and tick the values they want. The table behind changes at each tick, and the number of rows with it.
3. They press a heading. The rows are put in order; a second press turns the order, a third gives the file's own back.
4. They select words in a cell. The acts on a source's words stand beside them.
5. They come back from a link or from Find. The row is in view with its words lit; a filter that hid it is let go.
6. On a phone they tap a row, read it whole, and go to the next one shown.

## Sizes, states and gestures

- The filter and the order are kept while the studio is open on that device, and nowhere else. Nobody else sees them, and somebody who may only comment has them.
- The first row that fills most of the columns is the headings. What stands over it, a title or a date, stands over the table.
- Each column runs the way its own words do. A table whose headings are Arabic begins at the right.
- A value nobody filled in is "(Blanks)" and stands last. Values that are all numbers are in the order of numbers, in either kind of figures.
- A screen reader is told how many rows and columns there are though only the near ones are drawn. Enter on a cell takes its words in hand.
- A file that cannot be read says so in one line under its name and stays a material: it opens and downloads from its ⋮.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Filter | The accessible name of the line of pop-ups. | ADR 0259 point 4 |
| 1 | [the column's heading]: [values] | The values kept, on the pop-up itself, as the approved drawing 01 has them. | ADR 0259 point 4 |
| 1 | Filter and sort | On a phone both are one press in the row over the list, and one sheet: there is no heading to press there. | ADR 0259 point 4; `a-table-or-grid-on-a-phone.md` |
| 1 | Column [letter] | A column nobody gave a heading, by its letter in the file. | ADR 0259 point 4 |
| 2 | (Blanks) | Excel's word for the cells nothing is in. | ADR 0259 point 4 |
| 4 | Find | The studio's one word for looking through what is on the screen. | ADR 0039 |
| 6 | [number] rows | Nothing is filtered. | ADR 0259 point 4 |
| 6 | [number] row | One row. | ADR 0259 point 4 |
| 6 | [number] of [number] | On a phone's row, which one of those shown it is. | ADR 0259 point 4 |
| 7 | Ascending | On a phone, the column's row in Filter and sort says its order. | ADR 0259 point 4 |
| 7 | Descending | The same, the other way. | ADR 0259 point 4 |
| 10 | · [value] | On a phone, a row's second line: its other values, with a dot between two of them. | `a-table-or-grid-on-a-phone.md` element 2 |
| 10 | Previous row | On a phone, the row before, of those shown. | `a-table-or-grid-on-a-phone.md` element 6 |
| 10 | Next row | The row after. | `a-table-or-grid-on-a-phone.md` element 7 |
| — | This file has a password. | A workbook that opens only with one. | ADR 0259 point 4 |
| — | This file could not be read. | It is damaged, or is not what its name says. | ADR 0259 point 4 |
| — | This table is over [number] rows, [number] columns or [number] MB of text. | It is past what the studio reads as a table. | ADR 0259 point 4 |

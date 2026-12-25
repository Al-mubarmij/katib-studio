# An outline with columns

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-27 for the desk's Outline (ADR 0250, roadmap row 56): `apps/studio/src/pages/editor/OutlineView.tsx`, its column list and preference in `outlineColumns.ts`, the View ▸ Outline columns rows in `app/commands.ts`, and the header's right-click in `EditorPage.tsx`. The facts on Scrivener, Final Draft and Highland are the grounding's (`../skim-and-coverage-merge-grounding-2026-09-27.md` §2, read 2026-09-27, with screenshots); the table markup is the W3C's._

- **Pattern:** Every part of a piece of writing as one row of a table, a column per fact about it, in place of the page. The writer picks the columns, moves and sizes them, sorts by one without changing the writing's own order, narrows the rows with a filter, and clicks a row to go to that part of the writing.
- **Sources:** all read on 2026-09-27. Scrivener's manual gives the table in the editor's place, the columns, their list, moving, sizing and the sort that leaves the order alone; Final Draft's knowledge base gives the filter, the column that cannot move, and the row that takes the writer to the scene; Highland's gives the same row click in a list; the W3C's sortable table gives the markup. **Where they differ:** Scrivener replaces the editor pane, Final Draft floats a panel beside the script, Highland docks a list; the record follows Scrivener, because the studio's lenses already replace the page (ADR 0031). Scrivener has no filter and Final Draft's is typed; the record keeps Final Draft's filter in the form the phone's Outline gives it (the phone design's §6.10).
  - Literature & Latte, Scrivener 3 manual (Mac), §8.3 "The Outliner", pp. 180–185: https://www.literatureandlatte.com/docs/Scrivener_Manual-Mac.pdf. Opened from `View ▸ Outline` or ⌘3, it replaces the editor pane. "The default configuration will show the title and synopsis in the main column on the left and some common metadata in additional columns" (p. 180). Columns are chosen from the header row's right-click or `View ▸ Outliner Options` (p. 181). "Drag and drop the column header to the desired location" (p. 181); the divider between two headers is dragged to size a column. A header click sorts ascending, a second descending, a third turns sorting off, and "it will not impact the underlying order of the items in the Binder" (§8.3.6, p. 184). The column list includes Keywords and Word Count (§8.3.4). The Windows manual, §8.3, pp. 150–151, is the same.
  - Final Draft, "How do I use the Navigator 2.0 in Final Draft 13?": https://kb.finaldraft.com/hc/en-us/articles/27788910080020, and "How do I manage tabs and columns in the Navigator?": https://kb.finaldraft.com/hc/en-us/articles/27842744738964. "Any column except Order can be moved by dragging it to a new location." "The arrow in the column header indicates the sort order." A Filter field narrows the rows; clearing it shows them all. "The highlighted row in the Navigator corresponds to the currently-selected scene in the active script."
  - Highland 2 knowledge base, "Navigator": https://highland-kb.quoteunquoteapps.com/kb/sidebar/navigator. A row selected in the Navigator takes the script to that element.
  - W3C WAI-ARIA Authoring Practices, "Sortable Table Example": https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/. "The header text of sortable columns is wrapped in a `button` element." "`aria-sort` attribute is set on the column header of the currently sorted column"; "A value of "`ascending`" indicates the data cells in the column are sorted in ascending order." The direction marks are removed from the accessibility tree. Keyboard: "all their keyboard functionality is provided by browsers."
- **Date:** 2026-09-27

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Outline | View ▸ Outline turns the table on in the editor's place and off again (Scrivener). |
| 2 | other control | — | The table: a row per part, in the writing's own order, a column per fact (Scrivener). |
| 3 | other control | Title | The first column. It cannot be removed (Scrivener) or moved (Final Draft's Order). |
| 4 | other control | Keywords | A column of each part's keywords (Scrivener). |
| 5 | menu item | — | The column list: a tick per column, from the header row's right-click and from the View menu (Scrivener, `View ▸ Outliner Options`). |
| 6 | other control | — | A column header dragged along the row moves its column (Scrivener; Final Draft). |
| 7 | other control | — | The divider between two headers dragged sizes the column (Scrivener; Final Draft). |
| 8 | button | — | A header clicked sorts by its column: ascending, then descending, then not at all; the writing's order does not change (Scrivener). The header's text is a button and the sorted header carries `aria-sort` (W3C); an arrow in it shows the direction (Final Draft), hidden from the accessibility tree (W3C). |
| 9 | field | Filter | Narrows the rows; cleared, every row shows again (Final Draft). |
| 10 | other control | — | A row clicked takes the writer to that part of the writing (Final Draft; Highland). |

States: sorted by one column, or by none; filtered, or showing every row.

## Steps

1. The writer chooses View ▸ Outline. The table stands where the page was, one row per part, the first row ready for the keyboard.
2. They right-click a column's header, or open View ▸ Outline columns, and tick a column. It joins the row, and stays the next time.
3. They drag a header to a new place, or the divider after it to a new width. Both are kept.
4. They click a header. The rows sort by it; a second click reverses them, a third puts the page's order back. The writing itself does not move.
5. They pick a filter. Only the matching rows show; All sections shows them all.
6. They click a row, or reach it with the arrow keys and press Enter. The table closes and the caret is at the start of that part of the writing.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 5 | Outline columns | Scrivener's "Outliner Options" names a view the studio calls the Outline, and the studio writes menu names in sentence case. | ADR 0250 |
| 3 | Opening line | The first sentence of a section, or its first 14 words: the part the old Skim lens showed, standing in for Scrivener's synopsis, which a studio section does not have. | ADR 0250 |
| 3 | Words | Scrivener's "Word Count"; the studio's Inspector already names the same fact "Words". | ADR 0250 |
| 3 | Runtime | How long a section runs when spoken, the Inspector's own word and figure; drawn only for a format that is spoken. | ADR 0250 |
| 3 | Source | The materials a section is linked to: the fact the old Coverage lens showed. | ADR 0250 |
| 9 | All sections | The filter is a choice of three, not a typed field: the phone's Outline's own words (the phone design's §6.10). | ADR 0250 |
| 9 | Linked to a source | As above. | ADR 0250 |
| 9 | No source linked | As above; also the Source cell of a section with no link, in the faint ink of an empty state, never a warning colour (ADR 0004). | ADR 0250 |
| 2 | [length] · [linked] of [total] sections linked to a source | The line over the table: the format's own length figure first (the phone design's Part 2, decision 3), then how many sections rest on a source, stated and never scored. | ADR 0250 |
| 2 | [length] · [linked] of [total] section linked to a source | The same line for a page of one section. | ADR 0250 |
| 7 | Resize [column] | The divider is a window splitter (`the-window-splitter.md`), and a splitter has a name. | ADR 0250 |
| 3 | empty | The Opening line cell of a section with no words, as the old Skim lens wrote it. | ADR 0250 |
| 3 | ≈ [minutes] | A Runtime cell: an estimate, marked as one, as the Inspector marks it. In a podcast it is the part's length to the second, without the sign once one is typed, and a part with none has an empty cell (`a-planned-length.md`). | ADR 0250, ADR 0238 |
| 2 | This page has no sections yet. | The empty state; no source documents one. | ADR 0250 |
| 6 | Move column left | A way to move a column without dragging (WCAG 2.2, 2.5.7), from the header's right-click. | ADR 0250 |
| 6 | Move column right | As above. | ADR 0250 |
| 6 | The Title column stays first. | Why Move column left is greyed on the column after Title, and both moves on Title (every greyed row says why, C-041, `disabledSaysWhy.test.ts`). | ADR 0250 |
| 6 | This column is already last. | Why Move column right is greyed on the last column, as above. | ADR 0250 |
| 5 | The Title column is always shown. | Why the Title row of the column list is ticked and greyed (Scrivener's mandatory Title column). | ADR 0250 |
| 5 | This format has no runtime. | Why the Runtime row is greyed for a format that is not spoken. | ADR 0250 |
| 5 | This format does not use keywords. | Why the Keywords row is greyed for a format without the lane. | ADR 0250 |

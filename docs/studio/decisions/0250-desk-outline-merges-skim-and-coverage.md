# ADR 0250 — The Outline: Skim and Coverage as one table with columns

- **Status:** Accepted (2026-09-27). Supersedes in part every ADR that set up the Skim or the Coverage lens, or named Skim as a board: 0013, 0031, 0048, 0137, 0169, 0188, 0202, 0206, 0207, 0210, 0212, 0214, 0216 and 0242. Each one's Status says so.
- **Date:** 2026-09-27
- **Numbering:** 0250, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Authority:** the owner's "merge", 2026-09-27 (roadmap row 56, W-A2), and the main session's brief for the unit, which set the ten points below.
- **Evidence:** the grounding, `reference/skim-and-coverage-merge-grounding-2026-09-27.md` (Scrivener's Outliner on Mac, Windows and iOS, Final Draft's Navigator, Highland's Navigator, with screenshots); the pattern record, `reference/patterns/an-outline-with-columns.md`; the phone design's §6.10 and Part 2, decision 3.

## Context

- Two lenses showed facts about each section. Skim showed the role, the title, the opening line and the words. Coverage showed the title and the sources behind it, or "No source linked", with a count. Both replaced the page, both listed every section in order, and a click on either took the writer to the section.
- That is one list shown twice. Scrivener's Outliner and Final Draft's Navigator show such facts as the columns of one table, which the writer arranges.
- The phone design already folds both lenses into one Outline (§6.10, ADR 0247).

## Decision

1. **One view, the Outline, in place of Skim and Coverage.** It opens from View ▸ Outline, the view rail's Outline button (the phone's Outline glyph), the command palette, and ⌘⇧K, which was Skim's. Coverage had no shortcut. Help names the Outline. No menu, button, command or Help page names Skim or Coverage as a lens.
2. **It takes the editor pane's place, at the pane's full width,** as Scrivener's Outliner does. It is a read lens: opening it closes the others, and closing it brings the page back (ADR 0031).
3. **The columns.** Shown at first: Title, with the role's word before it where the title does not say it; Opening line, the first sentence or first 14 words, or "empty"; Words; Source, the linked materials or "No source linked". Hidden at first: Runtime, drawn only for a spoken format, with the Inspector's figure; and Keywords, drawn only for a format with the lane. There is no Promise column (A17). Title is always shown and always first. The Opening line takes whatever width the others leave; without it, the last column does.
4. **The writer arranges the columns, as in Scrivener.** They are chosen from View ▸ Outline columns and from a column header's right-click. Dragging a header moves its column; dragging the divider after it sets its width. The right-click also has Move column left and Move column right, so a column moves without a drag (WCAG 2.5.7). The layout is one preference for the whole studio, kept in this browser beside the dock widths. A header click sorts by that column, ascending, then descending, then not at all. The sort lasts the session and never changes the page's order.
5. **A row takes the writer to its section.** A click anywhere on a row closes the Outline and puts the caret at the start of that section. The Outline opens with the keyboard on its first row. The arrow keys, Home and End move between rows, and Enter goes. It is a table with a button in each header and `aria-sort` on the sorted one (the W3C's sortable table).
6. **A filter, in the phone's words:** All sections · Linked to a source · No source linked. The whole list is the default. The filter has no colour and no count. The comment in `lineage.ts` that argued against a filtered list now says this.
7. **The line over the table** starts with the format's own length figure, then gives "N of M sections linked to a source". The figure is one function, `formatLengthFigure` in `@katib/core`, next to the status bar's `formatTickerReadout`, so the phone's Outline uses the same one.
8. **Arabic.** The writer's words (titles, opening lines, source titles, keywords) sit in `<Bidi>` and keep their direction. The chrome stays as it is (ADR 0243).
9. **Nothing is dropped.** Every fact either lens showed is a column. The Findings check named Coverage keeps its name; it reports empty and short sections, which is a different fact. The format data `preview.skim` is now `preview.outline`.
10. **The desk only.** The phone's Outline is unit P2A. Until it lands, the table reads as a list under 840 pixels wide.

## Consequences

- Built: `OutlineView.tsx`, `outlineColumns.ts`, `outlineArrange.ts` and `outline.css`; `SkimView.tsx`, `CoverageView.tsx` and their styles are gone, and the source chip's one rule is `sourceLinks.css`. The Outline is fetched with the read lenses (ADR 0188), with the moving and sizing of columns; only the column list and its View menu rows load at the start. The chunk measured 14.16 kB, so its row in `.size-limit.json` moves from 13 to 15.6 kB by ADR 0129's ten-per-cent method.
- Checked in a real browser: `e2e/outline.spec.ts`, in Chromium, Firefox and WebKit, in an English and an Arabic project.
- Set aside, each as the pattern record says: editing a title in its cell (Scrivener's double-click; here a row is read-only and the page is where the writing changes), nested rows (a studio section has no children), and the captions both lenses carried above their lists. The faint title Coverage gave a section with no source is gone too: its Source cell says so, and the rest of the row reads as any other.

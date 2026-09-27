# Skim and Coverage merge into one columned overview — grounding (A2, roadmap row 56)

**Provenance:** Claude Sonnet 5 · main session · 2026-09-27.

**Scope.** This is grounding only — no ADR, no code, no commit. It answers the open question
[A2](../open-questions/A-waiting-on-the-owner.md) the owner ruled on 2026-09-27 ("merge"; see
`LOG.md`, 2026-09-27 ruling line) and feeds the ADR and build that follow it (roadmap row 56,
`W-A2`). Screenshots are in
[`skim-and-coverage-merge-grounding-2026-09-27/`](skim-and-coverage-merge-grounding-2026-09-27/),
one folder of the same name as this file.

---

## 1. The studio today — Skim and Coverage, file:line facts

### 1.1 SkimView — what it shows, per section

`apps/studio/src/pages/editor/SkimView.tsx`. Header comment (SkimView.tsx:6–20): a read-only
overview that "collapses every section to just its SHAPE" — a derived view over the one
continuous page (ADR 0003), never a mode that gates editing. Per row (SkimView.tsx:82–123):

1. **Role/scene marker** (SkimView.tsx:86, 98–102) — `roleLabel(section.role, format, language)`,
   the same shared function `CoverageView.tsx` and the Navigator's role-note both use
   (`InspectorTab.tsx:206–211`).
2. **Title** (SkimView.tsx:85, 103–105) — `section.title || 'Untitled section'`.
3. **Opening-line excerpt** (SkimView.tsx:35–43, 107–114) — the first sentence or first 14 words
   of `section.body`, computed locally; shown only when the section has words, else the literal
   word "empty" in muted ink.
4. **Word count** (SkimView.tsx:83, 115–119) — `countWords(section.body)` from `@katib/core`, as
   `"{n} word(s)"`, shown only when words exist.

No status, no sources, no runtime, no promises, no keywords. Rows are real `<button>`s
(SkimView.tsx:88), `onClick={() => onPick(section.id)}` (SkimView.tsx:93). Flat
`sections.map(...)` (SkimView.tsx:82) — no grouping, no sort, no filter beyond the whole-lens
empty state (SkimView.tsx:76–78): **"Nothing to skim yet — this page has no sections."**
`SkimView.test.tsx:25–38` corroborates only the role-marker behaviour.

### 1.2 CoverageView — what it shows, per section

`apps/studio/src/pages/editor/CoverageView.tsx`. Header comment (CoverageView.tsx:8–29): "which
parts of the piece rest on a source, and which don't" — the display half of the Material↔Section
link (ADR 0008), refusing "a percentage, a ratio dressed up as a grade, or a colour verdict"
(ADR 0004) — an unlinked section is drawn in the same muted ink an empty state uses, never a
warning colour (confirmed again in `coverage.css`'s own header comment, quoted below).

Data source: `coverageForDocument(activeDocument)`, `packages/core/src/lineage.ts:207–236`. Per
row (CoverageView.tsx:79–114):

1. **Title** (CoverageView.tsx:80, 101–103).
2. **Role marker** (CoverageView.tsx:81–85, 100) — shown only when it differs from the title
   text, the same rule the manuscript heading itself follows.
3. **Sources** (CoverageView.tsx:86, 105–110) — linked material titles joined with `" · "`, or,
   if `!entry.linked`, **"No source linked"** in a muted `.is-bare` span.

Header summary line (CoverageView.tsx:63–68): **"{linked} of {total} section(s) linked to a
source"** — the studio's own precedent for shown-of-total phrasing, cited by ADR 0079. Caption
(CoverageView.tsx:69–71): "Which parts rest on a source, and which don't — presence, not a
verdict." No word count, no runtime, no status, no keywords, no promises, no inline editing.
Same flat `coverage.sections.map(...)` (CoverageView.tsx:79), same click shape
(CoverageView.tsx:97), same empty state (CoverageView.tsx:55–57): **"Nothing to cover yet — this
page has no sections."**

`coverage.css`'s own header comment (lines 15–17): "A section that rests on nothing is drawn in
the SAME faint ink an empty state uses — never a warning colour, never a dot (ADR 0004): the
lens reports presence, it does not pass a verdict." Both lenses today are **single-column flex
stacks**, not tables: `.ed-cov { display: flex; flex-direction: column }` (coverage.css:33–36),
each row `display: flex; flex-direction: column` (coverage.css:52–68) — full-width rows in "the
manuscript's own column" (coverage.css:31), i.e. constrained to prose reading width, not the
editor pane's full width. Neither lens lays out side-by-side columns today.

### 1.3 Where each opens, and how a writer gets to one

- Both are lazy-loaded behind one module boundary, `readLenses.ts:1–19` (ADR 0188): fetched only
  on first press, in one shared chunk, `readLenses-*.js`, **10.02 kB** (ADR 0188 table, line 94).
- Mounted in `ProseCanvas.tsx:1222–1227` inside one shared `<Suspense>`, fed
  `activeDocument.sections` in manuscript order (ProseCanvas.tsx:457).
- Lens state lives in `EditorPage.tsx`: `skimLens`/`coverageLens` (2006, 2010),
  `transitionReadLens` (2023–2034, "THE one transition seam" — setting one lens clears every
  other lens), `pressReadLens` (2058–2068, "GO-THERE FROM ANYWHERE", ADR 0137 — pressing a lens
  while a project view is up clears the view and applies the lens in one press).
- Status-bar ("the view rail", ADR 0137) declarations, `EditorPage.tsx:5603, 5611`: Skim uses
  `EyeIcon`, Coverage uses `LinkIcon`.
- Cluster order on the bar, confirmed by `ViewRail.integration.test.tsx:259–274`'s
  `CLUSTER_ORDER`: **Focus, Skim, Shorts, Coverage, Teleprompter, Preview, Side by side, Brief,
  Packaging, Deliverables, Materials, Shelf, Properties.**
- The View menu and the ⌘K palette run the identical command bridge
  (`toggleSkimLens`/`toggleCoverageLens`, `EditorPage.tsx:5341, 5343`) — "the menu route lands
  identically" (`ViewRail.integration.test.tsx:239–247`).

### 1.4 What a click does

Identical in both lenses: `onPick(section.id)` → `pickSection` (`ProseCanvas.tsx:1078–1091`),
which closes every read lens, then `requestAnimationFrame(() => focusSection(id))`. Comment,
ProseCanvas.tsx:1078–1080: "Picking a row out of a read lens means: leave the lens and take me to
that section. The editor is still mounted underneath (the lens only hides it), so the caret can
be placed straight away." The manuscript is **"HIDDEN, not unmounted, while a read lens is up"**
(ProseCanvas.tsx:1207) — it keeps the writer's cursor and undo history. `focusSection` places a
ProseMirror caret at the section's start and smooth-scrolls it into view
(`useProseCanvas.ts:669–689`). No other click behaviour exists in either lens today — no inline
edit, no secondary action, no drag.

### 1.5 Nesting, grouping, sorting — none, today

`Section` (`packages/core/src/document.ts:132–152`) is a **flat record**: no `parentId`, no
"part" field of any kind. `StudioDocument.sections` is one flat array. Both lenses iterate it
unsorted, in manuscript order. The Navigator's own "Sections" branch is the same shape:
`projectTreeModel.ts:606–654` puts every section at one flat depth-3 level under one depth-2
"Sections" branch — **no parts-containing-sections nesting exists anywhere in the codebase
today.** The Navigator's rows are LOCATOR rows (`ProjectTree.tsx:45–50`, jump-and-pulse, not
"open"), and they alone carry `reorder: { group, id }` (`projectTreeModel.ts:651`) for
drag-to-reorder — a capability neither Skim nor Coverage has.

### 1.6 What else reads the same per-section data

`InspectorTab.tsx` (2,230 lines), scoped to **one selected section**, holds facts neither lens
shows: exact passage-level source links (`SourcesGroup`, 372–, finer-grained than Coverage's
coarse material-id links), **Runtime** (2175–2177, spoken formats only), **Promises**
(`PromisesGroup`, 1083–, gated on `format.timelineLanes.includes('promises')`), Keywords/Threads
(`ThreadsGroup`, 311), Takes, Held beats, Handoff notes. **Status is document-level only** —
there is no per-section status field on `Section` anywhere in the codebase
(`InspectorTab.tsx:2208–2220` renders it inside the "Document" card, not "Section"). This matters
for §2/§3 below: Scrivener's Label and Status columns have **no equivalent field to draw from** in
this document model.

### 1.7 The governing ADRs

ADR 0003 (non-modal page; a lens is "a derived view... never a replacement"), ADR 0004 (no fake
scores; Coverage's whole refusal to filter or colour is this ADR), ADR 0008 (Coverage is the
paired complement to the Material↔Section link), ADR 0013 (enumerates the ≤10 centre lenses,
including Skim and Coverage, but "merely enumerates" — never argues two vs. one), ADR 0031 (lens
vs. companion-pane, not lens vs. lens), ADR 0137 (the view rail, go-there-from-anywhere), ADR
0188 (the shared lazy chunk), ADR 0242 point 3 (the role marker is the one shared mark across
"the Skim, Coverage and Reels lenses" — precedent-checked against Final Draft, Highland 2,
Scrivener, Ulysses and Google Docs, none of which draws a rule mark before a heading).

### 1.8 This merge was already proposed once, and never actioned

`docs/studio/reference/roadmap-archive-2026-08.md:112` (2026-08-20, unsequenced): Skim and
Coverage are "the same SHAPE twice... not subsets of one another." **No ADR ever weighed "one
columned overview" against "two fixed lenses" and chose the latter** — Skim shipped alone
(`bd903ab`), Coverage arrived the same day (`2fe5be4`) as ADR 0008's complement, neither compared
to the other. The 2026-08-20 note already named the precedent: "Scrivener's Outliner is ONE
surface with selectable columns (Label, Status, Section Type, Keywords, word count, 20+ metadata
options... toggled from the column-header menu or View ▸ Outliner Options). VS Code's Outline is
fixed and single-purpose; Ulysses and Obsidian have no column overview at all." That note carried
no citation and no Final Draft/Highland comparison — §2 below re-grounds it with real sources and
screenshots, and extends it to the two other named tools the owner asked for this time.

---

## 2. Research — columned overviews beside the page, real products

`docs/studio/research/INDEX.md` was read first; its existing entry,
[`outline-and-overview-views.md`](../../research/outline-and-overview-views.md), grounded only
*Skim* (not Coverage) against Scrivener's Outliner/Corkboard and Docs/Word's Outline view, at
headline depth, with **no provenance line** (it predates ADR 0159). This section supersedes it
for the columned-overview question; that entry still stands for "derived read-only click-to-jump
overview is a real convention," which is not in question here.

### 2.1 Scrivener's Outliner — Mac

**Primary source: the official Scrivener 3 Mac manual**, §8.3 "The Outliner," pp. 180–185,
fetched from `literatureandlatte.com/docs/Scrivener_Manual-Mac.pdf` and read in full (this is the
authoritative source; a "Getting to Know Scrivener's Outliner" article and an L&L blog post
corroborate it — both cited below where they add screenshots the manual doesn't). Checked
2026-09-27.

- **How it opens.** The rightmost button of the toolbar's three-way "Group Mode" segmented
  control (Scrivenings / Corkboard / Outliner), or `View ▸ Outline`, or ⌘3. It **replaces the
  editor pane's content** for the selected container — not a separate window, not a sidebar. The
  Binder (left) and Inspector (right) stay exactly where they are. Clicking the already-active
  mode button turns it off, back to plain text (manual §4.2.3, p. 38). Screenshot:
  [`scrivener-outliner-with-synopsis.png`](skim-and-coverage-merge-grounding-2026-09-27/scrivener-outliner-with-synopsis.png).
- **Default columns.** "The default configuration will show the title and synopsis in the main
  column on the left and some common metadata in additional columns" (manual p. 180). The
  Title column is mandatory and cannot be removed; it is labelled "Title and Synopsis" once
  the Synopsis sub-option is checked.
- **Choosing columns.** Click the small chevron above the scrollbar, right-click the column
  header row, or `View ▸ Outliner Options` (manual §8.3.3, p. 181). Column settings are saved
  **per editor split** — a writer can run two different outlines side by side. Full list (manual
  §8.3.4, pp. 182–183): Title (and Synopsis / with Icons / with Numbers), **Label, Status,
  Section Type, Keywords** (as text or as colour chips), Created/Modified Date, Word Count,
  Character Count, Total Word Count, Total Character Count (folders sum their descendants —
  "a folder with 250 in it, and containing five text items with 1,000 words each, would display
  5,250"), Include in Compile, Target, Target Type, Progress, Total Target, Total Progress,
  Center Content, then any custom metadata field, added via a "Custom Columns…" button that opens
  Project Settings. Screenshot of the exact picker menu:
  [`scrivener-outliner-3.png`](skim-and-coverage-merge-grounding-2026-09-27/scrivener-outliner-3.png).
- **Reordering and resizing.** "Drag and drop the column header to the desired location" to
  reorder; drag the faint divider between two headers to resize, double-click a divider to
  auto-fit the column to its left (manual p. 181).
- **Sorting.** Click a column header: first click ascending, second descending, third turns
  sorting off. **This is session-only and view-only** — "it will not impact the underlying order
  of the items in the Binder" (manual §8.3.6, p. 184). To sort *permanently*, select the rows and
  either drag them back into their folder (their visible sorted order becomes the drop order) or
  use `Documents ▸ Move To`.
- **Click / double-click.** A row selects it (the Inspector shows its Synopsis); Title and
  Synopsis text is edited by **double-clicking**, or by pressing Esc, moving between the two
  fields with arrow keys, Return to exit. Checkbox columns (e.g. "Include in Compile") toggle on
  a click; Option-click toggles every *visible* checkbox at once (row disclosure-hidden rows are
  skipped). Label/Status/Section Type are dropdown menus per row; to bulk-edit several rows'
  metadata, select them and right-click for the contextual menu (manual §8.3.2, p. 181).
- **Nested rows.** Yes — Outliner mode shows "all of the descendants of the selected document…
  in a tabular format," and folders (Scrivener's "Parts") nest documents (Scrivener's
  "Sections") exactly as the Binder does, with the same disclosure triangles, collapsible per
  row (manual §8.3.1, p. 180). Real screenshot, Binder tree alongside the nested Outliner rows:
  [`scrivener-outliner-4.png`](skim-and-coverage-merge-grounding-2026-09-27/scrivener-outliner-4.png).
- **Fixed row height.** An optional list-like mode (like iOS Mail) where every row is one fixed
  height instead of growing to fit its Synopsis (manual §8.3.8, p. 185) — useful for scanning a
  long outline at a glance.
- **Empty state.** Not documented in the manual or either secondary source; not screenshotted.
- **How it sits beside the page.** It does not — it *replaces* the page for the selected
  container. A writer toggles back to Scrivenings/plain text to write; the two are alternate
  states of the same editor pane, not simultaneous.

### 2.2 Scrivener's Outliner — Windows

Same primary source read for the Windows build (`Scrivener_Manual-Win.pdf`, §8.3, pp. 150–151).
**Confirmed identical to Mac** in every particular above — same column list, same "drag the
header row" reorder, same "drag the divider" resize, same session-only header-click sort, same
double-click-to-edit-Title-and-Synopsis rule (keys differ: F2/Esc instead of Esc, Enter instead
of Return, Alt instead of Option for the bulk-checkbox click). A third-party web search snippet
had claimed Windows still shows Title and Synopsis as two separate columns, "like Scrivener 1.0
for Mac" — **this is checked against the current official manual and found stale**: the current
Scrivener 3 Windows manual's own §8.3.4 shows the identical combined "Title and Synopsis" option
tree as Mac's. The manual is the authoritative source here, not the web snippet. Checked
2026-09-27.

### 2.3 Scrivener — iOS

**No separate "Outliner mode" exists on iOS.** Source:
[Scrivener iOS: Outliner](https://www.literatureandlatte.com/blog/scrivener-ios-outliner) (L&L
blog, 2016 — the binder-as-outliner architecture it describes has not changed since; a 2026
search confirms only that iOS since gained Dynamic Type support in "the projects list, binder and
outliner," not a new outline view). Checked 2026-09-27; real screenshots saved, dated at the
source.

- **How it opens.** The Binder (the sidebar) *is* the outliner — there is no separate mode to
  enter. `Project Settings` (the footer gear icon) exposes binder options: **Show Labels, Tint
  Rows with Label Colors, Show Status, Shows Synopses** — each a toggle, not a column.
  Screenshot: [`scrivener-ios-binder-options.png`](skim-and-coverage-merge-grounding-2026-09-27/scrivener-ios-binder-options.png).
- **No columns, no table.** It is one nested list. With every option on, a row shows: the title
  (tinted by its label colour if that option is on), the status word in parens after the title
  (e.g. "(Revised Draft)"), and the synopsis as wrapped body text beneath — **one stacked block
  per row, not cells in a grid.** Real screenshot of a populated outline:
  [`scrivener-ios-outliner.png`](skim-and-coverage-merge-grounding-2026-09-27/scrivener-ios-outliner.png).
- **Compact vs. Expanded.** A project-level choice: Compact caps a synopsis at 3–4 lines;
  Expanded shows it in full, in larger type, and on iPad widens the whole sidebar to "nearly half
  the screen." If a document has no synopsis, its opening words print instead — the same
  fallback Skim's opening-line excerpt already performs today.
  Screenshot of the folder-nesting mechanic:
  [`scrivener-ios-outline-folders.png`](skim-and-coverage-merge-grounding-2026-09-27/scrivener-ios-outline-folders.png).
- **Nested rows.** Yes, identical concept to Mac/Windows (folders hold documents, disclosure
  chevrons expand/collapse), but drilled down one screen-width at a time rather than shown all at
  once, "the convention" the blog names explicitly for iOS list navigation.
- **Sorting.** Not offered; a plain hand-ordered list, matching the Binder's own order.
- **Editing in place.** Tap opens the document in the editor; tap-and-hold opens the Inspector,
  where title, synopsis, label and status are all edited — **not inline in the row itself.**
- **Reordering.** An explicit "Edit" mode in the Binder's nav bar reveals a drag handle per row;
  a separate "move mode" swaps the footer to Up/Down and Indent/Dedent buttons — the single-tap,
  non-drag way to reorder (the same WCAG 2.5.7 concern the phone's own Outline cites for its
  Move up/Move down).
- **Verdict.** iOS trades Mac/Windows's real spreadsheet-of-columns for one column of
  progressively-revealed facts inside a single title+synopsis block — the same trade the
  studio's own phone design already made for its Outline (§6.10; confirmed in §3.9 below).

### 2.4 Final Draft's Navigator 2.0

Source: Final Draft's own knowledge base, read live —
[How do I use the Navigator 2.0 in Final Draft 13?](https://kb.finaldraft.com/hc/en-us/articles/27788910080020)
and
[How do I manage tabs and columns in the Navigator?](https://kb.finaldraft.com/hc/en-us/articles/27842744738964)
— both official, current (Final Draft 13). Checked 2026-09-27; real screenshots saved (small —
these are the KB's own annotated crops, not full-window captures, so they are lower resolution
than the Scrivener ones).

- **How it opens.** Opens by default the first time Final Draft 13 launches. `Tools ▸ Show/Hide
  Navigator`, or a toolbar button. **It is a separate floating panel, not embedded in the script
  window** — described in third-party training material (LinkedIn Learning) as "four tools in
  one panel that floats apart from your main window." Four tabs: Scenes, ScriptNotes,
  Characters, Tags — plus any number of further custom Script/Characters/ScriptNote tables a
  writer creates and names.
- **Default columns.** The Scenes tab opens on **Order, Page, Script** — Order is a fixed,
  immovable column (see below); Script shows the scene heading text and works "like a table of
  contents," including acts, sequences and outline structure paragraphs, not only scene headings.
  Screenshot of the exact default header row and toolbar:
  [`finaldraft-navigator-scenes-table.jpg`](skim-and-coverage-merge-grounding-2026-09-27/finaldraft-navigator-scenes-table.jpg).
- **Choosing columns.** A Column-picker icon at the table's upper right opens a checkbox menu of
  every available field (scene length, characters present, locations, times of day, tags, custom
  fields...).
- **Reordering and resizing.** "Any column except Order can be moved by dragging it to a new
  location." Any column, including Order, can be widened/narrowed by dragging its border; hovering
  a too-narrow cell pops up its full text.
- **Sorting.** Click any column header: first click ascending, second descending — "the arrow in
  the column header indicates the sort order," identical mechanic to Scrivener's, and, like
  Scrivener, this is a *view* operation, never silently reordering the actual script.
- **Filtering.** A live **Filter** field per tab — type "ext.", a location, a time of day, a
  character name, or a word from an action line, and rows narrow as you type; clear it to see
  everything again. Screenshot of the filter/toolbar icon row:
  [`finaldraft-navigator-filter.jpg`](skim-and-coverage-merge-grounding-2026-09-27/finaldraft-navigator-filter.jpg).
- **Click behaviour.** "The highlighted row in the Navigator corresponds to the currently-selected
  scene in the active script" — selecting a row in either direction (script → Navigator or
  Navigator → script) keeps the two in sync; clicking a row scrolls/selects that scene in the
  script window beside it.
- **Nested rows.** The Script column is described as showing "all the structure paragraphs...
  including acts, sequences, scene headings, and your outline" — i.e. Final Draft's own outline
  concepts (acts, sequences) can appear as rows alongside scenes, but the KB text does not
  describe true parent/child indentation the way Scrivener's folders do; this reads as a flat
  table whose rows can themselves be structural markers, not a tree.
- **Editing in a cell.** Not described as cell-editable prose; a ScriptNote's own properties can
  be edited from its tab, and Characters' statistics columns can be shown/hidden and sorted, but
  the Scenes table itself is a navigation/reporting surface, not a rename-in-place grid.
- **Empty state.** Not documented in the KB articles read.
- **Exporting.** Every tab can export its currently-visible columns as CSV, and the Characters
  tab can drive full Reports (FDX/RTF/PDF).
- **How it sits beside the page.** Floating, separate from the script window — the opposite of
  Scrivener's "replaces the editor pane" and the studio's own "hides the manuscript underneath."

### 2.5 Highland 2's Navigator

Sources: Highland 2's own official knowledge base —
[Navigator](https://highland-kb.quoteunquoteapps.com/kb/sidebar/navigator) (current, help text
only, no populated screenshot in the article itself) — and a third-party walkthrough,
[How To Use Highland 2's Navigator](https://web.archive.org/web/20231128232416/https://www.belalampert.com/2022/01/how-to-use-highland-2s-navigator/),
read via the Wayback Machine (the live site's certificate has expired); **that page's own
screenshots did not survive the archive capture, so its facts below are help-text-only, not
screenshot-verified.** Checked 2026-09-27.

- **How it opens.** The leftmost icon at the top of the left sidebar, or ⌘1 / `View ▸ Show/Hide
  Navigator`. It sits **docked in a resizable sidebar beside the script**, not a floating window
  and not a full-pane replacement — drag the sidebar/editor border to widen it.
- **No columns, no table.** A plain nested list, one line per element: scene headings, and
  optionally sections (Fountain's `#`/`##` markers, shown with a vertical guide line per nesting
  level), synopses (Fountain's `=` marker), notes, images, links, included files, markers.
- **Choosing what shows.** An "eye" icon at the sidebar's foot opens a menu to show/hide each
  element type independently (scene headings, sections, synopses, notes, …) — closer to Coverage's
  and Skim's own single-purpose-toggle model than to Scrivener's per-column checklist, since there
  are no columns to arrange, only element *kinds* to include.
- **Nested rows.** Yes — a `#` section gets one indent guide, `##` a second, purely from the
  writer's own Fountain markup; there is no separate "Part" object, the nesting is inferred from
  the text itself.
- **Sorting.** Not offered.
- **Filtering.** A live text filter field, same live-narrowing behaviour as Final Draft's.
- **Click behaviour.** Selecting a row jumps the script to that element — "select it in the
  navigator and Highland will take us there," the identical wording used for Scrivener and Final
  Draft, and the studio's own existing Skim/Coverage click.
- **Editing in a cell.** None — the Navigator only reflects what's typed in the script; there is
  nothing to edit in the sidebar itself.
- **Reordering.** The KB text says sections can be reordered "by dragging them" in the Navigator.
- **Export.** "Export outline to a new document" — a button at the Navigator's lower right turns
  its *currently visible* elements into a new plain-text document (so a filtered Navigator, e.g.
  synopses-only, exports just that).
- **Empty state.** Not documented in either source.
- **How it sits beside the page.** Docked sidebar, resizable, always beside the script (Highland
  works in Preview mode too, per its own "Pro tip").

### 2.6 Convergence, across all five

| Question | Scrivener (Mac/Win) | Scrivener (iOS) | Final Draft Navigator | Highland 2 Navigator |
|---|---|---|---|---|
| Sits beside the page, or replaces it? | **Replaces** the editor pane | Drills the Binder itself | **Floats**, separate window | **Docked sidebar**, resizable |
| Real columns (spreadsheet)? | Yes, 20+, opt-in | No — one stacked block | Yes, opt-in via picker | No — a plain list |
| Column reorder / resize | Drag header / drag divider | n/a | Drag header / drag border | n/a |
| Sort | Click header, session-only | None | Click header, session-only | None |
| Filter (live text) | None (Project Search is separate) | None | Yes, per tab | Yes |
| Nested rows | Yes (folders/documents) | Yes (same, drilled) | Rows can be structural, not a true tree | Yes, from `#`/`##` in the text |
| Edit in the row/cell | Yes, double-click Title/Synopsis | No — via the Inspector | No — navigation/report only | No — read-only reflection |
| Click a row | Selects; stays in Outliner | Opens the document | Selects/syncs the script | Jumps the script, closes nothing |
| Reorder rows | Drag back into folder, or Move To | Explicit Edit/move mode | Not documented | Drag |
| Export | — (compile is separate) | — | CSV of visible columns | Visible elements → new document |

**The one convergent fact across every tool grounded, including the studio's own two lenses
today:** selecting/clicking a row always takes the writer to that content — never stays inert,
never opens a second editor. Where the tools diverge sharpest is *whether the overview is a real
multi-column table at all* (Scrivener Mac/Win, Final Draft) *or a single richer list* (Scrivener
iOS, Highland) — which tracks screen width and input model, not writing-tool maturity: every
"real table" example is a wide desktop app with a mouse; every "single list" example is either a
touch surface (iOS) or a sidebar too narrow for columns (Highland, docked beside a full page).

---

## 3. The design — the studio's own

### 3.1 Columns: what Skim's and Coverage's facts become

Nothing either lens shows today is invented or dropped — every fact becomes a column or part of
the title line, and the same four are **on by default**, because a merge that hid something either
lens shows by default without an ADR would be exactly the half-drop the owner has ruled against
before:

| Studio fact today | Source | Merged column | Default |
|---|---|---|---|
| Role marker | Skim + Coverage (shared `roleLabel`) | Stays inline before the title, as today — not its own column (matches ADR 0242 point 3's shared mark rule; no tool grounded gives role/section-type its own column when the studio already marks it in the title) | always shown when it differs from the title |
| Title | Skim + Coverage | Title (mandatory, like every tool grounded) | on |
| Opening-line excerpt | Skim | Opening line | on |
| Word count | Skim | Words | on |
| Source(s) / "No source linked" | Coverage | Source | on |

**What Scrivener offers that this studio has nothing to draw from:** Label and Status are
per-document fields in Scrivener; the studio's `Section` has neither (§1.6) — Status is
document-level only. **These are not added as columns.** Copying the column *form* without the
studio having the underlying field would be inventing data, the opposite of grounding.

**What could be added as genuinely new, opt-in columns**, because the studio already computes
these facts elsewhere per section (Inspector, §1.6) and a column-picker is precisely how every
table-shaped precedent (Scrivener, Final Draft) exposes exactly this kind of optional metadata:

| Optional column | Already computed at | Default | Gate |
|---|---|---|---|
| Runtime | `InspectorTab.tsx:2175–2177` | off | spoken formats only (`isSpokenSurface`) |
| Promise/setup-payoff count | `InspectorTab.tsx:1083–` | off | `format.timelineLanes.includes('promises')` |
| Keywords/threads | `InspectorTab.tsx:311` | off | — |

These three are a recommendation for the ADR to ratify or cut, not a decision made here.

### 3.2 Where it opens; what replaces Skim and Coverage in View and the ViewRail

**One entry replaces two.** The ViewRail's cluster order (§1.3) loses the separate "Skim"
(`EyeIcon`) and "Coverage" (`LinkIcon`) toggles; one **"Outline"** toggle takes the vacated slot —
named to match the phone's own name for the equivalent surface (§3.9), not invented fresh. The
new cluster order: Focus, **Outline**, Shorts, Teleprompter, Preview, Side by side, Brief,
Packaging, Deliverables, Materials, Shelf, Properties. The command bridge collapses
`toggleSkimLens`/`toggleCoverageLens` into one `toggleOutline`; `pressReadLens`/
`transitionReadLens` (§1.3) need no new mechanism — one more lens id in the same seam.

It keeps replacing the editor pane, exactly as Skim and Coverage do today (ADR 0003's "derived
view... never a replacement" already means "replaces the view, not the document") — **this is a
deliberate adaptation of Scrivener's own "replaces the pane" mechanism**, already the studio's own
convention, not a fresh invention and not Final Draft's floating window or Highland's sidebar
(neither fits the studio's docked-panels-around-one-page law, owner principle 13).

**It needs more width than either lens uses today.** Skim and Coverage both render "in the
manuscript's own column" (coverage.css:31) — prose width. A real multi-column table (Title +
Opening line + Words + Source, before any optional column) does not fit prose width legibly; the
merged Outline should use the editor pane's full width, the way Scrivener's Outliner and Final
Draft's Navigator both do. This is a concrete CSS change, not just a data merge, and belongs in
the build, not this grounding.

### 3.3 The clicks

**Single click on a row: unchanged.** Closes the Outline, focuses that section's caret, scrolls it
into view — the exact `pickSection` behaviour both lenses already share (§1.4), and the one
convergent fact across every precedent grounded (§2.6). No tool's difference here (Scrivener stays
in Outliner mode after a click; Final Draft/Highland/the studio's own lenses all leave) argues for
changing the studio's own established behaviour — Scrivener's Outliner is a persistent *mode*, the
studio's lens is a transient *overlay* (ADR 0003); adapting the click to jump-and-close is copying
the *right* precedent for this architecture, not inventing one.

**Column-header click: recommended, new.** Session-only ascending/descending/off sort, matching
Scrivener's and Final Draft's identical three-click cycle — never touches manuscript order,
exactly as Scrivener's manual states outright ("will not impact the underlying order of the items
in the Binder"). This is the one interaction that makes "columns" earn their place over a wider
single-column list (owner principle 11): two of three tools with real columns offer it, the
phone's own Outline does not need it (no tables there), so it is a legitimate desktop-only
addition, not a phone/desk mismatch (§3.9).

### 3.4 Nested rows: none, on either platform, today

Every tool grounded that has folders/parts/sections-in-scripts (Scrivener, Final Draft's
acts/sequences, Highland's `#`/`##`) shows nested rows. **The studio has nothing to nest**
(§1.5) — `Section` is flat, and so is the Navigator's own "Sections" branch. The merged Outline
stays a **flat, single-level table**, exactly matching Skim, Coverage and the Navigator today. This
is not a capability lost in the merge; it was never there. If the studio ever adds a "Part"
grouping above Section, the Outline would nest then — out of scope now, no ADR needed to say so.

### 3.5 Reordering and resizing columns

**Column reorder/resize (drag a header, drag a divider): recommended**, directly from Scrivener's
and Final Draft's identical mechanics (§2.1, §2.4) — a standard grid affordance, not a studio
invention, and column settings should persist the same way Scrivener's do (manual p. 181, "saved
per editor split" — the studio's simpler equivalent is one persisted layout for the Outline,
since the studio has no split-editor concept to key it to).

**Row reorder (drag a row to resequence sections): recommended, and the plumbing already exists.**
Neither Skim nor Coverage reorders today, but two of the tools grounded do it directly in their
overview (Scrivener: drag back into the folder, or Move To; the phone's own Outline: an explicit
Edit mode with drag handles and Move up/Move down, §3.9) — and the studio's own Navigator tree
already carries a `reorder: { group, id }` contract (`projectTreeModel.ts:651`) built for exactly
this. Wiring the merged Outline's rows to the same contract is reuse, not new mechanism.

### 3.6 Editing in a cell: stays read-only

Scrivener lets you double-click Title/Synopsis to rename in place; the studio's own phone Outline
explicitly does not — "A tap closes the sheet and puts that heading at the top of the page" (§6.10)
— read-only, jump-to-edit-in-place, the same model Highland and Final Draft's Navigator use too
(§2.4, §2.5: neither is a rename-in-place grid). **Recommendation: the merged Outline stays
read-only**, matching both the studio's own two lenses today and the phone's already-approved
Outline — copying Scrivener's inline-cell-editing here would be copying a mechanism the studio's
own architecture (jump-and-close, not a persistent mode) and its own phone precedent both argue
against. A section's title is still renamed the way it always has been: on the page, or from the
Navigator.

### 3.7 The empty state

Both lenses' own empty lines ("Nothing to skim yet…", "Nothing to cover yet…") say almost the same
thing in the studio's own established "Nothing to X yet — this page has no sections." shape.
**One line replaces both:** *"Nothing to outline yet — this page has no sections."* No tool
grounded documented its own empty state clearly enough to cite (§2.1, §2.4, §2.5 all say "not
documented") — this stays the studio's own words, following its own convention, not a borrowed one.

### 3.8 Arabic, right to left

The chrome (column headers, the "Outline" rail label, sort-arrow glyphs, the filter's words, the
column-picker) **stays English and left to right today**, unchanged from Skim and Coverage —
CHARTER principle 7: "the chrome is English today and the Arabic interface waits on the owner's
word" (ruling D11). This is a whole-studio rule, not phone-specific; nothing about the merge pulls
it forward.

**The writer's own text inside rows already has its pattern, already used one lens over from this
one.** `CraftTab.tsx` — a per-section listing structurally identical in shape to the merged
Outline's rows — wraps every piece of writer-authored text in `<Bidi>` (`CraftTab.tsx:578, 1042,
1136, 1139, 1150, 1153, 1173, 1176`) so it takes its own direction and alignment regardless of the
row's own English layout, per `packages/ui/src/bidi.tsx`'s own doctrine: "IDs, numbers, URLs and
Latin names inside Arabic text render inside isolates so the bidi algorithm cannot reorder them
into nonsense... EN + AR with real bidi is the studio's sharpest edge (Charter principle 7)." The
merged Outline's Title, Opening-line and Source-title cells reuse `<Bidi>` exactly as CraftTab
does — not a new mechanism, the codebase's own idiom for this exact row shape, one component away.

This matches the phone's own stated rule for the same content (`phone-design.md` Part 10): "Rows
keep the English layout; an Arabic title is right-aligned in its line... words the writer typed
take their own direction and alignment wherever they stand in a list." Desk and phone agree
because both defer to the same CHARTER principle and the same `<Bidi>`/`dir="auto"` mechanism —
the phone document is explicit that this is a whole-studio pattern, not a phone invention.

**The day D11 is pulled** (owner turns the interface itself to Arabic), the phone's Part 10 mirror
rule applies here too: column order mirrors (the Title column moves to the trailing/right edge,
Source to the leading/left), sort-arrow and chevron placement flips, the filter pop-up opens from
the right. Out of scope for this grounding — D11 has not landed.

### 3.9 How this matches the phone's Outline (§6.10) — and where it doesn't, on purpose

The phone's Outline (`phone-design.md` §6.10) already answered several of these same questions for
its own form factor, and the owner has approved it (roadmap row 44, PH). Reading it against this
grounding:

| Question | Phone's Outline (§6.10) | Desk's merged Outline (this doc) | Agreement |
|---|---|---|---|
| Replaces | Skim, Coverage, **Shorts, and the Keywords filter** — four things | **Only Skim and Coverage** — the owner's 2026-09-27 ruling names just these two | **Deliberately narrower on the desk.** Shorts and Teleprompter are "continuous-text lenses, not per-section tables" (roadmap-archive note, §1.8) — they don't belong in a row-per-section table on either platform; the phone folded them in only because a phone has no room for five separate icons, a constraint the desk does not share (owner principle 10: design each form factor whole, never shrink one into the other) |
| Row shape | Marker line, title (2 lines), opening words + length, trailing | Marker + title, opening line, word count | Same four facts, phone compresses to 3 lines, desk gives Words its own column |
| Source-linked, per row | **Not shown per row** — only reachable via the filter ("Linked to a source") | **Shown per row**, a full column, on by default | Deliberate difference: the phone has 3 fixed lines and no room for a fifth fact; the desk has literal column width to spare and Coverage's whole reason for existing is showing this by default. Not a contradiction — matches each surface's own room (owner principle 11: measure what a control costs in the space it has) |
| Filter | "All sections · Marked as a Short · Linked to a source · No source linked · each keyword" | **Recommended, narrower**: "All sections · Linked to a source · No source linked" only — no Shorts/keyword options, since those stay separate desk lenses | Same words where they overlap (reuse the phone's exact wording, not new copy), narrower scope because the desk's merge is narrower |
| Editable in the row | No — "a tap closes the sheet" | No (§3.6) | **Agree** |
| Nested rows | None (flat) | None (flat, §3.4) | **Agree** |
| Sort | Not offered | Recommended, desktop-only (§3.3) | Not a disagreement — sort is a wide-screen, mouse affordance no grounded mobile precedent offers either (Scrivener iOS has none, §2.3) |
| Reorder | Explicit Edit mode, drag handles, Move up/Move down | Recommended, same underlying `reorder` contract (§3.5) | **Agree on the capability**, platform-appropriate mechanism each |
| Empty state | Not specified in §6.10 | "Nothing to outline yet — this page has no sections." (§3.7) | New for the phone doc to adopt too, if it lacks one |
| Head line | Format's own length unit + second figure + target, e.g. "4 min run · 576 words · target 5 min" | **Recommended for the ADR to consider**: the desk keeps something closer to Coverage's existing "{N} of {M} sections linked to a source" head line (already shipped, ADR 0079's cited precedent) — richer than the phone's, since the desk has the width; whether to also fold in the phone's length-unit figure is an open question, not decided here |

**One tension worth flagging for the ADR, not resolved here:** CoverageView's own doc-comment
explicitly argues against "a filtered list of 'problems'" (`lineage.ts:203–206`, quoted in §1.2) —
Coverage's whole design point is showing the *whole* page so "the eye finds the gaps," never a
pre-filtered view of just the gaps. The phone's Outline filter already ships exactly such a filter
("No source linked" as one of its options), owner-approved 2026-09-26. Recommending the same
filter for the desk (above) is consistent with the phone precedent, but the ADR author should read
both sides: a *neutral* filter row (plain words, no colour, no count badge) is not the same thing
as the "verdict" ADR 0004 and Coverage's own comment warn against — but it is a real change to
Coverage's stated philosophy that deserves a sentence in the Decision, not a silent carry-over.

### 3.10 What is dropped: nothing

Every fact either lens shows today survives into the merged Outline, on by default (§3.1). The
only things that go away are the **two separate ViewRail buttons** — replaced by one, which is the
entire point of a merge and not a capability loss (owner principle 17: a control's job must stay
reachable; both lenses' jobs stay reachable, in the same table, one press away). Nothing here cuts
a capability, so nothing here needs the ADR that owner principle 17 would otherwise require for a
drop.

### 3.11 Open questions for the ADR (not decided here)

1. The exact icon glyph for "Outline" on the ViewRail (Scrivener's own Outliner glyph, Final
   Draft's table icon, or a studio-drawn equivalent of the phone's own Outline icon — the phone
   design doc names the icon's *place* but not its *glyph* in the excerpt read for this pass).
2. Whether to add the three optional columns in §3.1 now or leave them for a later row.
3. Whether the desk's filter (§3.9) ships in the same unit as the column merge, or as its own
   follow-on — and how CoverageView's own "no filtered problems list" comment should be revised
   or reconciled in the same commit (the tension named in §3.9).
4. Whether the head line folds in a length-unit figure to match the phone (§3.9's last row), or
   keeps Coverage's existing shown-of-total sentence unchanged.
5. Column-set persistence: one studio-wide layout, or per-document, or per-format — Scrivener's
   own "per editor split" has no clean equivalent here and needs its own decision.

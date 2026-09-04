# Outline / overview read views — grounding for the Skim lens

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P11 (SkimView). Scrivener Outliner/Corkboard, Google Docs Outline view. Checked 2026-08-22.

**Date checked: 2026-08-22.**

**The question.** `SkimView.tsx` collapses every section of the manuscript to just its
shape — heading, an opening-line excerpt, an honest word count — as a read-only,
click-to-jump overview of the whole piece. No precedent was named in the file's own
header. This entry checks it against real word-processor and long-form-writing-tool
outline views.

---

- **Scrivener — Outliner and Corkboard.** Scrivener's two signature overview modes both
  do exactly this: the Outliner shows every document (section) as a row with title,
  synopsis and metadata columns; the Corkboard shows one index card per document with
  title + synopsis text. Both are DERIVED, read-oriented views over the same underlying
  manuscript, and clicking either leaves the view and opens that document for editing —
  the identical "collapse to shape, click to jump back into the full text" behaviour
  SkimView implements. (Literature & Latte's own Scrivener manual documents both modes
  as core navigation views, not editing modes.)
- **Google Docs / Microsoft Word — Outline view / Navigation pane.** Both surface a
  heading-only list of the document (title text per heading, no body), letting a writer
  see the arc of a long document and jump to any heading. A thinner match than
  Scrivener's (no per-item excerpt/word-count), but corroborates the base convention:
  headings-only overview, click to jump, never a second editing surface.
- **Verdict: confirmed.** SkimView's derived, read-only, click-to-jump overview
  (heading + opening line + word count) is a real, well-established convention across
  both dedicated long-form writing tools (Scrivener) and general word processors
  (Docs/Word's Outline view), differing only in which per-item facts are shown — a
  choice already covered by ADR 0004 (no scores; an honest word count is a plain fact,
  not a verdict). Checked 2026-08-22; cite this entry, no reshape needed.

# Honest empty states for a view with no data behind it — grounding for ProjectNodeView

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P11 (ProjectNodeView). The standard empty-state convention. Checked 2026-08-22.

**Date checked: 2026-08-22.**

**The question.** `ProjectNodeView.tsx` is what the middle pane shows when a project's
TYPE declares no pack record for the view being opened (e.g. a project type with no
Packaging destination opening the Packaging node) — a plain card naming the view and
saying honestly why this project has nothing in it, rather than a placeholder or a
generic "not built yet." This is a small, low-risk surface (a text card, no logic), so
per the grounding rules this is a quick-confirm, not a deep dive.

---

- **The general "empty state" convention.** Nielsen Norman Group and Material Design
  both publish the same core rule for a view with nothing to show: explain WHY it is
  empty and, where applicable, what to do about it — never a bare blank space, and never
  a generic error. Material Design 3's own empty-state guidance (already cited once in
  this corpus, `research-materials-and-reference-readers.md`, for the Materials pane's
  icon-only add affordance) generalizes directly here: name the view, state the honest
  reason, offer no dead control.
- **Verdict: confirmed, trivial.** ProjectNodeView's shape — a title, a blurb describing
  what the view is FOR, and a note stating plainly why this project's type has nothing
  in it — matches the general empty-state convention exactly, and is a direct
  application of ADR 0004 (no invented fields, no dead controls) and the "feature
  availability is data per project type" rule this whole file exists to serve. Checked
  2026-08-22; cite this entry, no reshape needed.

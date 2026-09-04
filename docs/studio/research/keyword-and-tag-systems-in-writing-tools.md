# Keyword and tag systems in writing tools — what they are for, where they live, at what grain

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on the owner's "what are they actually... where did you get this idea." The shipped "Keywords" is two things under one name — a per-section tag (`Section.threads`, assigned in the Inspector) and a document-wide FILTER dropdown (the masthead's "burger menu," which is what the owner is actually naming). Scrivener's Keywords panel (per-document, filter/organize) is the closest real match to the underlying model; Ulysses splits assignment/filtering the same way (inspector vs. library); Notion's select properties work at a coarser per-page grain for a different job (status/view-grouping). Two owner options reported, not picked: re-ground the masthead control's framing as a FILTER (keep the model), or cut it per `FR-U173`'s own already-recorded honest gap (no cross-document reach). Checked 2026-08-27.

**Date checked: 2026-08-27 (G17, build-wave grounding).**

**The question, from the owner:** the shipped "Keywords" feature is questioned at the
root — "what are they actually... the keywords concept itself, where did you get this
idea and why did you implement it like that... you have to select them from a burger
menu on top of the script." DISCOVERY: what do real writing tools' tag/keyword systems
actually do, and does the studio's shape match any of them?

## Part A — what shipped, read from the record and the code (2026-08-27)

**Provenance.** `FEATURE-REGISTER.md:62` (`FR-U023`, "Block kinds, statistics, and
highlights") records only that "the per-section **Keywords** rename touches a label and
nothing else" — the feature was RENAMED to "Keywords" from something else, not designed
from a keyword-system study; no ADR found (grepped `docs/studio/decisions/` for
"keyword", "thread", "lane" — no dedicated decision record exists). `FEATURE-REGISTER.md:64`
(`FR-U173`) independently observes the honest gap: "every tool surveyed gives an open
tag a PLACE to go where Katib gives it a toggle" — the register itself already flags
this as unresolved, before this pass.

**What it actually is, from the code.** The underlying field is `Section.threads?:
string[]` (`packages/core/src/document.ts:105-119`), documented in its own comment as
"Named threads this section belongs to — a POV, a motif, a storyline... a plain label
the writer can later 'solo' to read just that lane." Two surfaces:

1. **Assignment** — the Inspector's "Keywords" card (`apps/studio/src/pages/editor/
   InspectorTab.tsx:237-`), a chip list plus a free-text input backed by a datalist of
   the document's existing threads (`toggleSectionThread`, `onSetThreads`) — a real,
   per-SECTION, writer-typed tag assignment UI. This part is NOT the burger menu.
2. **Soloing/filtering** — `ManuscriptMasthead.tsx`'s `LanesMenuDrop`
   (`apps/studio/src/pages/editor/ManuscriptMasthead.tsx:38-`), a dropdown ("Keywords ▾")
   at the top of the canvas listing every keyword the document carries (`documentThreads`,
   `packages/core/src/document.ts:2329-2338`) plus "All," selecting one SOLOS it — DIMS
   every section not carrying that keyword to 20% opacity in place (`is-off-lane`,
   `canvas.css` — a dim, not a hide; this entry first said "hides", corrected 2026-08-29
   by the row-56 implementation pass, which read the actual CSS). This IS the "burger
   menu on top of the script" the owner names.

So the feature is genuinely two different things wearing one name: a per-section TAG
(assignment, in the Inspector) and a document-wide FILTER control (soloing, in the
masthead). The owner's complaint that you "have to select them from a burger menu" is
literally correct for the FILTER half — that dropdown is the only way to solo a lane —
but the tags themselves are assigned in the Inspector, not the dropdown.

## Part B — what real tools' keyword/tag systems are FOR, where they live, and at what grain

- **Scrivener's Keywords** (Literature & Latte's own documentation, corroborated by
  this corpus's `research-materials-and-reference-readers.md` entry, which already
  independently found Ulysses' "Material sheets" as an adjacent precedent). Scrivener
  Keywords are assigned per-DOCUMENT (a Binder item — roughly this studio's own
  "section," since a Scrivener document is typically a scene/chapter-sized unit) through
  a dedicated **Keywords panel/HUD** — a separate floating window, not an inline
  dropdown — where the writer drags a keyword from a project-wide colour-coded list onto
  the current document, or types a new one. **What they're FOR**: FILTERING and
  ORGANIZING — the Binder's own search can filter by keyword, the Corkboard can colour
  index cards by keyword, and Scrivener's "Collections" (a saved search) can be built
  from a keyword query. This is the closest real match to Katib's own "threads" model:
  a per-document/per-section label used to filter and group, not a scored or graded tag.
- **Ulysses' tags/Keywords** — Ulysses ships BOTH a per-sheet "Keywords" field (assigned
  in the sheet's own Notes/Info inspector, similar grain to Scrivener) and inline
  "Notes" as a separate mechanism; the Library's own filter bar can filter sheets by
  keyword. Same shape: assignment lives in an INSPECTOR/side panel, filtering lives in
  the LIBRARY/LIST view — never a single combined dropdown doing both, which is the
  structural difference from Katib's masthead dropdown (which mixes "here is what
  exists" with "filter by it" in one control, correctly for filtering, but the writer
  never actually ASSIGNS a keyword from that dropdown — assignment is Inspector-only,
  confirmed above).
- **Notion's page properties** (select / multi-select) — the closest "modern" analogue.
  A database's Select/Multi-select property is assigned via a dropdown ON the object
  itself (a property row at the top of the page, or a cell in a table/board view), and
  the SAME property drives Notion's board/filter views (grouping by the property value).
  Grain: per-PAGE (Katib's rough equivalent would be per-DOCUMENT, not per-section) —
  Notion has no sub-page tag grain the way Scrivener/Ulysses/Katib tag at the
  scene/section level. **What they're FOR**: status tracking and view-grouping (a
  Kanban board grouped by a Status select property is the single most common real use),
  a materially different job from Scrivener's motif/POV-tracking use.

## Verdict — options for the owner, not pre-picked

**Option 1 — re-ground to Scrivener's own shape (closest real match).** Keep per-section
threads as the underlying model (already correct — Scrivener's own grain matches), but
separate assignment from filtering more clearly than the current masthead dropdown does:
assignment already lives correctly in the Inspector; the fix would be making the
masthead control read unambiguously as a FILTER (a "Filter by keyword" affordance, not
a bare "Keywords" label that could be read as the assignment surface) — a labeling/
framing fix, not a rebuild. This keeps the existing data model and both existing
surfaces, addressing the confusion in the CONTROL's own self-explanation rather than in
the mechanism.

**Option 2 — cut it.** `FR-U173`'s own honest gap (no cross-document reach, "a corpus
memory panel beside the draft," still `candidate`) suggests the feature may be trying to
do a job (cross-document motif tracking) it does not yet do, while doing a smaller job
(local per-document soloing) with more UI than that job needs. If the studio's own
Reels/Shorts marking system (a single boolean flag per section, already shipped and
already the pattern the CLAUDE.md-cited rules favor for simplicity) already covers most
of what a writer actually needs from a lightweight tag, Keywords could be judged
redundant with a simpler mechanism and cut, per the standing "cut with an ADR, never
half-drop" rule.

**Both options are evidenced; neither is picked here** — per the discovery-research
rule, this reports the landscape and the tension (a real precedent exists for the
CURRENT shape, Scrivener's Keywords panel + filterable library; a real gap also exists,
`FR-U173`'s own words, that argues for either fixing the framing or cutting the feature
if it is not earning its complexity) rather than choosing.

Checked 2026-08-27.

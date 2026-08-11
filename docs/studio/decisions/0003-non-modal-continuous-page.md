# 0003 — Non-modal workspace; the Page is one continuous document

**Status:** Accepted (2026-08-12, owner)

## Context
The owner found the current build un-usable and un-familiar: it opens into a single "beat" fragment, edits one small box at a time, has no continuous page, gates panels behind Write/Shape/Preview **modes**, and shows rainbow status dots. The 2026-08-12 audit found the owner had **already solved this** in a ratified spec (`studio-frontend-blueprint.md`, now archived) that said *"there is no mode switching of any kind"* and made the selection-driven Inspector *"the single highest-value surface."* The mode-gated design was a regression introduced by the pivot and never argued for.

## Decision
- **The Page is one continuous, scrollable, editable document.** The whole piece is always viewable/editable as one page. This is the default surface.
- **Structure / beats is an optional, derived view** over that page — a lens, never a replacement, never the entry fragment.
- **Non-modal.** No mode gates a capability. The Inspector, manuscript, and panels are reachable from every layout. (Write/Shape/Preview as *capability-gating modes* are retired; posture may survive only as a layout preset that never hides the manuscript or gates a panel.)
- **Saveable, reversible layouts.** "Defaults are strong, not mandatory."
- **Direct manipulation** (drag-to-reorder, drag-to-dock) is immediate with undo; no Accept/Reject on reversible moves (`DEV-D-031`).

## Consequences
- Restores the owner's own ratified interaction architecture.
- The current `tableread` mode switcher and single-scene editor are refactored toward this (the walking skeleton, ADR 0005, builds the continuous page + non-modal shell first).
- "Add a file", continuous editing, and drag-drop are first-class, not deferred.

## Note on the sketches
The owner's original workspace sketches are strong evidence for **layout/interaction** (continuous doc, drag-to-dock, text-labeled status) but **not for content** — 5 of 6 depict other crafts and use trademarked beats + fake "Energy" sliders that violate the Charter (see ADR 0004). Use them for spatial patterns, not vocabulary.

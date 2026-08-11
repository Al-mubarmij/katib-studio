# 0005 — Build order: walking skeleton → core domain → features by ROI

**Status:** Accepted (2026-08-12, owner)

## Context
The project has a history of building clever differentiators on top of a shell that couldn't do the basics (no way to create a document, no continuous editing, no drag-drop). The owner's directive: start with universal software patterns, then the core intersection of features, then build up, then add features by ROI.

## Decision
Sequence every build this way (named methods in parentheses):

1. **Walking Skeleton / Tracer Bullet** (Cockburn / Pragmatic Programmer). A thin, *real*, end-to-end slice of the universal, non-domain-specific stuff, on **real persistence** (not frozen mock): create a document · open · **edit it as one continuous page** · save · list your documents · reorder by drag-and-drop. This is "adding a file," done properly, and it fixes the usability the owner flagged.
2. **Core domain** (DDD core-first). The shared model every format needs: a document with editable content, structure, versions, export. Solid and boring.
3. **Features by ROI** (value ÷ effort, RICE-style). Format packs, repurposing, research→script lineage, Arabic integrity — layered on the working core, prioritized, never before the core is usable.

## Consequences
- The immediate next build is the walking skeleton (see `../NOW.md`), not another feature.
- "Usable and boring" beats "clever and broken." No differentiator ships until the universal core works.
- Mock data is a scaffold for a single slice, not the persistence model — the skeleton uses real persistence.

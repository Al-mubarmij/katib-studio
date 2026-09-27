# ADR 0013 — The studio workspace architecture (containers, budgets, build order)

**Status:** accepted (owner directive 2026-08-12: "rethink the entire architecture… systematically, no patches, a real studio"). Superseded in part by ADR 0250 (2026-09-27): the Skim and Coverage lenses in its list are now one lens, the Outline.
**Basis:** the owner-commissioned craft audit (`reference/ui-craft-audit-2026-08-12.md`) and its placement map. No prior design choice is owner-locked; the bar is professional studio software (Final Cut / Logic / Scrivener / iA Writer / VS Code conventions).

## Decision — five containers, hard budgets

Every surface, current and future, lives in exactly one of these. Over budget = retire something in the same commit, or a new ADR.

1. **Left dock — Navigator** (≤4 tabs): browsable lists you jump to or drag FROM. What it holds is [ADR 0023](0023-a-project-is-a-workspace-you-open.md) §4 and its 2026-08-17 addendum: one project tree at zero tabs, over stacked sections. The budget of four is untouched.
2. **Centre — Manuscript + Lenses** (0 tabs, ≤10 lenses under View ▸ Lenses): non-destructive ways of seeing/writing the same text (Focus, Skim, Shorts, Coverage, Teleprompter, Preview, Side by side; later Typeset/Bilingual…). The stage carries writing only — no badges, no permanent toggles beyond the lens chips (mirrors of menu state).
3. **Bottom shelf** (≤2 tabs): things positioned ALONG the piece, and jumpable findings lists.
   Tabs now: **Findings** (all writing checks, one filterable list, click-to-jump — VS Code Problems) · **Rhythm** (the strip; grows into Timeline lanes: threads, promises, reels, held beats, curves — Premiere/Logic grammar). Collapsible; View-menu toggle.
4. **Right dock — Properties** (≤3 tabs): properties of the current selection + time.
   Tabs now: **Inspector** (selection-driven; new capabilities arrive as collapsible GROUPS here — Takes, sources, quote cards — never as new tabs) · **History** (versions graph + lock). Craft (Method/Ideate/Memory) joins when built.
5. **Deliverables — a full view** (not a panel, no modal): exports, production packet, repurposing. Arrives with the production-handoff phase.

Cross-cutting law (from the audit, binding): command registry is the single wiring for menu/shortcut/palette/button; one fact one home; menus ≤6; status bar ≤6 slots; fields flat; no overlays over the manuscript; undoable by default; honest labeled values only; internal names never render; container budgets counted in review; rules break only by ADR.

_History — the Navigator paragraph as it read from 2026-08-12 until ADR 0023 retired the four tabs on 2026-08-16, kept here so the record of what was replaced is not lost (rewritten 2026-09-11, ADR 0221 rule 3):_

> 1. **Left dock — Navigator** (≤4 tabs): browsable lists you jump to or drag FROM.
>    Tabs now: **Sections · Materials · Cuts** (Clips joins when reel markers exist). Analog: Scrivener binder / Premiere project panel.

## Build order (systematic, no patches)


1. ✅ System layer: guarded async, typed notices, one reversible delete, selection model, command registry, app-wide menus + accelerators, document undo (waves A/B, committed).
2. **Workspace restructure to the five containers** (this session): Navigator tabs, right dock → Inspector·History, bottom shelf with Findings+Rhythm, menus updated. Kills the 6-tab junk drawer structurally, not cosmetically.
3. **⌘K command palette** on the registry (this session).
4. **Takes + comping on the anchor matcher** (surface brief `surfaces/001-takes.md`) as the first Inspector-group instrument — the one-way door ships with its matcher and its loud re-pin (ADR 0008/0011).
5. **Token/layer enforcement in CI** (stylelint raw-value ban + FSD import boundaries) so the law stops being habit.
6. **The model-backed editor** (ProseMirror/TipTap/Lexical; schema title/heading/paragraph) — the deep fix for "N form fields, not a document": cross-section selection, inline find highlights, real bidi runs, no per-block focus rings. A dedicated multi-step run with verified stages; acceptance test = zero visible regression, then the canvas de-chrome completes (caret-driven focus, no field outlines).
7. Then the instrument layer per the placement map: timeline lanes (threads/promises/reels), production packet as Deliverables, craft drawer, Arabic depth (roadmap Phases 2–4 continue inside these containers).

## Consequences

- Materials and Cuts stop being right-dock tabs (they are drag-FROM lists; this is also what makes drag-to-link possible later).
- Review stops being a tab; checks become Findings entries with jump — 12+ future checks share one home.
- The right dock can hold every planned selection capability without ever growing a tab.
- The mockup's missing fourth region (the shelf) exists, so positional features (rhythm now; threads/promises/reels next) have a home other than "another tab".

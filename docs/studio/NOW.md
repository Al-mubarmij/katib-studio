# NOW — current state & next step

_The single resume pointer. Update this (don't add a new "handoff" doc). Last updated: 2026-08-12._

## Cold-start self-test (a fresh session must answer these before touching code)
1. **What are we building?** A general multi-format writing studio (`product/CHARTER.md`). The Deewan show is a *separate later project* (ADR 0001).
2. **What's authoritative?** `docs/README.md` → `studio/` (product · decisions · architecture · NOW · roadmap). Everything in `_archive/` is history; `reference/` is reference, not authority.
3. **What's the build order?** Walking skeleton → core domain → features by ROI (ADR 0005).
4. **What UI law overrides the old build?** Non-modal; the Page is one continuous editable document; no fake scores/dots (ADR 0003, 0004).
5. **What's the immediate next step?** ↓

## Where things stand
- **Knowledge base restructured (2026-08-12):** the 147-doc jungle is archived; this `studio/` knowledge base is the new source of truth. A 5-agent audit (`reference/audit-2026-08-12.md`) confirmed the "plans lose good ideas" problem and produced the salvage list.
- **Monorepo skeleton BUILT (2026-08-12, ADR 0010) — Phase 0 done.** The standard tree is standing: `apps/studio` (`@katib/studio`) over `packages/core` (`@katib/core` — the ported length/runtime engine + trimmed Format model), `packages/ui` (`@katib/ui` — vendored Warraq tokens + Bidi primitives), and `packages/packs` (`@katib/packs` — formats as data: Long video · Short · Newsletter). **pnpm for the new tool only; the old Deewan app left in place on npm, untouched.** Verified green (typecheck ×4 · core tests ×4 · lint · `vite build`) and rendered/screenshot-observed at `http://localhost:5175`.
- **Walking skeleton BUILT + browser-verified (2026-08-12, ADR 0011) — the core of Phase 1 is DONE.** In `apps/studio`: create a document from any format → open it in the non-modal one-continuous-page editor → edit (live length readout) → **explicit save to IndexedDB (survives reload)** → see it in the library (format tag · plain status label · word count · relative time) → **drag-reorder** sections. Rename inline, delete with undo, crash-backup between saves. The two one-way doors are pinned (ADR 0011): stable ids (re-anchoring matcher scheduled Phase 2) + explicit-save/crash-backup + persistence behind a `DocumentRepository` port. Built via orchestrated subagents; green (typecheck · 28 tests · lint · build) and screenshot-verified end-to-end.
- **Superseded, not deleted:** the pre-restructure `app/src/features/tableread/` stays in place — its good parts were **ported**, its retired parts (modes, mock-only provider, cosmetic scores) were **not**. Nothing is lost.
- **Committed:** `fa5d700` foundation · `f639b17` add/remove section + serif + terracotta · `7230de8` checks + export · `164e23c` search + menu-pattern fix · `0d8f430` menu bar + version history. Working tree clean (except in-progress work).

## Shipped this session (2026-08-12) — function-first + plain (owner working mode: memory `owner-autonomous-subagent-mode`)
Walking skeleton + **add/remove section** · **conventional menu bar** File/Edit/View/Tools (replaced loose invented buttons after owner feedback — memory `owner-familiar-patterns-no-inventing`) · **Export** (.txt/.md, in File menu) · **Review** (deterministic checks: filler/echoes/clichés/filter-words/numbers/weak-opening, Tools menu) · **back-catalogue search** ("said before", library) · **version history** (snapshot on save + restore, File menu). All green (89 tests). Newsreader serif + terracotta accent applied.

**Editor rebuilt into the DOCKED STUDIO WORKSPACE (2026-08-12, commit `3b69400`):** Sections dock (left) · Manuscript (centre, always visible) · a tabbed **Properties** dock (Inspector · Review · Versions) — resizable/collapsible/persisted, modelled on the mockup + the After Effects/Premiere/Final Cut/Scrivener convention (owner directive: map features to the familiar studio panel layout, do NOT build a scrolling page with slide-in overlays). Inspector is context-sensitive. 99 tests green. **THIS is the layout pattern to keep extending — new panels become tabs/docks, never overlays.**

**Find & replace bar PLACED (2026-08-12, commit `39de970`):** the familiar find-bar micro-pattern (browser Ctrl+F / VS Code / Docs) — a compact bar pinned to the manuscript top, opened from Edit ▸ Find and replace or ⌘F. Find row (query · live "N of M" · previous/next · match-case · close) over a Replace row (Replace current · Replace all). Enter=next, Shift+Enter=previous, Escape=close; reopening keeps + selects the last query. Walks every section title AND body in reading order; current match shows as the field's native selection + scrolls into view. Replace reuses `editSection`, so dirty/crash-backup/versions all flow through. Core gained `findMatches()` (ordered positions) with tests. Browser-verified end-to-end.

**Library project-browser treatment (2026-08-12, commit `fe2480d`):** the documents grid gained the familiar sort + filter of a project browser (Finder / Drive / Docs). Sort dropdown (Last updated · Name A–Z · Word count · Format, deterministic tie-breaks) + Drive-style format filter chips (All + one per format, labels from the pack). Choice persists in localStorage; a saved filter for a now-gone format falls back to All. Distinct states: loading · "No documents yet" · "No documents match this filter" · the list. Pure logic in `sortFilter.ts` (14 tests). No scores, status label stays plain (ADR 0004). Browser-verified (all four sorts, filter, empty state, reload persistence).

**Notes tab (2026-08-12, commit `8c10c28`) — SUPERSEDED (see below):** shipped a generic "Notes" bin, which the roadmap Phase-1 item explicitly forbids ("NOT a generic notes bin"). Corrected in `a269738` (Notes → Materials sibling).

**Duplicate ("Make a copy") (2026-08-12, commit `df04727`):** the familiar Finder/Word/Drive action, from two entry points — the Library card (a duplicate icon by Rename/Delete) and the editor File menu (after Rename…). Pure core `duplicateDocument()` regenerates the doc id + every section id, titles it "<name> (copy)", carries over status + notes; provider copies the LAST-SAVED doc and opens the clean copy (same end-state as New). Browser-verified from both entry points.

**COURSE-CORRECTION (2026-08-12) — followed the WRITTEN plan, cut the root cause (memory `owner-follow-the-written-plan`).** The owner called out (10th time) that Claude drifts from the plan / grants mid-plan wishes, and that "pattern" means the ROOT CAUSE not individual cases. Re-anchored to `roadmap.md`. Then, at the owner's "look first" steer, conformed the UI to the endorsed mockup at the pattern level (not case-by-case) and closed the two real Phase-1 items:
- **Field conformance (`11e812d`)** — the root cause both UI audits found: borders were on individual text FIELDS (the "bootstrap" look). Rule enforced: borders on panels/cards, never on fields. Find-bar fields flattened (count + Aa inside the field, VS Code shape); library search flattened + icon-led with the DOUBLED LABEL killed.
- **Materials sibling (`a269738`)** — replaced the wrong Notes bin with the plan's "first-class linked sibling": addressable research items (title · source · body), old notes migrated losslessly, excluded from word count/runtime/export/search.
- **Editor chrome → mockup (`c5cf585`)** — bottom **status bar** (format · save-state · length); **status moved into the Inspector** (editable); toolbar de-cluttered. Explicit-save model (ADR 0011) untouched.
- **Saveable panel layouts (`6bec18f`)** — View ▸ Default / Focus / Save current / Restore saved (AE/Premiere "Workspaces", non-modal). **← closes Phase 1.**

All browser-verified in a clean tab.

## MEGA-BATCH shipped (2026-08-12, "keep going / research-first / parallelize") — Phase 2 substantially built
After the owner pushed hard ("still a simple text editor… research first, then build… parallelize"), a research-first run (three grounded research subagents → design specs/ADR, then parallel builders) delivered, all committed + browser-verified:
- **Research-first design fixes:** the text/typography overhaul (`135207b`) — display serif (Fraunces) + scene-marker headings + tighter leading/measure + flat fields + no repeated labels; **title de-duplicated** (`3a3ebc3`, the #1 complaint — one editable title in the manuscript, toolbar read-only). _(Research: Apple HIG, NN/g, Butterick, iA/Bear/Ulysses, the mockup.)_
- **Production exports** (`f109bc1`) — format-aware Export menu off each Format's `shipPresets`: teleprompter/autocue, inline email-HTML, **Script + sources** (uses the Materials citations); captions shown disabled (need a timing layer). Deferred: SRT/VTT + YouTube chapters (Tier-2, need timing).
- **Projects + `.ktb`** — **ADR 0012** (project container; `.ktb` portable file, JSON now / ZIP when assets land; IndexedDB stays live). Built: the pure **Project + `.ktb` core** (`15118b8`) and **Export/Import project (.ktb)** (`a180a68`) — non-destructive backup/transfer (File System Access + download fallback).
- **THE ONE-WAY DOOR core** (`ad1de45`) — block-anchor model + **re-anchoring matcher** (exact → Dice-similarity → mint; returns a `lost` list = the never-silent re-pin). Pure/tested; **unblocks Takes / Cuts-at-line-level / reel markers / lineage.** Persistence integration ships WITH the first feature that uses it (ADR 0008).
- **Cheap craft tools:** **Rhythm strip** (`4875a61`), **Skim lens** (`bd903ab`), **Focus mode** (`d05c1d9`), **Cuts tray** (`cf40aa7`, section-level "nothing is lost" + restore), **coverage check** (`022463e`), **Threads as lanes** (`78ca28d`, tag sections by POV/motif + solo-to-read). Earlier the session also shipped **Lock Draft + Versions graph** (`743e730`), Find & replace, Library sort/filter, Duplicate.

**Tally now: 262 tests green (core 200 · studio 62); typecheck · lint (0 warnings) · build all pass.** Multiple 3-way parallel subagent batches on strictly disjoint files.

## Immediate next step (do this next)
**281-capability reconciliation DONE (2026-08-12): [`reference/feature-reconciliation-2026-08-12.md`](reference/feature-reconciliation-2026-08-12.md).** `salvage.md` was itself a curated subset of the archive's full 281-capability union and had never been checked against that full list — only against its own summary. Full read-only cross-check of every row: 60 genuinely-missing studio features found and recorded (never to quietly vanish again, same rule as `salvage.md` §5); the 5 sharpest are now scheduled in `roadmap.md` Phase 3. 40 judgment calls listed for when they matter. 69 rows confirmed correctly out of scope (the separate Deewan show, or deliberately dropped for reasons that still hold).

**ADR 0013 EXECUTED (2026-08-12, owner: "no patches, a real studio") — the audit's whole fix plan + the architecture rebuild SHIPPED, commits `7193dc9…e917d14`.** The audit (`reference/ui-craft-audit-2026-08-12.md`) and its governing rules now bind every new surface; ADR 0013 (`decisions/0013-studio-workspace-architecture.md`) is the container law. Landed this run, all browser/test verified:
- **System layer:** guarded async everywhere (a failed save = sticky Retry, never a dead button) · ONE reversible delete app-wide · caret-driven selection (destructive menu items name their target) · typed notices · **command registry** (menus/shortcuts/palette from one table) · app-wide menu bar with real accelerators · **document undo/redo ⌘Z** (per-field coalescing) · menus hover-switch · find bar folds Replace + Escape-closes anywhere.
- **The five-container workspace:** Navigator (Sections · Materials · Cuts) · Manuscript + lenses (menu ⇧⌘F/⇧⌘K = chips) · bottom Shelf ⌘J (**Findings** = all checks, filterable, click-to-jump; **Rhythm** horizontal) · Properties = **Inspector · History** only · canvas de-chromed (no badge, no doubled eyebrows, one placeholder, no field outlines on the stage).
- **Takes + comping** on the anchor matcher (the one-way door, brief `surfaces/001-takes.md`): four-tier re-anchoring on open/save, lost takes LOUD + kept, Inspector Takes group, all one-⌘Z-step. **⌘K command palette** (+ View menu row). **Law in lint:** stylelint raw-color + border-on-fields bans, FSD layer boundaries — enforced, proven to fire.

**SHIPPED since (rounds 3–4, commits `aa6bc31` + `94157a8`):**
- **ProseMirror canvas stages 1–2 (ADR 0014)** behind View ▸ "New editor (preview)": real document schema + id-preserving sync, typing/bidi/placeholders, find as inline decorations, per-section tools as widgets, **caret-driven paragraph Focus**, lens seam, 75+ canvas tests. **Stage 3 (undo unification + incremental sync + rename seam) IN FLIGHT** — then stage 4 = flip default, delete the textarea stack + autoGrow.
- **Reel markers + Clips + Reels lens** (brief 002; ADR 0007/0008 pair complete): mark from Inspector/menu/palette, Clips tab in Navigator, read-the-marked-sequence lens with honest runtime; residue-free `reel` flag in core.
- **Cuts tray lists removed takes** ("Put back" restores as alternate).
- **Projects in the library** (brief 003, ADR 0012 step 1): zero-state invisible, read-time lossless migration, grouped headers/rename/Move-to (undoable), New project…, `.ktb` carries grouping, IndexedDB v2.

**NEXT, in order:**
1. Land canvas stage 3 → then **stage 4: the swap** (preview becomes the only canvas; delete textareas + autoGrow; caret-focus becomes the Focus lens everywhere).
2. **Timeline lanes in the Shelf** (threads/promises/reels as lanes per ADR 0013) → then the **Promise tracker** (setup→payoff arcs + Findings leak-check).
3. **Source→line lineage** (drag a Material onto a line; paste-with-provenance) on the anchor system — block-level anchors become possible once the PM canvas is default.
4. Production packet (Deliverables view), craft drawer, Arabic depth (roadmap Phases 3–4). Two Clocks still needs an owner steer (ADR 0004).

**Note for the owner:** function-first still holds — your ONE look/feel pass is now genuinely worthwhile (the structure underneath is final-shaped). Small follow-up: vendor Fraunces locally (still Google CDN).

**Guardrails:** every new surface needs its brief (`surfaces/`), its container home (ADR 0013 budgets), its pro analog, its complement (ADR 0008) — the lint + the registry make most drift mechanical to catch.

### Design decisions — REVOKED (owner, 2026-08-12, during the UI audit): Newsreader + terracotta are **no longer owner-locked** ("assume no decisions of the owner"). They stay applied until something better is chosen, but they are on trial like everything else — the only bar is the professional-studio bar (audit posture, `reference/ui-craft-audit-2026-08-12.md`).

**Step-2 prep guardrails (from the 2026-08-12 skeleton review — don't drop by omission, ADR 0008):**
- **Enforce the FSD layer rule in lint before feature slices land** (e.g. `eslint-plugin-boundaries` / `import/no-restricted-paths`). Today it's convention-only (README stubs); that's the guardrail that stops the "jungle" regrowing (ADR 0002).
- **Reel/clip markers (ADR 0007's headline "shorts from a long")** are correctly scheduled at roadmap Phase 3, NOT part of the walking skeleton — keep them visible so they're not lost; the core take/cut/anchor model they attach to is decided in this step.

## What comes after the basics (now SCHEDULED, not a vague "later" pile)
See `roadmap.md` — the good salvaged tools are named per phase. Phase 2 pulls the cheap craft tools in early (Skim, rhythm strip, on-demand checks incl. number-check, Promise tracker, Takes, Cuts, Held Beats, Spark, Lock Draft, Spine Drift, Worry Ledger). Phase 3 = reel/clip markers in place (ADR 0007), source→line lineage + coverage, read-aloud preview, optional repurposing, the craft drawer, DOCX round-trip. Phase 4 = Arabic depth + polish. Phase 5 = the separate Show tool. Full catalogue: `reference/salvage.md`.

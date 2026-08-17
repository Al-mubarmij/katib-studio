# Decisions (ADRs)

Architecture Decision Records, after Michael Nygard. The point: **a decision is written once and never silently dropped or rewritten** — the exact failure the 2026-08-12 audit found.

## Rules
- One file per decision: `NNNN-kebab-title.md`, numbered in order, **never renumbered**.
- Each has: **Status · Context · Decision · Consequences**.
- Status ∈ `Proposed | Accepted | Superseded by NNNN | Deprecated`. To change a decision you **add a new ADR that supersedes the old one** and set the old one's status — you do not edit its Decision.
- IDs are namespaced: these are `studio/decisions/NNNN`. Deewan/show decisions are `DEV-D-0xx` in `../../DEVIATIONS.md`. **Never cite a bare `D-0xx`** (they collide across projects).

## Index
- [0001](0001-studio-scope-show-is-separate-later.md) — Studio is the writing tool; the Deewan show becomes a separate project later.
- [0002](0002-monorepo-fsd-structure.md) — Monorepo (pnpm workspaces) + Feature-Sliced Design.
- [0003](0003-non-modal-continuous-page.md) — Non-modal workspace; the Page is one continuous document.
- [0004](0004-no-fake-scores-no-trademarks.md) — No fake metrics, no trademarked frameworks; status is a labeled value.
- [0005](0005-walking-skeleton-build-order.md) — Build order: walking skeleton → core domain → features by ROI.
- [0006](0006-knowledge-base-discipline.md) — Knowledge base: ADR + Diátaxis + archive + stop-rule.
- [0007](0007-formats-are-peers-reels-in-place.md) — Formats are equal starting points; reels are marked in place; repurposing is optional.
- [0008](0008-capabilities-ship-as-pairs.md) — Capabilities ship as complementary pairs; a capability leaves the plan only by ADR (never by omission).
- [0009](0009-katib-studio-vs-deewan.md) — Names: Katib Studio (writing + production handoff) vs Deewan (YouTube intelligence); split by capability.
- [0010](0010-monorepo-skeleton-stood-up.md) — Stand up the pnpm-workspaces monorepo skeleton for Katib Studio (executes 0002); pnpm for the new tool only, Deewan app left in place.
- [0011](0011-document-model-ids-save-persistence.md) — Document model + stable IDs (re-anchoring matcher scheduled Phase 2) + explicit-save/crash-backup + persistence behind a port (IndexedDB now, server later).
- [0012](0012-projects-and-ktb-portable-file.md) — Projects as containers (single doc = project-of-one, non-modal); `.ktb` portable project file (JSON now, ZIP when assets arrive); IndexedDB stays the live store. Additive to 0011.
- [0013](0013-studio-workspace-architecture.md) — Studio workspace containers, budgets, and build order.
- [0014](0014-editor-engine-prosemirror.md) — ProseMirror editor-engine decision and staged migration.
- [0015](0015-honest-proxies.md) — Two Clocks and the tension/Spine Drift signal as honest readings.
- [0016](0016-lifecycle-foundation.md) — Document-owned Project membership, protected lifecycle transitions, complete Duplicate, durable Trash, and recoverable one-Project `.ktb` copies.
- [0017](0017-held-beats-declared-silence.md) — Held Beats as explicit Section-associated declared silence added to speaking/playable runtime for Formats that declare the lane.
- [0018](0018-feature-register-and-planning-continuity.md) — [Feature Register](../FEATURE-REGISTER.md), clear record ownership, and mechanical anti-drift checks.
- [0019](0019-durable-range-comments.md) — Durable document-owned manuscript range comments with deterministic re-anchoring and visible detachment.
- [0020](0020-exact-material-passage-links.md) — Exact document-owned Material-passage ↔ manuscript-range pointers on the durable range substrate.
- [0021](0021-recipient-neutral-production-packet-foundation.md) — Deterministic recipient-neutral packet contracts and stale-source facts, without a speculative first-party recipe.
- [0022](0022-rooms-layer-over-the-workspace.md) — A rooms layer (Plan · Write · Package · Hand off · Ship) ABOVE ADR 0013's containers. **Superseded by 0023** — the room bar is retired for the project tree; the mounted-editor rule and the promise strip carry forward.
- [0023](0023-a-project-is-a-workspace-you-open.md) — A project is a workspace you open and work inside: typed projects as pack data, one left project tree over the Navigator's four tabs, jump-and-pulse locators, File-menu actions. Narrowly supersedes the "library shelf" rule and retires 0022.
- [0024](0024-packaging-the-words-before-the-video.md) — Packaging (title/thumbnail candidates, description + derived chapters/sources + FTC line, tags, pinned comment, mock previews) as DOCUMENT-owned writing on one undo route; destination limits/rules/surfaces as pack data; limits and estimates kept apart; nothing generated, ranked or scored.
- [0025](0025-deliverables-what-the-edit-needs.md) — Deliverables (shot list · on-screen text · quote cards · untimed captions · pronunciation · shorts export · read-only editor handoff) as DOCUMENT-owned records derived from the script; one anchored family for the two on-screen kinds; caption norms/conventions as pack data with no invented timecodes; RFC-4180 + injection-safe + BOM-led CSV.
- [0026](0026-brief-targets-outline-sponsor-and-used-research.md) — The Brief (four optional fields as pack data, the one idea pinned), a DOCUMENT-owned runtime target (`minutes × wpm × 0.85`, the Format's speaking clock, never a gate), the outline saying what each beat IS (a settable section role), a data-declared "Sponsor read" role that no new script starts with (paired with 0024's FTC line), and used-versus-unused research on the existing links (Final Cut's "Unused" filter + row mark) with a source's direct quotation and rights.
- [0027](0027-publish-the-out-nodes-as-one-folder.md) — File ▸ Hand off (renamed from "Publish" on the day it shipped; label-only): the project's OUT nodes as one ZIP with a readable folder and an index-plus-manifest page, the writer's own material listed but held back, cuts and versions never included, all declared as pack data — the FIRST real recipient for 0021's packet engine (a wide `document` input family, folders joined outside the engine, a dependency-free stored-ZIP writer), with ASCII names inside the archive and the writer's own words on the zip itself, and the four export promises kept distinct.
- [0028](0028-a-smooth-page-and-the-marks-ladder.md) — A smooth page (the caret lands in the writing on open; a click on the page is a click on the writing; a new section reveals itself; the selection bar belongs to the writing and answers a selection that reaches too far) and the MARKS LADDER: one declared visual voice per anchored kind in `canvas/marks.css`, the comment tint replacing the browser's wavy error-language, screen-note anchors drawing at all, an explicit priority rule that makes the current find hit win, and View ▸ Marks (All/None + per kind, default on, hiding a mark never touching its record). Also View ▸ Editor width (Standard/Wide/Full), the section title one step down the type ladder, the role marker as the way in to the Inspector's Role select, and bounded Materials note fields.

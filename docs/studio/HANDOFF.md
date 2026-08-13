# Handoff — read this first

Katib Studio is a local-first, multi-format writing studio for English and Arabic. The separate Deewan show/analytics product is later and remains out of scope (ADR 0001).

Read this file and [`NOW.md`](NOW.md) first. The authority is the Charter, ADRs, and roadmap; `reference/` is supporting research/history, not a second plan.

## Non-negotiable working constraints

1. Follow the written roadmap. Do not turn a plausible idea into an unscheduled feature.
2. Research familiar patterns before any design work. Use established writer/studio conventions (for example Word, Scrivener, Premiere, Final Cut, and Apple HIG); do not invent a UI pattern or hardcode format/product configuration.
3. ADR 0013 is the workspace law: Navigator lists, Canvas/Lenses, Inspector for current-selection facts, Shelf for time/sequence instruments, and Deliverables for export. One fact gets one home. Respect the container budgets and use the command registry as the single wiring seam.
4. The canvas is always one continuous editable page and all panels remain reachable; no capability-gating modes or overlays over writing (ADR 0003).
5. Use honest labeled values, not fake scores or color verdicts (ADR 0004). Craft/AI stay pull-only and post-hoc.
6. When a live browser is available, verify behavior in a fresh tab and make a functional check before any owner-led visual pass.

## Verified current state — 2026-08-13

- The monorepo Studio lives in `apps/studio` over `packages/core`, `packages/ui`, and `packages/packs`; packs/configuration are data-driven. The old Deewan `app/` remains separate.
- The owner-approved lifecycle documentation checkpoint is `a9317e1`. The Lifecycle Foundation Gate implementation and this reconciliation are intentionally left uncommitted for owner review. Current files, Git status, and executable tests remain the recovery authority.
- Core local-first writing workflow, project/archive work, Materials, Takes, Cuts, Clips, craft instruments, Two Clocks, Promise, tension, coverage, and the relevant persistence paths are implemented. Their precise scope remains the roadmap and owning ADRs.
- ADR 0014 Stage 4 was accepted at `58519ab`: the canvas is now one ProseMirror document. The old textarea editor and preview switch were removed. Threads are edited in the selected section’s Inspector card; the per-section source-count marker remains in the canvas; Materials still use shared `autoGrow` textareas.
- Stage 3’s accepted undo contract remains in force: ProseMirror keeps granular text history, provider-owned/non-canvas mutations remain in the provider ledger, and each provider step carries a canvas-depth stamp. Keyboard, menu, and palette commands use the registry; browser-native undo/redo is intercepted at ProseMirror’s `beforeinput` boundary and converges directly on provider undo/redo.
- Current lineage is a many-to-many **Material↔Section** record with coverage and cautious paste attribution. It does not yet capture exact source spans or written text ranges.
- ADR 0016 now owns the accepted lifecycle contract. `document.projectId` owns membership; Project document IDs are validated order only. Lifecycle transitions protect visible dirty work; Rename remains metadata-only; Duplicate stays in scope, copies visible working state and attachments with reminted identities, starts fresh History, and records ancestry.
- Ordinary Delete now moves the complete document-owned working record to durable Library Trash. Immediate Undo, reload while trashed, Restore, and permanent erase inside Trash are implemented; Saved Lines remain explicit library-wide copies.
- One `.ktb` now means one selected Project copy. Export substitutes the visible dirty buffer, and Add a Copy validates the aggregate, remints identities, journals rollback state, verifies every written store, and recovers an interrupted or failed import. Whole-Library backup, content export, and Deliverables remain separate promises.
- The thin format-driven Timeline foundation is complete in Shelf ▸ Rhythm. It renders only existing configured lanes—Sections, Threads, Promises, Curves, and Reels—in pack order, uses existing document data and section jumps, and keeps sentence Rhythm reachable. The missing Reels configuration is resolved. It adds no new lane state or craft instrument.
- Concordance and Find/Replace share Arabic-correct normalization for Alef variants, Arabic diacritics, Arabic/Persian/Western digits, and bidi controls. Matches map back to original UTF-16 spans and preserve complete graphemes for highlighting, snippets, and replacement.
- Bounded back-catalogue import accepts TXT and Markdown, applies one chosen project and format to a batch, isolates per-file failures, verifies document persistence, creates the initial History version, and marks every import as having an unknown source trail.
- History can compare exactly two chosen saved versions in a read-only lens. It shows raw section/text additions and deletions with grapheme-safe boundaries; it does not score, summarize, merge, or write to the manuscript or stores.
- Lifecycle acceptance is backed by **417 core tests and 364 Studio tests**, both typechecks, Studio lint, and `git diff --check`. Automated coverage includes clean/dirty transitions, field-level Duplicate, membership/order repair and rejection, Move failures and shared-dependency blocking, two-Project `.ktb` scope, aggregate validation, and failure injection after every import write boundary.
- A fresh-tab persisted walkthrough verified the distinct Project-copy labels, mixed Arabic/English content, keyboard Save, dirty-buffer Duplicate, Delete/Undo, Trash persistence across reload, Restore, permanent erase, and factual live-region notices. It exposed and closed an overlapping Trash-action hit-target defect before acceptance.

## Stop boundary

The bounded Lifecycle Foundation Gate is complete in the uncommitted worktree. Stop here for owner review. No roadmap phase, craft instrument, Archive UI, whole-Library backup, identity-aware archive merge, nested Project, or shared-dependency promotion work is authorized by this run.

## Run and verify

- Studio: `pnpm --filter @katib/studio dev` → `http://localhost:5175`.
- Targeted checks: `pnpm --filter @katib/studio typecheck`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio test`; core: `pnpm --filter @katib/core test`.
- Do not use root `npm install`; Studio uses pnpm. When browser access is available, verify in a fresh tab.

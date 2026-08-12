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

## Verified current state — 2026-08-12

- The monorepo Studio lives in `apps/studio` over `packages/core`, `packages/ui`, and `packages/packs`; packs/configuration are data-driven. The old Deewan `app/` remains separate.
- Core local-first writing workflow, project/archive work, Materials, Takes, Cuts, Clips, craft instruments, Two Clocks, Promise, tension, coverage, and the relevant persistence paths are implemented. Their precise scope remains the roadmap and owning ADRs.
- ADR 0014 Stage 4 was accepted at `58519ab`: the canvas is now one ProseMirror document. The old textarea editor and preview switch were removed. Threads are edited in the selected section’s Inspector card; the per-section source-count marker remains in the canvas; Materials still use shared `autoGrow` textareas.
- Stage 3’s accepted undo contract remains in force: ProseMirror keeps granular text history, provider-owned/non-canvas mutations remain in the provider ledger, and each provider step carries a canvas-depth stamp. Keyboard, menu, and palette commands use the registry; browser-native undo/redo is intercepted at ProseMirror’s `beforeinput` boundary and converges directly on provider undo/redo.
- Current lineage is a many-to-many **Material↔Section** record with coverage and cautious paste attribution. It does not yet capture exact source spans or written text ranges.
- This is automated implementation acceptance; live browser verification is unavailable in the current environment and is not claimed.

## Immediate next step

Continue with the **format-driven Timeline lane foundation** in the existing Shelf. Read `activeFormat.timelineLanes`; do not hardcode format behavior. It is distinct from shipped Thread tags/solo. ADR 0013 names Reels as a lane, while the current `TimelineLane` configuration omits it: record and resolve that planning/configuration gap before adding Reels. Then build Held Beats as the first new lane, followed by Spark, Worry Ledger, the constraint/corset family, and Obvious List. Research the familiar pattern before implementation and confirm the smallest useful slice against ADR 0013.

## Run and verify

- Studio: `pnpm --filter @katib/studio dev` → `http://localhost:5175`.
- Targeted checks: `pnpm --filter @katib/studio typecheck`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio test`; core: `pnpm --filter @katib/core test`.
- Do not use root `npm install`; Studio uses pnpm. When browser access is available, verify in a fresh tab.

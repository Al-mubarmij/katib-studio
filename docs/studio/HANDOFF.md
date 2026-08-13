# Handoff — read this first

Katib Studio is a local-first, multi-format writing studio for English and Arabic. The separate Deewan show/analytics product is later and remains out of scope (ADR 0001).

Read this file, [`NOW.md`](NOW.md), and [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md) first. The Charter and ADRs own product and decisions; the Register owns recovered-capability identity/disposition; the roadmap owns sequence; NOW owns the active stop boundary. `reference/` is supporting provenance/history, not a second plan.

## Non-negotiable working constraints

1. Follow the written roadmap. Do not turn a plausible idea into an unscheduled feature.
2. Research familiar patterns before any design work. Use established writer/studio conventions (for example Word, Scrivener, Premiere, Final Cut, and Apple HIG); do not invent a UI pattern or hardcode format/product configuration.
3. ADR 0013 is the workspace law: Navigator lists, Canvas/Lenses, Inspector for current-selection facts, Shelf for time/sequence instruments, and Deliverables for export. One fact gets one home. Respect the container budgets and use the command registry as the single wiring seam.
4. The canvas is always one continuous editable page and all panels remain reachable; no capability-gating modes or overlays over writing (ADR 0003).
5. Use honest labeled values, not fake scores or color verdicts (ADR 0004). Craft/AI stay pull-only and post-hoc.
6. When a live browser is available, verify behavior in a fresh tab and make a functional check before any owner-led visual pass.

## Verified current state — 2026-08-13

- The monorepo Studio lives in `apps/studio` over `packages/core`, `packages/ui`, and `packages/packs`; packs/configuration are data-driven. The old Deewan `app/` remains separate.
- The accepted Lifecycle Foundation Gate is committed at `8d8f036`, and Held Beats is accepted at `ad94e47`. Current files, Git status, and executable tests remain the recovery authority.
- Core local-first writing workflow, project/archive work, Materials, Takes, Cuts, Clips, craft instruments, Two Clocks, Promise, tension, coverage, and the relevant persistence paths are implemented. Their precise scope remains the roadmap and owning ADRs.
- ADR 0014 Stage 4 was accepted at `58519ab`: the canvas is now one ProseMirror document. The old textarea editor and preview switch were removed. Threads are edited in the selected section’s Inspector card; the per-section source-count marker remains in the canvas; Materials still use shared `autoGrow` textareas.
- Stage 3’s accepted undo contract remains in force: ProseMirror keeps granular text history, provider-owned/non-canvas mutations remain in the provider ledger, and each provider step carries a canvas-depth stamp. Keyboard, menu, and palette commands use the registry; browser-native undo/redo is intercepted at ProseMirror’s `beforeinput` boundary and converges directly on provider undo/redo.
- Current lineage is a many-to-many **Material↔Section** record with coverage and cautious paste attribution. It does not yet capture exact source spans or written text ranges.
- ADR 0016 now owns the accepted lifecycle contract. `document.projectId` owns membership; Project document IDs are validated order only. Lifecycle transitions protect visible dirty work; Rename remains metadata-only; Duplicate stays in scope, copies visible working state and attachments with reminted identities, starts fresh History, and records ancestry.
- Ordinary Delete now moves the complete document-owned working record to durable Library Trash. Immediate Undo, reload while trashed, Restore, and permanent erase inside Trash are implemented; Saved Lines remain explicit library-wide copies.
- One `.ktb` now means one selected Project copy. Export substitutes the visible dirty buffer, and Add a Copy validates the aggregate, remints identities, journals rollback state, verifies every written store, and recovers an interrupted or failed import. Whole-Library backup, content export, and Deliverables remain separate promises.
- Held Beats are shipped as explicit, ordered, Section-associated measured silence for Formats that declare the lane. The Inspector owns add/edit/reorder/remove; Shelf ▸ Rhythm shows factual duration and optional intention; reading/word counts stay unchanged while speaking/playable and marked-reel runtime include exact valid seconds. Beats participate in undo, Save/History/crash restore, Cuts, Duplicate/Trash, `.ktb` remint/validation, and factual manuscript outputs. They are never inferred, scored, inline-anchored, or AI-generated (ADR 0017).
- The format-driven Timeline in Shelf ▸ Rhythm renders configured Sections, Threads, Promises, Held Beats, Curves, and Reels in pack order, using existing data and jump targets while keeping sentence Rhythm reachable.
- Concordance and Find/Replace share Arabic-correct normalization for Alef variants, Arabic diacritics, Arabic/Persian/Western digits, and bidi controls. Matches map back to original UTF-16 spans and preserve complete graphemes for highlighting, snippets, and replacement.
- Bounded back-catalogue import accepts TXT and Markdown, applies one chosen project and format to a batch, isolates per-file failures, verifies document persistence, creates the initial History version, and marks every import as having an unknown source trail.
- History can compare exactly two chosen saved versions in a read-only lens. It shows raw section/text additions and deletions with grapheme-safe boundaries; it does not score, summarize, merge, or write to the manuscript or stores.
- Current acceptance is backed by **423 core tests and 381 Studio tests**, all workspace typechecks, Studio ESLint and Stylelint, the production build, and `git diff --check`. Held Beats coverage includes exact domain operations/runtime, integrity rejection, bidi-safe Inspector/Timeline/notices, undo and restore routes, Cuts/lifecycle identity invariants, `.ktb` remint/validation, output cues, and Long/Newsletter Rhythm render stability. An independent integrity review accepted the bounded contract and recovery paths.
- A fresh-browser persisted walkthrough accepted the Held Beats workflow and reload behavior. It found and closed a Rhythm maximum-update-depth loop, the 640×720 manuscript squeeze, incomplete mutation notices, and responsive visual/focus-order mismatch; the corrected paths passed with factual bidi-safe notices, reachable normal-flow panels, full-width manuscript, and no horizontal document overflow.

## Stop boundary

The bounded Held Beats increment is accepted. Stop here; the combined roadmap row remains open because Spark, Worry Ledger, the constraints/corset family, and Obvious List are unfinished. The accepted next high-ROI sequence is recorded in `FEATURE-REGISTER.md` but is not implementation authorization. Do not begin it, the remaining craft row, Archive UI, whole-Library backup, identity-aware archive merge, nested Project, or shared-dependency promotion work without new authorization.

## Run and verify

- Studio: `pnpm --filter @katib/studio dev` → `http://localhost:5175`.
- Targeted checks: `pnpm --filter @katib/studio typecheck`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio test`; core: `pnpm --filter @katib/core test`.
- Do not use root `npm install`; Studio uses pnpm. When browser access is available, verify in a fresh tab.

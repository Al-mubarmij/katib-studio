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
- Lineage now has two deliberately separate records: coarse many-to-many **Material↔Section** links for Coverage/cautious paste attribution, and exact Material-passage↔manuscript-range pointers for explicit writer-supplied attribution. Neither is fact checking.
- ADR 0016 now owns the accepted lifecycle contract. `document.projectId` owns membership; Project document IDs are validated order only. Lifecycle transitions protect visible dirty work; Rename remains metadata-only; Duplicate stays in scope, copies visible working state and attachments with reminted identities, starts fresh History, and records ancestry.
- Ordinary Delete now moves the complete document-owned working record to durable Library Trash. Immediate Undo, reload while trashed, Restore, and permanent erase inside Trash are implemented; Saved Lines remain explicit library-wide copies.
- One `.ktb` now means one selected Project copy. Export substitutes the visible dirty buffer, and Add a Copy validates the aggregate, remints identities, journals rollback state, verifies every written store, and recovers an interrupted or failed import. Whole-Library backup, content export, and Deliverables remain separate promises.
- Held Beats are shipped as explicit, ordered, Section-associated measured silence for Formats that declare the lane. The Inspector owns add/edit/reorder/remove; Shelf ▸ Rhythm shows factual duration and optional intention; reading/word counts stay unchanged while speaking/playable and marked-reel runtime include exact valid seconds. Beats participate in undo, Save/History/crash restore, Cuts, Duplicate/Trash, `.ktb` remint/validation, and factual manuscript outputs. They are never inferred, scored, inline-anchored, or AI-generated (ADR 0017).
- The format-driven Timeline in Shelf ▸ Rhythm renders configured Sections, Threads, Promises, Held Beats, Curves, and Reels in pack order, using existing data and jump targets while keeping sentence Rhythm reachable.
- Concordance and Find/Replace share Arabic-correct normalization for Alef variants, Arabic diacritics, Arabic/Persian/Western digits, and bidi controls. Matches map back to original UTF-16 spans and preserve complete graphemes for highlighting, snippets, and replacement.
- Bounded back-catalogue import accepts TXT and Markdown, applies one chosen project and format to a batch, isolates per-file failures, verifies document persistence, creates the initial History version, and marks every import as having an unknown source trail.
- History can compare exactly two chosen saved versions in a read-only lens. It shows raw section/text additions and deletions with grapheme-safe boundaries; it does not score, summarize, merge, or write to the manuscript or stores.
- Durable range comments (`FR-U039`, ADR 0019) are document-owned, body-only, single-Section annotations with stable IDs, grapheme-safe UTF-16 ranges and bounded context, open/resolved state, and visible detachment unless one candidate has meaningful uniquely strongest context evidence. Inspector editing is reactive to undo/restore and has specific accessible actions with deterministic remove focus. Findings exits Skim/Reels/Coverage/comparison before attached-range or detached-Section jumps; Add Comment enables only for a valid live body selection. They survive Save/History/crash restore, Cuts, Duplicate/Trash/Move, and `.ktb` validation/remint/readback including History-only identities, while ordinary content exports omit them. Replies, collaboration, flags, AI, and DOCX round-trip are not included.
- Exact Material-passage links (ADR 0020) use a separate stable link with independently durable Material-body and manuscript-body endpoints. The registry/menu/palette starts from a valid manuscript selection; Materials completes from a valid Notes selection. Materials and Inspector expose quotes, attachment states, jumps, same-owner reattachment, unlink, and deterministic focus; attached manuscript endpoints have a distinct quiet decoration and detached endpoints remain visible in Findings. Coverage counts only fully attached exact links and de-duplicates them with coarse links. Undo, Save/History/crash/Trash/Move, coarse+exact Cuts, linked-Material removal refusal, Duplicate, and strict `.ktb` live/History/Cut stable identity/remap/readback preserve the record. Ordinary exports do not change. Cross-panel drag, DOCX, fact checking, AI, citation formatting, comments/replies, and Production Packet are not included.
- Current automated acceptance is backed by **443 core tests and 416 Studio tests**, all workspace typechecks, Studio ESLint and Stylelint, the production build, the Feature Register guard, and `git diff --check`. No fresh-browser acceptance is claimed for durable comments or exact links.
- A fresh-browser persisted walkthrough accepted the Held Beats workflow and reload behavior. It found and closed a Rhythm maximum-update-depth loop, the 640×720 manuscript squeeze, incomplete mutation notices, and responsive visual/focus-order mismatch; the corrected paths passed with factual bidi-safe notices, reachable normal-flow panels, full-width manuscript, and no horizontal document overflow.
- No fresh-browser acceptance claim has been made for durable comments.

## Stop boundary

Exact Material-passage links are complete. Stop here. The accepted next item is one deterministic Production Packet, but it is not standing implementation authorization. Do not begin it, names/terms, cross-panel drag, DOCX, the remaining craft row, Archive UI, whole-Library backup, identity-aware archive merge, nested Project, or shared-dependency promotion work without new authorization.

## Run and verify

- Studio: `pnpm --filter @katib/studio dev` → `http://localhost:5175`.
- Targeted checks: `pnpm --filter @katib/studio typecheck`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio test`; core: `pnpm --filter @katib/core test`.
- Do not use root `npm install`; Studio uses pnpm. When browser access is available, verify in a fresh tab.

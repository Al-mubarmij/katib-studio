# NOW — current state and stop boundary

_Single resume pointer. Last reconciled: 2026-08-13 after automated acceptance of durable range comments. The latest fresh-browser product evidence remains the earlier Held Beats checkpoint; comments do not yet have browser-acceptance evidence._

## Cold-start check

1. **Product:** Katib Studio is a general local-first writing studio. The Deewan show/analytics product is separate and later (ADR 0001).
2. **Authority:** `docs/README.md` → `docs/studio/` → Charter and ADRs for decisions, `FEATURE-REGISTER.md` for recovered capability identity/disposition, roadmap for sequence, NOW for the active stop boundary. `reference/` is evidence/history, not authority.
3. **Build law:** follow ADR 0005’s sequence and ADR 0013’s workspace/container rules; research familiar patterns first and do not hardcode configuration.
4. **Interaction law:** one continuous editable page, non-modal tools, direct reversible action, and honest labeled values (ADRs 0003 and 0004).

## Current verified state

- The Studio monorepo and core local-first workflow are in place. The old Deewan `app/` is separate and untouched.
- **Git truth:** the accepted Lifecycle Foundation Gate is committed at `8d8f036`; Held Beats is accepted at `ad94e47`. Verify the live branch, HEAD, and worktree before continuing; do not infer current Git state from an older chat.
- **ADR 0014 Stages 1–4 are accepted.** Commit `58519ab` makes ProseMirror the only manuscript canvas. The old per-section textarea stack, preview-canvas command/state, `Manuscript`, and `SectionBlock` were removed.
- **One undo route remains.** Text edits use ProseMirror’s granular history; provider-owned mutations remain in its undo ledger. Each provider step carries a canvas-depth stamp. Keyboard, menu, and palette commands use the registry; native ProseMirror `beforeinput` undo/redo is intercepted and converges directly on the provider undo/redo route.
- **No Stage-4 parity regression recorded in the implementation:** selected-section Threads now live in Inspector; the canvas retains its per-section source-count marker; Materials retain the shared `autoGrow` textarea behavior.
- **Lineage scope is section-level.** The live record is Material↔Section, with Coverage and cautious paste-based attribution. Exact source-span↔written-range anchors are future work, not a shipped claim.
- Two Clocks is no longer an owner-decision gate: ADR 0015 decided it as the already-real reading and speaking values. Promise and Tension / Spine Drift are recorded as shipped in the roadmap.
- **Lifecycle Foundation Gate:** ADR 0016 is implemented. `document.projectId` owns membership and Project lists are order only; visible dirty work is protected across lifecycle transitions; Rename is metadata-only; Duplicate stays in scope with reminted owned state, fresh History, and ancestry; Delete uses durable Trash; Move blocks unresolved Project-shared dependencies.
- **Portable Project copies:** one `.ktb` contains one selected Project and related state, including visible dirty text. Add a Copy validates the complete aggregate, remints identities, uses a durable rollback journal, reads back every category, and recovers failed or interrupted writes. Whole-Library backup remains a separate future promise.
- **Held Beats:** explicit valid seconds, optional intention, stable identity, and Section association—never inline placement, inference, scoring, judgment, or AI. Formats opt in through `timelineLanes`. Inspector actions are direct and undoable; Timeline is factual and jumpable; reading/words stay unchanged while speaking/playable and marked-reel runtime add exact declared silence. Save/History/crash restore, Cuts, Duplicate/Trash, `.ktb`, and factual manuscript outputs preserve the record (ADR 0017).
- **Timeline foundation:** Shelf ▸ Rhythm reads `activeFormat.timelineLanes` and renders Sections, Threads, Promises, Held Beats, Curves, and Reels in configured order with existing jump targets; sentence Rhythm remains reachable.
- **Arabic-correct shared matching:** concordance and Find/Replace fold Alef variants, Arabic-script diacritics, Arabic/Persian/Western digits, and bidi controls through one service. Results map to original UTF-16 offsets and complete graphemes, so original snippets, highlights, and replacements remain safe. Automated acceptance only.
- **Bounded back-catalogue import:** one project and format per TXT/Markdown batch; each file succeeds or fails independently; successful files are read back from persistence, receive an initial History version, and are explicitly marked `sourceTrail: unknown`. Automated acceptance only.
- **Read-only version comparison:** exactly two selected History snapshots; raw section/title/body additions and deletions; grapheme-safe; no score, summary, merge, or write path. A provider-backed integration test verifies that comparison does not save or mutate live state. Automated acceptance only.
- **Durable range comments:** `FR-U039` is shipped under ADR 0019. A comment owns a stable ID, body-only single-Section UTF-16 range, exact quote with grapheme-safe bounded context, open/resolved state, and timestamps. Every candidate, including the old offset, requires meaningful uniquely strongest context evidence; otherwise the anchor remains visibly detached. Inspector owns reactive compose/detail/edit/state/remove with deterministic focus recovery; Findings exits read/comparison lenses before jumping to the live manuscript. Add Comment is enabled only for a valid live body selection. Save/History/crash restore, Cuts, Duplicate/Trash/Move, and `.ktb` preserve or remint comments and anchors, including History-only identities; ordinary content exports omit them. Automated acceptance only; replies, collaboration, flags, AI, exact Material linking, and DOCX round-trip remain out of scope.
- **Integrated evidence:** 433 core tests, 396 Studio tests, all workspace typechecks, Studio ESLint and Stylelint, production build, the Feature Register guard, and `git diff --check` pass. Comment coverage includes domain operations and integrity, Arabic/emoji grapheme boundaries and context, conservative context-proven re-anchoring and visible detachment, grapheme-safe selection-driven command eligibility/decorations, reactive Inspector state and focus, Findings lens exit/direct jumps, undo/restore, Cuts/lifecycle including conflict refusal, `.ktb` History/live/Cut stable-identity validation/remint/readback, and content-export omission.
- **Fresh-browser evidence:** the persisted Held Beats path passed after the walkthrough found and closed a Rhythm render loop, 640×720 manuscript squeeze, incomplete mutation notices, and responsive visual/focus-order mismatch. The corrected layout keeps Navigator → manuscript → Properties → Shelf in DOM order, remains vertically reachable, and has no horizontal document overflow.

## Stop boundary

Durable comments/ranges are complete under ADR 0019. The next owner-accepted high-ROI item recorded in the [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md) sequence is exact Material-passage↔manuscript-range linking on that substrate, followed by one deterministic Production Packet, then `FR-U184`/`FR-U185` names/terms if capacity remains. This is a planning commitment, not permission to start implementation. Stop before exact linking, Spark, Worry Ledger, the constraints/corset family, Obvious List, any other roadmap phase, or deferred lifecycle expansion unless explicitly authorized.

## Boundaries to preserve

- No new planning document until the existing record is checked against working software (ADR 0006).
- No hardcoded format/product configuration; packs remain data-driven.
- Do not turn coverage into a score or provenance into fact-checking.
- Do not claim exact text-range lineage until both ends have stable, user-visible range semantics and persistence/re-anchoring evidence.
- Do not rewrite ADR 0012/0013 or edit the roadmap during lifecycle stabilization. If the accepted contract changes ADR 0012, add a new ADR that narrowly supersedes only the affected portions.
- Keep Save, Project copy, Library backup, content export, and Deliverables as distinct promises.
- When a recovered feature changes, update its `FR-U###` row and its roadmap/NOW/ADR counterpart in the same commit, then run `pnpm run studio:feature-register`.

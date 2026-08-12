# NOW — current state and stop boundary

_Single resume pointer. Last reconciled: 2026-08-13 in the checkpoint commit containing this record._

## Cold-start check

1. **Product:** Katib Studio is a general local-first writing studio. The Deewan show/analytics product is separate and later (ADR 0001).
2. **Authority:** `docs/README.md` → `docs/studio/` → Charter, ADRs, and roadmap. `reference/` is evidence/history, not authority.
3. **Build law:** follow ADR 0005’s sequence and ADR 0013’s workspace/container rules; research familiar patterns first and do not hardcode configuration.
4. **Interaction law:** one continuous editable page, non-modal tools, direct reversible action, and honest labeled values (ADRs 0003 and 0004).

## Current verified state

- The Studio monorepo and core local-first workflow are in place. The old Deewan `app/` is separate and untouched.
- **Git truth:** the bounded run is checkpointed in the commit containing this record. Verify the live branch, HEAD, and worktree before continuing; do not infer current Git state from an older chat.
- **ADR 0014 Stages 1–4 are accepted.** Commit `58519ab` makes ProseMirror the only manuscript canvas. The old per-section textarea stack, preview-canvas command/state, `Manuscript`, and `SectionBlock` were removed.
- **One undo route remains.** Text edits use ProseMirror’s granular history; provider-owned mutations remain in its undo ledger. Each provider step carries a canvas-depth stamp. Keyboard, menu, and palette commands use the registry; native ProseMirror `beforeinput` undo/redo is intercepted and converges directly on the provider undo/redo route.
- **No Stage-4 parity regression recorded in the implementation:** selected-section Threads now live in Inspector; the canvas retains its per-section source-count marker; Materials retain the shared `autoGrow` textarea behavior.
- **Lineage scope is section-level.** The live record is Material↔Section, with Coverage and cautious paste-based attribution. Exact source-span↔written-range anchors are future work, not a shipped claim.
- Two Clocks is no longer an owner-decision gate: ADR 0015 decided it as the already-real reading and speaking values. Promise and Tension / Spine Drift are recorded as shipped in the roadmap.
- **State-integrity gate:** `.ktb` now recovers and strictly validates Cuts, Takes, Saved Lines, and History versions as well as the existing documents/projects. Import is additive, remaps references, and preflights known ID collisions before any write. It is **not one cross-store transaction**: after writes begin, an unexpected storage failure has no general rollback and can leave a partial additive import.
- **Timeline foundation:** Shelf ▸ Rhythm reads `activeFormat.timelineLanes` and renders only Sections, Threads, Promises, Curves, and Reels in configured order. Reels is now part of `TimelineLane` and current pack configuration. All lanes are read-only derivations with existing jump targets; sentence Rhythm remains reachable. This foundation was functionally checked in a fresh browser tab.
- **Arabic-correct shared matching:** concordance and Find/Replace fold Alef variants, Arabic-script diacritics, Arabic/Persian/Western digits, and bidi controls through one service. Results map to original UTF-16 offsets and complete graphemes, so original snippets, highlights, and replacements remain safe. Automated acceptance only.
- **Bounded back-catalogue import:** one project and format per TXT/Markdown batch; each file succeeds or fails independently; successful files are read back from persistence, receive an initial History version, and are explicitly marked `sourceTrail: unknown`. Automated acceptance only.
- **Read-only version comparison:** exactly two selected History snapshots; raw section/title/body additions and deletions; grapheme-safe; no score, summary, merge, or write path. A provider-backed integration test verifies that comparison does not save or mutate live state. Automated acceptance only.
- **Integrated evidence before this documentation reconciliation:** 401 core tests, 353 Studio tests, both typechecks, Studio lint, and `git diff --check` passed.

## Stop boundary

The owner-requested bounded run is complete. Stop: do not automatically continue to Held Beats or any later lane/craft instrument. Held Beats, Spark, Worry Ledger, the constraint/corset family, and Obvious List remain scheduled and unstarted; starting one requires a new owner-approved run with its own scope and evidence.

## Boundaries to preserve

- No new planning document until the existing record is checked against working software (ADR 0006).
- No hardcoded format/product configuration; packs remain data-driven.
- Do not turn coverage into a score or provenance into fact-checking.
- Do not claim exact text-range lineage until both ends have stable, user-visible range semantics and persistence/re-anchoring evidence.

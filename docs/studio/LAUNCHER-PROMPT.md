# Launcher prompt — paste this to start the next session

```
Continue Katib Studio in /Users/monzirbashir/Downloads/deewan-local.

Read, in this order:
1. docs/studio/HANDOFF.md
2. docs/studio/NOW.md
3. docs/README.md
4. docs/studio/product/CHARTER.md
5. docs/studio/decisions/README.md and the relevant ADRs
6. docs/studio/roadmap.md

Katib Studio is the local-first, multi-format writing tool. Deewan show/analytics work is a separate later product. The old Deewan app is out of scope.

Current verified state: ADR 0014 Stage 4 is accepted at 58519ab. ProseMirror is the only manuscript canvas; the textarea/preview stack is gone. Threads are in Inspector, the canvas retains a source-count marker, Materials retain shared auto-grow textareas, and lineage is currently Material↔Section rather than exact source spans or written ranges. Stage-4 acceptance is automated; browser evidence for the newer bounded run is stated separately below.

The current checkpoint contains the completed bounded run below. Verify the live branch, HEAD, and worktree before making Git claims:
- .ktb recovery and strict validation for Cuts, Takes, Saved Lines, and History versions, with additive remapping and preflight ID collision protection. Caveat: the document, project, version, Cut, Take, and Saved Line stores do not share one transaction, so a failure after writes begin can leave a partial additive import.
- The thin format-driven Timeline foundation in Shelf ▸ Rhythm: configured Sections, Threads, Promises, Curves, and Reels only. The Reels configuration gap is resolved and this slice was checked in a fresh browser tab.
- One shared Arabic-correct matcher for concordance and Find/Replace: Alef/diacritic/digit/bidi-control folding with original UTF-16, grapheme-safe mapped spans.
- Bounded TXT/Markdown batch import: one chosen project/format, per-file isolation, verified persistence plus initial History, and explicit unknown source trail.
- Read-only comparison of exactly two chosen History versions: raw grapheme-safe additions/deletions, with no score, summary, merge, or write path.

The latest integrated validation before the canonical documentation reconciliation was 401 core tests, 353 Studio tests, both typechecks, Studio lint, and git diff --check. Timeline has a live browser check; Arabic matching, batch import, and comparison have automated acceptance only.

STOP: this requested run is complete. Do not automatically build Held Beats, Spark, Worry Ledger, the constraint/corset family, Obvious List, or another craft instrument. A new owner-approved run must choose and bound the next implementation.

Rules:
- Write in plain, simple English.
- Follow the roadmap and ADRs; do not invent unscheduled features.
- Research familiar, established patterns before designing UI. Use common writer/studio conventions; do not hardcode configuration or invent a new pattern.
- ADR 0013 is the workspace law: Navigator, Canvas/Lenses, Inspector, Shelf, Deliverables; one fact one home, and the command registry is the shared wiring.
- Keep the page non-modal and continuous; use direct reversible action. No fake scores, color verdicts, or trademarked methods.
- Use pnpm for Studio. Run targeted checks and, when browser access is available, verify behavior before calling work complete.
```

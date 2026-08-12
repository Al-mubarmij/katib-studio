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

Current verified state: ADR 0014 Stage 4 is accepted at 58519ab. ProseMirror is the only manuscript canvas; the textarea/preview stack is gone. Threads are in Inspector, the canvas retains a source-count marker, Materials retain shared auto-grow textareas, and lineage is currently Material↔Section rather than exact source spans or written ranges. Acceptance is automated implementation coverage; do not claim live browser verification in this environment.

NEXT: research and build the format-driven Timeline lane foundation in the existing bottom Shelf. Read activeFormat.timelineLanes; do not hardcode format behavior. This is separate from shipped Thread tags/solo. ADR 0013 names Reels as a lane but current TimelineLane configuration omits it: record and resolve that gap before adding Reels. Then build Held Beats as the first new lane, followed by Spark, Worry Ledger, the constraint/corset family, and Obvious List.

Rules:
- Write in plain, simple English.
- Follow the roadmap and ADRs; do not invent unscheduled features.
- Research familiar, established patterns before designing UI. Use common writer/studio conventions; do not hardcode configuration or invent a new pattern.
- ADR 0013 is the workspace law: Navigator, Canvas/Lenses, Inspector, Shelf, Deliverables; one fact one home, and the command registry is the shared wiring.
- Keep the page non-modal and continuous; use direct reversible action. No fake scores, color verdicts, or trademarked methods.
- Use pnpm for Studio. Run targeted checks and, when browser access is available, verify behavior before calling work complete.
```

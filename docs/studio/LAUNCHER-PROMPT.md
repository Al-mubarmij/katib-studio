# Launcher prompt — paste this to start the next session

```
Continue building Katib Studio (a general, multi-format creative writing studio) in the repo /Users/monzirbashir/Downloads/deewan-local.

FIRST, read the source of truth in this order (the old scattered plans are archived; don't use them):
1. docs/studio/HANDOFF.md        — plain-English orientation
2. docs/README.md                — what's authoritative vs archived
3. docs/studio/product/CHARTER.md — what it is, scope, principles
4. docs/studio/decisions/        — the locked decisions, ADRs 0001–0009 (don't re-litigate)
5. docs/studio/NOW.md            — current state + the exact next step
6. docs/studio/roadmap.md        — the plan, step by step
7. docs/studio/reference/salvage.md — every useful feature, tagged
8. open docs/studio/reference/final-feel-mockup.html — the target look & feel

WHERE THINGS STAND: docs/source-of-truth are done; an audit + salvage list + a finished-feel mockup exist; names are locked (Katib Studio = the writing tool; Deewan = the separate YouTube-intelligence/analytics tool). Code is still the old app/src/features/tableread/ (mock data, retired modes) — NOT migrated yet. Nothing is committed.

NEXT STEP: Step 1 = stand up the monorepo skeleton (ADR 0002: apps/studio + packages/core|ui, pnpm workspaces + Feature-Sliced Design) as its own migration ADR; reuse the good parts of tableread; leave the old Deewan app in place. Then Step 2 = the walking skeleton (ADR 0005): create / open / edit-as-one-continuous-page / save / list / drag-reorder, on real persistence.

HARD RULES (locked — from the ADRs and memory):
- Write to me in plain, simple English. No jargon.
- Follow established patterns; don't improvise file trees or hardcode config (ADR 0002).
- Non-modal; the whole piece is one continuous editable page; no colored status dots, no fake score meters, no trademarked method names (ADRs 0003/0004).
- Ship every capability WITH its complementary partner; a feature leaves the plan only via an ADR, never by omission (ADR 0008). Run the completeness sweep before calling a plan done.
- Katib Studio = what a writer produces (including the production handoff: quote cards, shot/asset lists, pronunciation, captions, chapters, reels, translation). Deewan = how the audience received it (ADR 0009).
- Front-end-first; a single slice may use mock data, but the walking skeleton uses real persistence.
- Orchestrate with subagents (Sonnet for code, Opus for review); always pass an explicit model.

Start by reading the docs above, confirm the next step from NOW.md, and propose the Step 1 plan before building anything.
```

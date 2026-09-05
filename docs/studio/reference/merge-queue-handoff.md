# The merge queue, and how to finish it locally

**Written 2026-09-05, when the remaining merges moved to a local session.** It exists so
that a session with nothing but this repository can land the open pull requests. It is a
record of an operation, not a decision: no ADR depends on it, and it goes when the queue
is empty.

## What the queue is

Roughly two dozen units were built in parallel, each on its own branch, each gated on its
own branch. Every one has to be reconciled with `main` again once the units ahead of it
land. One session does that reconciling, in order, so each conflict is paid for once.

## Doing it locally

Fetch every branch below, then take them in order. For each: merge `main` into the
branch (`git merge --no-edit origin/main`) — **never rebase and never force-push**, since
these branches carry other sessions' history and the pull request bodies cite their
hashes — resolve by the rules further down, commit naming what was resolved, and merge
the branch into `main` with `git merge --no-ff`. A stacked branch is merged after its
base branch, and its own head already carries that base.

Running the whole gate after every merge is what made this slow. Locally it is enough to
run, per branch, only what the resolution touched — `pnpm --filter @katib/studio test --
standingProse` when its rows conflicted, `records` when a byte-budget file conflicted,
`pnpm -r typecheck` when a signature or fixture moved — and then the full gate **once at
the end**, before pushing `main`:

```
pnpm -r typecheck && pnpm --filter @katib/core test && pnpm --filter @katib/studio test \
  && pnpm --filter @katib/studio lint && pnpm --filter @katib/studio build \
  && pnpm --filter @katib/studio run size && pnpm run studio:feature-register \
  && pnpm run studio:adr-numbers
```

Two things that cost a cycle when forgotten: a local branch's name must match the pull
request's branch, or `check-adr-numbers.mjs` reports the ADR as claimed by another
branch; and `git diff --check` catches the trailing whitespace the gate fails on.

## What is left, in order

| # | Branch | Head | Notes |
|---|---|---|---|
| 70 | `claude/katib-e2e-platform-modifier` | `dac3685` | **Its gate is RED on that head** — main is merged in but something fails; diagnose before landing, or leave it |
| 76 | `claude/katib-copywriting-road-tuwb8c` | `c34f985` | holds the roadmap rows for C4, C6 and C7 |
| 77 | `claude/katib-library-rename-fix-jvq1jr` | `9ca7703` | |
| 78 | `claude/katib-ad-variant-matrix-quqli5` | `37afd18` | base of #83 |
| 79 | `claude/katib-naming-taglines-m14-yaguws` | `681ac49` | base of #88 and #89 |
| 81 | `claude/katib-bilingual-copy-m11-yi4ect` | `99e8a5b` | |
| 82 | `claude/katib-export-notes-41uhgo` | `05aa3e5` | |
| 80 | `claude/katib-email-sequence-m13-hms41z` | `660541a` | |
| 84 | `claude/katib-line-bench-t21ng0` | `587e7f4` | |
| 83 | `claude/katib-landing-page-boje2a` | `681e7f1` | stacked on #78 |
| 85 | `claude/katib-web-page-stack-67fp1i` | `00020aa` | |
| 86 | `claude/katib-campaign-deliverables-yh88nm` | `f5a4f4d` | |
| 88 | `claude/katib-microcopy-grid-naw9tf` | `451e759` | stacked on #79, draft |
| 87 | `claude/katib-handoff-unsaved-message-q2l8g2` | `88fc1ec` | |
| 89 | `claude/katib-reading-estimate-gate-vhmdps` | `2de5aeb` | stacked on #79 |
| 90 | `claude/katib-long-sales-page-c7-2i0yoo` | `8b82d8c` | did not chase main; expect a full set of conflicts |
| 91 | `claude/katib-arabic-section-column-12c2k5` | `8905f05` | |
| 92 | `claude/katib-handoff-availability-k6yqzt` | `adfcacf` | draft |

The seven open Dependabot pull requests (#22, #24, #25, #51–#54) are major upgrades held
deliberately as a to-do list; they are not part of this queue.

Landed already, in this order: #48, #50, #55, #58, #42, #57, #60, #41, #61, #59, #62,
#46, #72, #73, #74, #75, #40, #43, #47, #45, #63, #64, #65, #71, #66, #56, #67, #68.

## Conflicts that recur, and how they are settled

**Records.**

- `decisions/README.md` — keep every row, sorted by ADR number.
- `research/INDEX.md` — keep both sides' rows. Where two branches both moved an entry's
  long summary into the entry file, keep one copy of the moved paragraph and the short
  row. `arabic-script-standards-and-typography.md` already holds two such blocks;
  `fix-from-a-findings-list.md` and `destination-caps-and-counting.md` keep one each.
- `roadmap.md` — where both sides touched a row, keep whichever side's row is the
  **shipped** one, never one side whole. When the merged file passes its budget, move a
  shipped row **verbatim** to `reference/roadmap-archive-2026-09.md` and leave a one-line
  pointer. Never thin a row, never raise a budget. Rows still live and archivable: the
  seam row (ADR 0169), row 0, M5, M6, M7, M10, M12, M13.
- `NOW.md` — the same rule, archiving to `reference/now-archive-2026-09.md` (#88 created
  that file with M5's ADR 0208 entry; the next-oldest is the ADR 0201 paragraph).
- `reference/roadmap-archive-2026-09.md` — its foot conflicts on most merges. Keep every
  side's appended section, `main`'s first.
- `FEATURE-REGISTER.md` — keep both log entries, the earlier ADR first.

**Code.** Almost everything these units add is append-only — a prop, a context field, a
pack declaration, a row in a table — so keep both sides. What then fails typecheck is a
fixture elsewhere that predates a newly required field; add the field rather than making
it optional. Specifically:

- `apps/studio/src/app/standingProse.test.ts` — the census is keyed on file and exact
  line number, so every merge that shifts lines breaks it. Keep both sides' rows, then
  run its test: it prints the actual notes and the stale rows as two lists that map
  one-to-one in order within a class.
- `packages/core/src/checks.ts` — `DECLARABLE_CHECKS` and `UNIVERSAL_CHECKS` keep exactly
  what ADR 0191 wrote; the `CheckId` union in `types.ts` takes every side's ids. The
  campaign's `pillar`, `payoff` and `proof` belong to neither list: the project type
  turns them on through `jobFindings.ts` (ADR 0193).
- `packages/packs/src/projectTypes.ts`, `formats.ts`, `registry.ts` and the four
  declaration tables — append-only, keep every row. `CAMPAIGN_PROJECT_TYPE.rootNodes` is
  `['brief', 'documents', 'sequence', 'materials', 'terms']`, and
  `standaloneFormatIds` becomes `['format.naming', 'format.microcopy']` once #88 is in.
- `packages/core/src/export.ts` — `markdownSectionBlock` takes both #81's `languages` and
  #91's `sectionTitle` beside #64's `sectionNote`; per section the order is copy, cues,
  hand-off note, then the `### Arabic` block. `#91`'s title line is
  `const title = (sectionTitle ? sectionTitle(section) : section.title).trim()`.
- `packages/core/src/publish.ts` — `PublishRecipe` keeps #64's `sectionNote` and
  `handoffChecks` then #71's `versionPanel`; the archive options keep `takes`,
  `sectionNote`, `version`, `ownWords` and #87's `editsNotSaved`.
  `PUBLISH_BUILDER_REVISION` keeps both dated log paragraphs under one date.
- `apps/studio/.../PublishView.tsx` — every test render needs `takes`, `ownWords` and,
  once #87 is in, `editsNotSaved` on each `projectDocuments` fixture.
- `wayBackAndMarking.integration.test.tsx` — keep #80's
  `Record<ProjectViewId, { open, backTo? }>` map and re-wrap #56's entry as
  `terms: { open: () => click(treeRow('Names and terms')) }`; either side whole fails
  typecheck.
- `tools/check-adr-numbers.mjs` — #78 and #88 carry different fixes for a stacked
  branch's inherited ADR. Take #88's `inheritedFrom` as the one mechanism and drop #78's
  `cameFromMergedBase`, keeping both sides' tests if they pass under it.
- The Inspector's Time row and the status bar, #89 against #78 — **not** keep-both: take
  #89's `statesAPace(activeFormat)` and drop #78's `lengthUnit === 'chars'` test (ADR
  0215 widened ADR 0206).
- `CAMPAIGN_BRIEF_PROFILE`'s reader-awareness choices — once #67 is in, #90 points them
  at `READER_AWARENESS_LADDER` in `packages/packs/src/ladders.ts` as a spread, so the
  ladder has one home.
- The roadmap rows for C4, C6 and C7 live in #76; whichever of #76 and the surface's own
  branch lands second ticks the row.

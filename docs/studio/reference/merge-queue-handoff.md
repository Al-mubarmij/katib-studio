# The merge queue, and how to finish it from a cold start

**Written 2026-09-05, while the queue was running.** It exists so that a session with
nothing but this repository can finish landing the open pull requests. It is a record of
an operation, not a decision: no ADR depends on it, and it can be deleted once the queue
is empty.

## What the queue is

Roughly two dozen units were built in parallel on their own branches. Each is a pull
request against `main`, each was gated on its own branch, and each has to be reconciled
with `main` again once the units ahead of it land. One session does that reconciling, in
order, so the same conflict is paid for once.

## The procedure, per pull request

1. `git fetch origin main <branch>` and check the branch out.
2. `git merge --no-edit origin/main`. Never rebase and never force-push: these branches
   belong to other sessions' work and their history is cited in the pull request bodies.
3. Resolve the conflicts (the rules below cover almost all of them). Read only the
   conflicted hunks.
4. Run locally only what the resolution itself needs — `standingProse` when its rows
   conflicted, `records` when a byte-budget file conflicted, `typecheck` when a signature
   or a fixture moved. The full gate runs in CI on the push.
5. Commit, naming each conflict and how it was resolved. Push.
6. Wait for the `gate` check on the pushed head, then merge with the API. A red gate is
   this branch's problem to fix, not a reason to skip it.

Two things that cost a cycle when forgotten: the local branch name must match the pull
request's branch, or `check-adr-numbers.mjs` reports the ADR as claimed by another
branch; and `git diff --check $(git merge-base HEAD origin/main) HEAD` catches the
trailing whitespace the gate fails on.

## Conflicts that recur, and how they are settled

- **`docs/studio/decisions/README.md`** — keep every row, sorted by ADR number.
- **`docs/studio/research/INDEX.md`** — keep both sides' rows. Where two branches both
  moved an entry's long summary into the entry file, keep one copy of the moved
  paragraph and the short row.
- **`docs/studio/roadmap.md`** — for a row both sides touched, keep whichever side's row
  is the shipped one; never one side whole. When the merged file goes over its budget,
  move a shipped row **verbatim** into `reference/roadmap-archive-2026-09.md` and leave
  a one-line pointer. Never thin a row, never raise a budget.
- **`docs/studio/NOW.md`** — the same rule, archiving to `reference/now-archive-2026-09.md`.
- **`reference/roadmap-archive-2026-09.md`** — the foot of this file conflicts on most
  merges. Keep every side's appended section.
- **`apps/studio/src/app/standingProse.test.ts`** — the census is keyed on file and exact
  line number, so every merge that shifts lines breaks it. Keep both sides' rows, then
  run `pnpm --filter @katib/studio test -- standingProse`: it prints the actual notes and
  the stale rows as two lists that map one-to-one in order within a class.
- **Interfaces and their fixtures** — the props, context fields and pack declarations
  these units add are almost all append-only, so keep both sides. What then fails
  typecheck is a fixture somewhere else that predates the new required field; add the
  field rather than making it optional.

## What is left

The order below is what remained when this file was written. A pull request stacked on
another's branch is never merged while its base is that branch: retarget it to `main`
first, merge `main` in, then treat it like any other.

`#70`, `#76`, `#77`, `#78`, `#79`, `#81`, `#82`, `#80`, `#84`, `#83` (stacked on #78),
`#85`, `#86`, `#88` (stacked on #79), `#87`, `#89` (stacked on #79), `#90`, `#91`, `#92`
(draft — flip it ready before merging).

Landed already, in this order: #48, #50, #55, #58, #42, #57, #60, #41, #61, #59, #62,
#46, #72, #73, #74, #75, #40, #43, #47, #45, #63, #64, #65, #71, #66, #56, #67, #68.

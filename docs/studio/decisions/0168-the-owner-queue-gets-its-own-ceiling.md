# ADR 0168 — The owner queue gets its own ceiling

- **Status:** Accepted
- **Date:** 2026-09-04
- **Supersedes:** the single `docs/studio/OPEN-QUESTIONS.md` budget row added by ADR 0154
  rule 5. ADR 0109's budget guard, its archiving remedy and its "never thin, never raise a
  budget without an ADR" rule are unchanged and are what this record works inside.
- **Numbering:** 0163–0165 are unclaimed on every remote branch at the time of writing and
  are left as a gap on purpose; several threads were running in parallel and a gap is
  harmless where a collision is not (the convention ADR 0157 already used). The scan is
  rerun before every push, because a number can be claimed while a unit is being written:
  0162 turned out to be taken (the storage-fact unit) and 0161 was claimed twice at once,
  which the per-format scope unit resolved by renumbering itself to 0169. An unpushed local
  claim is invisible to the scan — a stated limit of it, not a reason to skip it.

## What happened

On 2026-09-03 the section-split unit needed to record two owner decisions. Adding a
six-line row to `docs/studio/OPEN-QUESTIONS.md` put the file at **57,146 bytes** against a
**56,000-byte** budget, and the gate went red. The remedy the guard's own failure message
prescribes — move answered rows verbatim to
[`reference/open-questions-archive-2026-09.md`](../reference/open-questions-archive-2026-09.md)
— **was not available**: §C was already empty, every answered row having been archived
hours earlier the same day. The row was rewritten to one compact paragraph and landed with
**31 bytes** of headroom, which is not a fix; it is the same failure deferred by one row,
with three other threads running and each likely to add one.

## The cause, which is not "the file got big"

The file held two populations with **two different lifetimes** under **one ceiling**:

- **§A, waiting on the owner** — 24,695 bytes. Short-lived by design. A row exists until
  the owner answers it, then leaves. This is the half the `SessionStart` hook prints at the
  top of every session (`tools/studio-session-brief.mjs`), and the half CLAUDE.md tells
  every session to raise early.
- **§B, deliberately left open** — 27,132 bytes, slightly the larger of the two.
  **Long-lived by design.** A §B row is the written reason a phase did not fix something,
  and it leaves only when the thing is finally built or permanently refused — which is
  months, not days, and for some rows never.

The guard's remedy only drains what is *answered*. A §B row is not answered; that is what
§B means. So §B accumulates monotonically against a ceiling it shares with §A, and the half
that grows slowest and matters most at session start is the half that gets starved. That is
what happened, and it would have happened again on whichever thread added the next row.

A third of the pressure was not even a row: **3,441 bytes of head matter**, of which two
dated reconciliation paragraphs (2026-08-21 and 2026-08-24) were pure history — every row
they name has been answered and archived.

## Decision

### 1. One registry, three files, three ceilings

| File | Holds | Budget | Today |
|---|---|---|---|
| `OPEN-QUESTIONS.md` | the index: what the registry is for, how to use it, a link to each half | 4,000 | 2,445 |
| `open-questions/A-waiting-on-the-owner.md` | §A, verbatim | 28,000 | 25,423 |
| `open-questions/B-left-open-on-purpose.md` | §B, verbatim | 32,000 | 27,854 |

The rows themselves moved **verbatim**, character for character. Nothing was rewritten,
summarised or dropped — the same standard ADR 0109 sets for an archive move.

### 2. Row ids and the §A/§B names do not change

`OPEN-QUESTIONS §B12` is cited from about a dozen places in the source — `e2e/rtl.spec.ts`,
`e2e/atMenu.spec.ts`, `e2e/marks.spec.ts`, `e2e/keyboard.spec.ts`,
`canvas/sectionTools.ts`, `apps/web/src/i18n/ui.ts` and others. Every one of those
citations still reads true, because the registry is still called Open questions, §B is
still §B, and B12 is still B12. **Only the storage split.** A fix that forced a dozen
unrelated files to change would have been a worse fix.

### 3. The budgets are sized to each half's own lifetime, not split evenly

**§A is deliberately the tightest ceiling in the whole table** — tighter, per byte of
current content, than `HANDOFF.md` or `roadmap.md`. An owner queue that cannot be raised
early in a session because reading it *is* the session is already failing at its one job,
so pressure on §A is the correct signal, and the correct answer to it is the owner
answering rows. **§B gets more room** because its rows are legitimately long-lived, but it
is still bounded and still drains the same way: a row leaves verbatim to the archive in the
commit that closes it.

The three ceilings total 64,000 against the old single 56,000. That is a **raise of 8,000
bytes, stated plainly** rather than buried: two new file headers account for about 1,300 of
it, and the rest is the headroom that makes this a fix instead of a deferral. The sum was
never the meaningful quantity in any case — ADR 0109's budgets exist so that **one file is
readable in one pass**, and no session reads all three of these at once.

### 4. The head's history goes where history goes

The two dated reconciliation paragraphs moved verbatim to
`reference/open-questions-archive-2026-09.md` under their own heading. The purpose text —
what the registry is for, that it schedules and authorises nothing, how to use it — stayed,
in the index, where it now introduces both halves.

### 5. The hook reads §A's file directly

`tools/studio-session-brief.mjs` reads
`docs/studio/open-questions/A-waiting-on-the-owner.md` and parses it exactly as before
(`## A. ` then the `### A<n>.` headings). Its "§C keeps its old heading as history" guard is
untouched. The brief a session sees is byte-identical to what it printed before this change.

## Stated limits

1. **This does not stop §B growing.** It stops §B's growth landing on §A. §B will reach its
   own ceiling in time, and the answer then is the same one the guard has always
   prescribed: archive the rows that closed, never thin the writing.
2. **A row can still be filed in the wrong half.** Nothing executable distinguishes "waiting
   on the owner" from "left open on purpose" — only the writer's judgement does, exactly as
   before. The index states the difference in one line each so the choice is at least put in
   front of whoever is adding the row.
3. **The reachability guard covers the two parts only through the index.**
   `records-reachability.test.ts` treats `OPEN-QUESTIONS.md` as an entry file, so each part
   is one hop away and reachable. If the index were ever deleted, both halves would fail
   that guard rather than disappear silently — which is the behaviour wanted.
4. **CLAUDE.md is unchanged**, on purpose: ADR 0109 §3 keeps the owner's launcher out of the
   guard, its link resolves to the index, and its sentence about raising §A early is still
   accurate. A storage change is not a reason to edit the owner's own file.
5. **Every other thread open tonight touching this file will conflict with this change**,
   since the rows moved to new paths. The conflict is mechanical — a new row belongs in the
   §A file at the same place — but it is a real cost, and it is why this landed as its own
   unit rather than riding on the split's commit.

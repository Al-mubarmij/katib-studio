# Open questions — what is waiting, and what is deliberately left open

**What this file is for.** ADR 0008's rule is that nothing is dropped by omission: a thing
is either built, or refused on purpose with the reason written down. Two kinds of thing
kept falling between those — a decision only the owner can make, and a defect a phase
deliberately did not fix — and they had no home, so they lived in the tail of whichever
ADR happened to mention them and were found again by accident. **This registry is that home.**

It **schedules nothing and authorizes nothing.** `roadmap.md` owns sequence and `NOW.md`
owns the live stop boundary; a row in it moves only when the owner says so, and it is
deleted only when it is genuinely answered — with the answer recorded in its owning ADR,
not here.

**How to use it:** read [§A](open-questions/A-waiting-on-the-owner.md) at the start of a
session and raise anything in it early rather than at the end; add a row to
[§B](open-questions/B-left-open-on-purpose.md) whenever you leave something unfixed on
purpose. When a row is answered, move it verbatim to
[`reference/open-questions-archive-2026-09.md`](reference/open-questions-archive-2026-09.md)
in the same commit.

## The two halves

- **[§A — waiting on the owner](open-questions/A-waiting-on-the-owner.md).** Decisions only
  the owner can make. Short-lived: a row leaves as soon as it is answered. The SessionStart
  hook prints this list at the top of every session.
- **[§B — left open on purpose](open-questions/B-left-open-on-purpose.md).** Defects and
  gaps a phase decided not to close, each with the reason and what closing it would take.
  Long-lived by design: a row leaves only when the thing is finally built or permanently
  refused.

They are two files because they have two lifetimes and one shared ceiling starved the half
a session actually reads at start (ADR 0168). Row ids and the `§A`/`§B` names did not change
in that split, so a citation like "OPEN-QUESTIONS §B12" elsewhere in the repo still finds
its row.

## C. Answered

An answered row leaves this registry in the commit that answers it and lands verbatim in
[`reference/open-questions-archive-2026-09.md`](reference/open-questions-archive-2026-09.md);
the answer's home is the ADR the row names. A §A row whose decision line says built or closed
is answered. The byte budgets that force the move are in `records.test.ts` (ADR 0109, ADR 0168).

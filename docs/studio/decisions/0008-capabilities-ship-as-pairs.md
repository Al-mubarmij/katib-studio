# 0008 — Capabilities ship as complementary pairs; a capability leaves the plan only by ADR

**Status:** Accepted (2026-08-12, owner). Amended by ADR 0262 SU-1 (2026-12-28): takes are kept on a line as well as on a whole section, and a line that is cut keeps its takes and says so once.

## Context
The owner flagged the core failure mode of this project: capability-adding features get dropped by **omission** — most often by keeping one half of a complementary pair and silently dropping the other, with no reason recorded. A completeness sweep confirmed ~16 real cases (e.g. stable anchor IDs kept but the re-anchoring matcher dropped; Takes kept but comping dropped; Cuts kept but restore dropped; the reel markers kept but reel preview dropped; the lineage connector kept but paste-with-provenance dropped).

## Decision
- **Complementary capabilities ship as one unit.** If feature A is in the plan, its complement B is in the plan. You do not schedule the half that's easy and leave the half that makes it useful.
- **A capability may only leave the plan through an ADR that states the reason.** Never by being left off a list.
- **When presenting a selection to the owner, name each item's complement and whether it's in or out** — so the owner never has to catch "where is that?" himself.
- **Before any plan is called done, run the completeness sweep** — roadmap vs `reference/salvage.md` vs the archived feature union — and fold back anything capability-adding that fell out.

## Consequences
- `roadmap.md` was updated to fold back the recovered halves (marked "↩ recovered").
- The sweep is now a standing gate, not a one-off.
- The must-not-split example of record: **stable anchor IDs must ship with the re-anchoring matcher in the same step** — the ID scheme is a one-way door, and every marker/take/cut/link built on anchors detaches silently without the matcher.

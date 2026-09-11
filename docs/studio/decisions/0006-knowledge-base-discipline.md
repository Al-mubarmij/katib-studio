# 0006 — Knowledge base: ADR + Diátaxis + archive + stop-rule

**Status:** Accepted (2026-08-12, owner). **Amended by ADR 0221 (2026-09-11):** an ADR's Decision section is rewritten to the current state when an addendum changes it, with the old text kept below as dated history, so "append-only, never rewritten" now means the history is never lost, not that the Decision is never edited; and `docs/README.md`'s reading path is CLAUDE.md's hierarchy table.

## Context
~147 planning docs across three eras with no single source of truth; a 5-agent audit confirmed good ideas were lost between plan versions, and that new "synthesis/handoff" docs were written around the last correction while dropping prior good content. Decision IDs collided across projects.

## Decision
One knowledge base under `docs/`, on established conventions:
- **ADR** (append-only decision records) — decisions are added, superseded, never silently rewritten.
- **Diátaxis-style split** — `product/` (vision), `decisions/` (ADRs), `architecture/`, `reference/`, plus `roadmap.md` and `NOW.md`.
- **One archive** (`docs/_archive/<date>/`) — superseded planning moved there verbatim, never deleted (lineage preserved).
- **Namespaced decision IDs** — always name the source file; no bare `D-0xx`.
- **The stop-rule:** *no new planning document may be created until the previous one has been checked against one real, owner-observed piece of working software.* (Guards against Katib's failure mode — method outrunning shipping.)

## Consequences
- `../../README.md` is the authority map; sessions read it first.
- The reference layer (`../reference/`) preserves salvaged ideas but is explicitly **not** build authority.
- CLAUDE.md points sessions at this structure, not the archived jungle.

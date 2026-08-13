# 0018 — Feature register and planning continuity

**Status:** Accepted (2026-08-13)

## Context

The 281-capability reconciliation found 60 studio-scope missing capabilities and 40 genuine judgment calls. The reconciliation is necessary provenance, but as a reference report it is too easy to bypass during later planning. That would recreate the omission it was made to prevent.

## Decision

1. `docs/studio/FEATURE-REGISTER.md` is the canonical identity and disposition ledger for every recovered Bucket B and Bucket D capability. Each retains its stable `FR-U###` ID and row forever.
2. Ownership is deliberately split: the Register owns recovered-capability identity and disposition; `roadmap.md` owns sequence; `NOW.md` owns active work and stop conditions; ADRs own binding decisions; the reconciliation report and archived union own provenance.
3. A recovered capability may change disposition, but cannot disappear. A `next` or `sequenced` row names a sequence, a `shipped` row names evidence, and a `cut/out-of-scope` row names the ADR that made that decision.
4. Any change to a recovered capability's status is made in the same commit as its roadmap/NOW/ADR change. Roadmap references use `FR-U###` IDs rather than restating a capability without a trace.
5. `tools/check-studio-feature-register.mjs`, called by `pnpm run studio:feature-register` and `studio:verify`, validates the 60/40 inventory, IDs, dispositions, evidence, roadmap references, and mandatory resume paths.

## Consequences

- The register is an additive guard for ADR 0006's knowledge-base discipline and ADR 0008's no-quiet-omission rule; it does not replace either.
- The register does not authorize implementation. `NOW.md`, the roadmap, and owner approval still bound a work session.
- The launcher must be a current cold-start entry point, not a historical implementation prompt whose old checkpoint could misroute a new session.

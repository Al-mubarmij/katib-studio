# ADR 0241 — Pattern and journey records keep their own index

- **Status:** Accepted (2026-09-25). Changes ADR 0221's level 6 for one subfolder and ADR 0237's C-0 row, both rewritten to match.
- **Date:** 2026-09-25
- **Numbering:** 0241, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0221 (the record's levels, and `reference/INDEX.md` with its 32,000-byte budget), ADR 0237 (a pattern record for every surface, a journey record for every path).

## Context

ADR 0237 gives every surface a pattern record and every journey a journey record, and the rule is being applied to the whole studio: 40 surfaces on the frozen list, their journeys, and the passes of 2026-09-25 on the brief, materials, sections and an Arabic project. On 2026-09-25, `reference/INDEX.md` reached 31,997 of its 32,000 bytes, with 59 pattern and journey rows among its 280. Two filings that night made room by archiving 26 finished files, and the next pass was about to need more. The index's own rule answers a full index by archiving, but a pattern record is not history while its surface stands. That rule was written for evidence files, not for a record class that grows by design.

## Decision

1. The pattern and journey records under `reference/patterns/` have their rows in `reference/patterns/INDEX.md`, one row per record, with paths relative to that folder. `reference/INDEX.md` keeps one row pointing to it, under Pattern.
2. `records-reachability.test.ts` checks that a file under `reference/patterns/` has its row in `patterns/INDEX.md`, and that every other file under `reference/` has its row in `reference/INDEX.md`.
3. `patterns/INDEX.md` has a budget of 16,000 bytes in `records.test.ts`. A record a later one replaces carries a banner naming its successor, or moves to the archive.

## Consequences

`reference/INDEX.md` drops to about 26,500 bytes and stays an index of evidence by genre. The pattern records can grow with the studio without pushing evidence out. At about 105 bytes a row, the new budget holds some 150 records, roughly three times today's count.

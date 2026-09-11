# Documentation — the map

_Restructured 2026-08-12 (ADR 0006) and re-cut 2026-09-11 (ADR 0221). This file says which corpus is which and how a decision is cited. The studio's record, one file per level, is the table in [`../CLAUDE.md`](../CLAUDE.md); a session starts there, not here._

## The three corpora

| Corpus | Where | Status |
|---|---|---|
| **Studio**, the multi-format writing tool built now | [`studio/`](studio/) | **Authoritative.** |
| **Deewan / Show**, the episode backend and its design record; a separate later product (analytics, not writing; ADR 0009) | `DEVIATIONS.md`, `studio-merge/`, `phase-evidence/`, `reconstruction-plan/`, `PRODUCT-INTENT-JOURNEY.md` | **Live for the show project.** Referenced by real API code; not archived. |
| **Superseded planning** | [`_archive/`](_archive/), one folder per date, each with a `_WHY-ARCHIVED.md` | **History only.** Never deleted; salvaged ideas live in `studio/reference/`. |

## The studio's record (ADR 0221)

One file per level, each with an owner question, a byte budget and the moment it is read: [`studio/product/CHARTER.md`](studio/product/CHARTER.md) for the vision and the principles; [`studio/roadmap.md`](studio/roadmap.md) for sequence and priority as one ranked table; [`studio/NOW.md`](studio/NOW.md) for the destination, the gap and the active row; [`studio/LOG.md`](studio/LOG.md) for what landed and what deviated, one line each; [`studio/decisions/`](studio/decisions/) for every decision, one ADR each, its Decision section always current; the registers, [`studio/FEATURE-REGISTER.md`](studio/FEATURE-REGISTER.md), [`studio/OPEN-QUESTIONS.md`](studio/OPEN-QUESTIONS.md) and [`studio/research/INDEX.md`](studio/research/INDEX.md), each opened at its own moment; and [`studio/reference/`](studio/reference/), which is evidence and never authority. [`studio/HANDOFF.md`](studio/HANDOFF.md) holds the constraints and the checklist for each of the four moments. [`studio/OVERVIEW.md`](studio/OVERVIEW.md) describes what is built, in plain English, for a person.

[`studio/STUDIO-IDEA-ATLAS.md`](studio/STUDIO-IDEA-ATLAS.md) is durable candidate memory with stable ids and merge guidance, consulted after the record and never an approved scope, sequence or instruction. Its research: [`studio/reference/studio-borrowing-research-2026-08-13.md`](studio/reference/studio-borrowing-research-2026-08-13.md), [`-02`](studio/reference/studio-borrowing-research-2026-08-13-02.md), [`-03`](studio/reference/studio-borrowing-research-2026-08-13-03.md), [`-04`](studio/reference/studio-borrowing-research-2026-08-13-04.md), [`-05`](studio/reference/studio-borrowing-research-2026-08-13-05.md), [`-06`](studio/reference/studio-borrowing-research-2026-08-13-06.md), [`-07`](studio/reference/studio-borrowing-research-2026-08-14-07.md), [`-08`](studio/reference/studio-borrowing-research-2026-08-14-08.md), [`-09`](studio/reference/studio-borrowing-research-2026-08-14-09.md), [`-10`](studio/reference/studio-borrowing-research-2026-08-14-10.md), [`-11`](studio/reference/studio-borrowing-research-2026-08-14-11.md). The launch bundle is [`studio/360/INDEX.md`](studio/360/INDEX.md), reference only; its rulings were absorbed into ADRs by ADR 0181.

## The stop-rule (ADR 0006)

> No new planning document may be created until the previous one has been checked against one real, owner-observed piece of working software.

Katib's own audit found its planning outran its shipping. The recorded exception of 2026-08-13: the atlas and its supporting research, commissioned by the owner as durable brainstorming; they amend nothing and authorize nothing. Since 2026-09-11 the rule has a guard: a census in `apps/studio/src/app/records.test.ts` fails the build on a top-level `docs/studio/*.md` file no ADR named (ADR 0221 rule 8).

## Decision ids are namespaced

Decision ids collide across projects (`DEVIATIONS.md` D-029 and Katib's old D-029 are unrelated). Never cite a bare `D-0xx`. Studio ADRs are `NNNN` under `studio/decisions/`, the number claimed on the `adr-numbers` ledger before the ADR is written (ADR 0185). Deewan/show decisions are `DEV-D-0xx` in `DEVIATIONS.md`. Always name the file.

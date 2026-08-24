# Documentation — source-of-truth map

_Last restructured: 2026-08-12. This file says what is authoritative, what is reference, and what is archived. Read it before trusting any other doc._

This repo accumulated ~147 planning documents across three overlapping eras with no single source of truth. A 2026-08-12 audit (see `studio/reference/audit-2026-08-12.md`) confirmed good ideas were being lost between plan versions. This structure exists to stop that. It follows two established conventions: **ADR** (Architecture Decision Records — append-only, never rewritten) for decisions, and a **Diátaxis-style split** (product / decisions / architecture / reference) for everything else.

## The three corpora

| Corpus | Where | Status |
|---|---|---|
| **Studio** — the multi-format writing tool we build now | [`studio/`](studio/) | **AUTHORITATIVE.** Start here. |
| **Deewan / Show** — the existing episode backend + its design record; becomes a *separate personalized project later* (analytics + AI recs, not writing) | `DEVIATIONS.md`, `studio-merge/`, `phase-evidence/`, `reconstruction-plan/`, `../spec/`, `../contracts/`, `PRODUCT-INTENT-JOURNEY.md` | **LIVE for the show project.** Referenced by real API code — do not archive. Migrates to `apps/show/` when that project splits off. |
| **Superseded planning** — the old writing-studio brainstorming jungle | [`_archive/2026-08-12/`](_archive/2026-08-12/) | **HISTORY ONLY.** Never deleted (preserves lineage). Salvaged ideas live in `studio/reference/`. |

## Reading path for the Studio (replaces the old "read these four docs")

1. [`studio/product/CHARTER.md`](studio/product/CHARTER.md) — what this is, scope, principles, anti-goals (the north star; changes rarely).
2. [`studio/decisions/`](studio/decisions/) — every binding decision as an ADR, append-only.
3. [`studio/architecture/`](studio/architecture/) — how it's built (core + packs).
4. [`studio/NOW.md`](studio/NOW.md) — the window: current verified state + the live stop boundary (ADR 0109; older entries in `studio/reference/now-archive-2026-08.md`).
5. [`studio/FEATURE-REGISTER.md`](studio/FEATURE-REGISTER.md) — permanent identity and disposition for every recovered capability; read before planning, selecting, or changing one.
6. [`studio/roadmap.md`](studio/roadmap.md) — the sequenced build (walking skeleton → core → ROI).
7. [`studio/reference/`](studio/reference/) — the salvaged idea catalog + the audit. **Reference, not authority** — build authority is the six above.

For future-studio ideation or reconciliation, consult [`studio/STUDIO-IDEA-ATLAS.md`](studio/STUDIO-IDEA-ATLAS.md) **after** the authoritative records. It is durable candidate memory with stable IDs and merge guidance, not an approved scope, sequence, or implementation instruction. Its supporting research lives in [`studio/reference/studio-borrowing-research-2026-08-13.md`](studio/reference/studio-borrowing-research-2026-08-13.md), [`studio/reference/studio-borrowing-research-2026-08-13-02.md`](studio/reference/studio-borrowing-research-2026-08-13-02.md), [`studio/reference/studio-borrowing-research-2026-08-13-03.md`](studio/reference/studio-borrowing-research-2026-08-13-03.md), [`studio/reference/studio-borrowing-research-2026-08-13-04.md`](studio/reference/studio-borrowing-research-2026-08-13-04.md), [`studio/reference/studio-borrowing-research-2026-08-13-05.md`](studio/reference/studio-borrowing-research-2026-08-13-05.md), [`studio/reference/studio-borrowing-research-2026-08-13-06.md`](studio/reference/studio-borrowing-research-2026-08-13-06.md), [`studio/reference/studio-borrowing-research-2026-08-14-07.md`](studio/reference/studio-borrowing-research-2026-08-14-07.md), [`studio/reference/studio-borrowing-research-2026-08-14-08.md`](studio/reference/studio-borrowing-research-2026-08-14-08.md), [`studio/reference/studio-borrowing-research-2026-08-14-09.md`](studio/reference/studio-borrowing-research-2026-08-14-09.md), [`studio/reference/studio-borrowing-research-2026-08-14-10.md`](studio/reference/studio-borrowing-research-2026-08-14-10.md), and [`studio/reference/studio-borrowing-research-2026-08-14-11.md`](studio/reference/studio-borrowing-research-2026-08-14-11.md).

## The stop-rule (why the jungle happened, and how we prevent it)

> **No new planning document may be created until the previous one has been checked against one real, owner-observed piece of working software.**

Katib's own audit found its planning outran its shipping (weeks of docs, ~0 shipped). We keep the discipline (ADRs, one NOW file, an honest reference layer) but bound it with this rule.

**Recorded owner-authorized exception, 2026-08-13:** the owner explicitly commissioned broad, durable brainstorming so candidate studio ideas would not be buried in chat or scattered files. `studio/STUDIO-IDEA-ATLAS.md` and its dated supporting research are that reference capture. They do not amend the roadmap, Feature Register, NOW sequence, or ADRs and do not authorize implementation.

## Decision-ID namespacing (a real bug we hit)

Decision IDs collide across projects (`deewan-local`'s `DEVIATIONS.md` D-029 ≠ Katib's `DECISIONS.md` D-029 — unrelated decisions, same number). **Never cite a bare `D-0xx`.** Studio ADRs are numbered `NNNN` under `studio/decisions/`. Deewan/show decisions stay as `DEV-D-0xx` in `DEVIATIONS.md`. Always name the file.

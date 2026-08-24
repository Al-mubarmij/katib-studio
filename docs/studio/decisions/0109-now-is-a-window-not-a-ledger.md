# 0109 — NOW.md is a window, not a ledger

**Status:** Accepted (2026-08-24, owner-directed — "the now.md is absurd, it's very large and unnecessary to read every session; fix the root of it"). Extends the records discipline of ADR 0006 and the executable-guard posture of ADR 0046.

## Context

`NOW.md` is read at the start of every session; its whole job is "what is true right now and where is the boundary." By 2026-08-24 it had grown to **367 KB / 55,259 words — 41 dated entries plus a second, older per-unit ledger in its own standing sections** — larger than the tooling's single-read limit, which means the one file that must be readable first could not be read at all. Worse, the fossilised standing sections at the bottom (a "Current verified state" and a stop boundary frozen on 2026-08-17/18) contradicted the entries above them: they still called D1 open, FR-U059 undecided, and N8 future work, all long shipped. The same disease hit `HANDOFF.md` earlier (~36k words, consolidated 2026-08-23) — the root cause in both cases is the same: **entries are appended per unit and nothing ever leaves, even though every unit's authoritative record is already its ADR**, so the file duplicates the decisions record at ever-growing length. The session-start reading ritual totalled ~520 KB across five files.

## Decision

1. **NOW.md is the WINDOW**: the current verified state, the live stop boundary, and the last few shipped units (three full entries plus a one-line tail) — nothing else. A unit's full record is its ADR; NOW.md points, it does not duplicate.
2. **Archiving is part of landing an entry.** When a new entry is added, entries beyond the window move VERBATIM to `reference/now-archive-*.md` **in the same commit**. Nothing is deleted, ever — `reference/` is exactly the "history, not authority" home the records already define. The 2026-08-24 move preserved all 41 entries and the old standing sections byte-for-byte in `reference/now-archive-2026-08.md`.
3. **The rule is executable, not advisory** (ADR 0046's lesson: written rules did not hold here, executable ones did). `apps/studio/src/app/records.test.ts` holds a small DATA table of byte budgets for the session-start records — `NOW.md` and `HANDOFF.md` — and fails the ordinary test gate when one is exceeded. The failure message says the fix is to ARCHIVE, never to thin the writing. `CLAUDE.md` is deliberately unguarded: it is the owner's launcher and a build must never fail because the owner added words to their own file.
4. **One fact, one home, applied to state**: the live stop boundary lives in NOW.md ONLY. `HANDOFF.md`'s own "Stop boundary" and per-unit "Verified current state" blocks — both duplicating NOW/ADRs and both stale — became pointers; HANDOFF keeps what is uniquely its own: the non-negotiable working constraints, the seven-times-evidenced harness-blindness list, the infra-stall mitigation, and the run/verify commands.
5. **The session-start ritual is two files, not five.** `CLAUDE.md` (auto-loaded) names HANDOFF.md and NOW.md as the required reads; `FEATURE-REGISTER.md` is read before touching a recovered feature, and `OPEN-QUESTIONS.md` §A is raised early in a session — both on demand, per their own stated purposes, not as session-start tolls. CLAUDE.md's stale "Current state (2026-08-18)" narrative (superseded by ~90 ADRs) became a three-line pointer.

## Consequences

- Session-start reading drops from ~520 KB to ~60 KB (CLAUDE ~20 KB auto-loaded + HANDOFF ~20 KB + NOW ~8 KB), and NOW.md is again readable in one glance — which is the whole point of its existence.
- History is intact twice over: verbatim in the archive, authoritatively in the ADRs, and forever in git.
- The budget guard adds one more row-shaped exception table to maintain; the budgets (NOW 20 KB, HANDOFF 48 KB) are generous enough that the guard fires on genuine accumulation, not on one long entry.
- **Cost accepted knowingly:** a reader of the archive must know its standing sections are a historical snapshot; the archive's own header says so.

## Stated limit

The guard measures SIZE, not staleness — a small file can still be wrong. The defence for that stays what it has always been: ADR 0006's check-against-working-software, and the owner's live decisions outranking every record.

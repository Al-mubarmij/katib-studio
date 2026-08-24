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

## Addendum (2026-08-24) — the same treatment for the rest of the record, on an audited inventory

The owner asked whether NOW.md was the only file needing the fix. It was not. A Sonnet inventory pass classified every section of `roadmap.md` and every row of `OPEN-QUESTIONS.md` against the ADRs, and found the same disease plus something worse: **stale rows contradicting the shipped record** — the roadmap still carried an unchecked teleprompter-options row (shipped, ADRs 0083/0084), clauses calling P7 Feature C deferred (shipped, ADR 0091) and `FR-U059`'s preflight unbuilt (shipped, N7/ADR 0036), a Batch C list of defects mostly since closed (ADRs 0096/0108/0061), an `apps/deewan` framing predating the owner's 2026-08-20 own-repository split, and one paragraph duplicated verbatim. OPEN-QUESTIONS held five fully-resolved rows in its open queues plus one (B2) whose premise ADR 0077 had deleted.

What changed, all in one commit:

1. **`roadmap.md` became a live-only window** (117 KB → ~9 KB): the full old text moved VERBATIM to `reference/roadmap-archive-2026-08.md`, whose header names the stale statuses it preserves; the live file states that the end-to-end goal is MET (P13; Batch D closed by ADR 0100), lists the pending owner decisions, the named grounded debt, the never-built Phase 3/4 rows, the later bucket (every `FR-U###` mention kept for the register guard), and the show product's own-repo status as the owner decision it is. `records.test.ts` gains a 48 KB budget row for it.
2. **`OPEN-QUESTIONS.md` queues became honest**: A9, B7d, B7i, B10, B11 (all resolved, each citing its ADR) moved to §C — the file's own answered tier — and B2 moved there as MOOT (ADR 0077 cut the field it points at); C-072's role half is marked shipped (ADR 0097), leaving only the P9 seed-shape decision; a dated reconciliation line records the pass. The file is deliberately NOT budget-guarded: §C self-archives by design and the queues shrink when the owner answers.
3. **`LAUNCHER-PROMPT.md` became a supersession stub**: it scripted a seven-document cold start that competed with §5's two-file ritual and had already drifted stale; the register guard's mechanical checks on it (title, register path, planning-not-authorization phrase) are all preserved by the stub. `next-phase-prompts-2026-08-17.md` (zero inbound references, all its phases shipped) moved to `reference/`.
4. **Left alone on purpose**: `FEATURE-REGISTER.md` (its size is its 100 permanent rows plus per-phase no-drift notes, it is tool-guarded, and it is off the session-start path — though its "Recorded…" blocks accumulate per phase and may warrant this treatment later, noted not done); `next-phases-proposal-2026-08-17.md` (correctly self-labelled "evidence, not authority", still cited by five ADRs); `OVERVIEW.md` and `STUDIO-IDEA-ATLAS.md` (working reference and candidate memory, each doing its declared job).

Same stated limit as the parent decision, sharpened by what this pass found: the guards measure SIZE, and size was never the worst symptom — the stale "pending" rows were. The defence against those stays ADR 0006's check-against-working-software, which is exactly the check this addendum ran.

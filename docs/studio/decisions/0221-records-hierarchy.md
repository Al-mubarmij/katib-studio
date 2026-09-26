# ADR 0221 — The record is a hierarchy: one file per level, each with an owner question, a size, a moment and an update rule

- **Status:** Accepted (2026-09-11, owner directive: "i want an audit for all of the files … remove the redundancies and clear the contradiction and keep the information in a hierarchy that's accessible for every session … no order of things and no priorities no archiving no measuring against the plan no way to track deviation"; then "now start, go full gear").
- **Date:** 2026-09-11
- **Numbering:** 0221, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it. The number had been claimed once before, for a preview lens, and released the same hour; this is its first file.
- **Supersedes:** ADR 0006's line that an ADR is "append-only, never rewritten" (the Decision section is kept current from here, §2 rule 3, and the old text stays below as dated history); ADR 0109 §3's exclusion of CLAUDE.md from the byte budgets; ADR 0154's NOW.md shape of six sections (NOW is three sections from here, and the hook prints the log's tail in place of a fourth); the reading path in `docs/README.md` that opened with the Charter while CLAUDE.md opened with NOW. Each of those files carries a line pointing here, in this commit.
- **Extends:** ADR 0046 (executable rules over written ones), ADR 0109 (byte budgets), ADR 0154 (the destination leads, every file has a reader), ADR 0168 (the two open-questions files), ADR 0185 (the numbering ledger), ADR 0220 (a unit commits on `main`).

## Context: what the audit measured

The audit of 2026-09-10 read every record but the 137 research entries: the law files and their guards, the registers, 221 decisions, 171 reference files, the atlas, the 360 bundle and 55 memory files. Its finding: the hierarchy existed on paper and failed in practice, for five reasons.

1. **Size.** A session was put in front of about 76 KB before any work: CLAUDE.md at 29.6 KB, the hook's print of NOW §1 to §3 at 19.8 KB, then NOW again in full at 19.4 KB, then HANDOFF at 7.2 KB. The files it was told to open "on demand" were 46, 69, 79 and 401 KB.
2. **Append-only updates.** Corrections went below the text they corrected. In at least eleven decisions the first Decision section was dead and the truth sat in a later addendum. ADR 0148 stated four accent colours in one file. The feature register carried 163 lines of dated prose above its table and still opened with "Next: prove one deterministic Production Packet", written around 2026-08-16.
3. **Supersession written forward, never back.** Six decisions were superseded and never told: a reader of ADR 0025, 0031, 0032, 0036, 0160 or 0163 alone would build something the studio no longer has.
4. **Three files each named the next thing, and no file kept deviation.** The roadmap said C1; the register said the packet; NOW said unit 1. Two were stale. Deviation was a paragraph pasted under seven rows, in two files, and a list nowhere.
5. **Evidence that read as a plan.** Ten reference files read as a live plan or spec and were not; six launcher files each called themselves the entry point and were cited by nothing.

What worked and stays: the byte budgets, the numbering ledger (which agreed with the disk completely), the reachability test, the research index with no dangling row, every 360 ruling absorbed into an ADR, and the record's habit of same-day self-correction.

The audit and its nine inventories were delivered to the owner as files on 2026-09-10 and are not in the repository; this ADR carries what decides anything.

## Decision

### 1. The hierarchy

One file per level. Each has one owner question, a byte budget, a moment it is read, and an update rule. Nothing is read at session start except what the hook prints.

| Level | File | Owns | Budget | Read when | Update rule |
|---|---|---|---|---|---|
| 0 | `product/CHARTER.md` | the vision and every principle | 8,000 | for a principle; §1 of NOW quotes it | rewritten only by an ADR; the only home of a principle |
| 1 | `roadmap.md` | sequence and priority: one ranked table of rows, each with id, family, title, state, what remains, ADR, date | 32,000 | before a build | rewritten in place; no narrative; a deviation is a state and a log line; over budget, landed rows leave to the log oldest first |
| 2 | `NOW.md` | §1 the destination (owner text), §2 the gap table, §3 the active unit as a roadmap row id with its stop line | 12,000 | every session, printed whole by the hook | rewritten; carries no landed-unit narrative; entries leaving the window go verbatim to `reference/now-archive-*.md` |
| 3 | `LOG.md` | one line per landed unit, deviation, fix, records change, refusal or ruling: date, row, kind, what, ADR, commit | 32,000 | before a git claim, before a record; its last ten lines are printed by the hook | append-only by design; over budget, the oldest lines rotate verbatim to `reference/log-<YYYY-MM>.md` |
| 4 | `decisions/NNNN-*.md` | one decision each; the Decision section is always the current state; addenda below are dated history; a superseded ADR's Status names its successor | none per file; `README.md` one line per ADR | when a roadmap row or a code comment names it | Decision rewritten to the current state; history appended; supersession written back (R2 adds the guard) |
| 5 | `FEATURE-REGISTER.md` · `open-questions/A-*.md` · `open-questions/B-*.md` · `research/INDEX.md` | recovered capabilities · what waits on the owner · what a phase left open on purpose · what was researched | 48,000 · 28,000 · 32,000 · 40,000 | before touching a recovered feature · session start, titles printed by the hook · before hand-off · before any web search | tables only; sorted newest first, with a "raise first" row at the top; a row leaves verbatim to its archive in the commit that answers it |
| 6 | `reference/` with `INDEX.md` (R3) | evidence by genre: grounding, walkthrough, assessment, research pass, archive; each row names the ADR or row it feeds | index 32,000 | only when a row or an ADR names the file | a superseded file carries a one-line banner naming its successor or moves to `docs/_archive/<date>/`; the reachability guard requires an index row (R3); pattern and journey records keep their own index, `reference/patterns/INDEX.md`, 16,000 (ADR 0241) |
| law | `CLAUDE.md` | this table, the working rules as one-line pointers, the commit gate and the deploy mechanics | 8,000 | auto-loaded | a principle goes to the Charter, a constraint to HANDOFF, a rule that is a decision to an ADR; nothing is added here that an ADR does not own |
| law | `HANDOFF.md` | the constraints, and four checklists: before a build, before touching a feature, before hand-off, before writing a record | 12,000 | at the moment each applies; `/checklist <moment>` walks one | rewritten |
| memory | `~/.claude` memory | only what the repository does not hold: how to work with the owner, harness gotchas, the model split | index one line per file | recalled by relevance | a memory that becomes a repository line is deleted the same session (R5) |

The session-start load becomes CLAUDE.md at under 8 KB plus the hook's print of NOW, the log's last ten lines, HEAD, the tree state and the owner-queue titles: about 22 KB, from 76. The hook no longer tells the session to re-read what it printed.

### 2. Document control, ten rules

1. **One fact, one home.** A principle lives in the Charter, a constraint in HANDOFF, a decision in an ADR, a sequence in the roadmap, a state in NOW, a landing in the log. Every other file points. Written, not executable; the budgets make restating expensive.
2. **Supersession is written back.** An ADR whose head says "Supersedes NNNN" fails the gate unless NNNN's Status line names it. Executable, in `check-adr-numbers.mjs`, added by R2.
3. **The Decision section is current.** When an addendum changes a decision, the Decision section is rewritten to the new state in the same commit and the addendum stays below as dated history. The README index line is the Decision's first sentence. R2 applies this to the eleven ADRs the audit found.
4. **Every record has a size or an index row.** CLAUDE.md, the roadmap, the log and the decisions README join the budget guard (`records.test.ts`). Every reference file gets an index row or the reachability test fails (R3). A file over budget answers by moving lines to the log or the archive, never by thinning the writing and never by raising a budget without an ADR.
5. **The active unit has one name.** NOW §3 carries a roadmap row id. The roadmap carries no sentence about NOW. The feature register carries no "Next".
6. **Deviation is a log line.** A unit that lands differently from its row gets a log line of kind `deviated` and the row's state becomes `deviated` with what remains in its cell. No inline re-read paragraphs under rows.
7. **A found contradiction is fixed in the same commit** by rewriting the losing file. A third statement is never added.
8. **No new top-level record without an ADR.** A census of `docs/studio/*.md` in `records.test.ts` fails on an unlisted file. ADR 0006's stop-rule stands: no new plan while the last one is unmeasured.
9. **Research and grounding land as evidence.** An entry gets an index row and a line naming the unit it feeds. Its findings enter the plan only through a ruling recorded in an ADR, never by editing a plan's prose. Part 5 §11 of the copywriting solution is the pattern this closes.
10. **A rule sessions must follow is an ADR or a HANDOFF line, never a CLAUDE.md paragraph born from a scolding.** The seven such paragraphs are ADR 0222 from this commit.

### 3. What this unit (R1) changed, and what the next four do

R1, this commit: this ADR and ADR 0222; CLAUDE.md rewritten under 8 KB; HANDOFF rewritten to the constraints and the four checklists, with `/checklist` as the skill that walks one; NOW cut to three sections, its landed narrative moved verbatim to `reference/now-archive-2026-09.md`; `LOG.md` created and seeded from the archives, the decisions index and git, with August rotated to `reference/log-2026-08.md`; the roadmap re-cut to the ranked table, its deviations logged, its two "NOW carries C1" sentences gone; the feature register's preface moved to `reference/feature-register-preface-2026-08.md` and its "Next" removed; both open-questions files sorted; the research index's misnamed section renamed; `docs/README.md` rewritten to point at the table; `LAUNCHER-PROMPT.md`, `architecture/OVERVIEW.md` and `next-phases-proposal-2026-08-17.md` archived to `docs/_archive/2026-09-11/`, and the feature-register guard's launcher check moved to CLAUDE.md and HANDOFF; the hook printing NOW whole and the log's tail; the budgets and the census in `records.test.ts`. No application code changed.

The roadmap carries the rest as rows R2 to R5, each one commit: **R2** decisions (Status written back in ADR 0025, 0031, 0032, 0036, 0160, 0163; Decision sections rewritten in 0120, 0121, 0148, 0151; ADR 0013's Navigator paragraph replaced by a pointer to 0023; ADR 0007's label annotated; the 0001 versus 0009 citation resolved; the supersession guard; the README to one line per ADR under a budget). **R3** reference (`reference/INDEX.md` by genre; the six launchers, the four 2026-08-22 groundings, `efficient-build-mode`, the WORKING buildplan and the GitHub migration runbook archived; banners on `HANDOFF-NEXT.md`, the three website specs, `continuation-playbook`, `unbuilt-inventory` and `owner-feedback-2026-08-27`; the reachability guard requiring an index row). **R4** atlas and 360 (the research-pass count in `00-START-HERE.md`; the Facebook caveat stated once). **R5** memory (the nine old-Deewan files and the twelve CLAUDE.md duplicates deleted; three rewritten; the index rebuilt).

### 4. What waits on the owner

Named in the audit and not decided here: whether the native mobile shell of ADR 0110 is still the plan against the phone wall of ADR 0150 (the acceptance file assumes yes; settled by ADR 0247 on 2026-09-26: the phone's own shape, built in four units, and the wall lifts when it is built); whether `reference/visual-identity-concepts-2026-08-27.md` goes to the owner queue or closes; and the 31 MB of downloaded documents, which remain A24's question. Five ADRs the inventories flagged as unresolvable without the owner (0014, 0025, 0031, 0091, 0145) are resolved in R2 by `git blame` under ADR 0222 §2 first; only what blame cannot settle comes back.

## Consequences

- A session that plans reads a ranked table and a log, not six launcher files and 750 KB of prose archives. A session that lands a unit changes one row's state and appends one log line; when it deviates, the same two edits say so.
- The hook prints everything a session needs at start. CLAUDE.md's "then read NOW in full" instruction is gone because the hook already printed it.
- Rewriting a Decision section is now the rule, so the decisions README can be one line per ADR (R2) and a reader of any ADR gets the current state from its Decision and the path to it from the addenda.
- Four files got smaller by moving text, not by deleting it: the register's preface, NOW's narrative, the roadmap's narrative (as log lines, with the prose already in the roadmap archives) and the three archived entry points all remain on disk verbatim.
- A memory file, a CLAUDE.md paragraph and an ADR no longer say the same thing in three places. From here a rule has one home and the others point.

## Stated limits

Rules 1, 5, 6, 7, 9 and 10 are written, not executable; the budgets and the census make the cheap violations expensive and a person reading the record catches the rest. The log's seed was built from git and the archives by an agent and spot-checked, not re-derived line by line; a line that is wrong is corrected in place with a `fixed` line beneath it, never deleted. The roadmap's re-cut kept every row the old file named (ADR 0008) but collapsed complete families to one row each; the archives hold their full text. The supersession guard and the reference index are R2 and R3, not this commit, so for a few days rule 2 and rule 4's index half are written only.

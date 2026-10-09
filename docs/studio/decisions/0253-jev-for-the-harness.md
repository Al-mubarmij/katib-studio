# ADR 0253 — Jev answers the harness's small questions, where it measured well, and never blocks

- **Status:** Accepted (2026-10-09).
- **Date:** 2026-10-09
- **Numbering:** 0253, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Authority:** the owner, 2026-10-09: "i need you to use jev as part of your harness to make better faster decisions when developing the studio, for all usecases of jev i need them applied and even forced that you do ... i also noticed computer use with you takes very long time and i saw that jev can be very quick with it so i need you to solve this".
- **Builds on:** ADR 0222 §8 (every string is read against the signs of AI writing), ADR 0246 (a unit is proved by real-browser checks), ADR 0159 (research is kept), ADR 0004 (no scores in the product).
- **Evidence:** `research/jev-for-the-harness.md`.

## Context

Jev is TypeSafe's `jev-1.13.0`: it answers a narrow question about a short text with a probability, in about 0.35 s, for USD 0.042 per million tokens read. It writes nothing and reads no pictures. The owner's other project uses it and measured where it is good and bad (`~/Downloads/tandem/docs/jev.md`).

A session here makes the same small judgements many times a day: does this string read as AI-written, will the owner understand this line, is this failure a timeout, must the share Worker deploy first. Each one now costs a turn of the session's own model, or is skipped.

Six such judgements were measured on this repo's own text (`research/jev-for-the-harness.md` §5). Jev was worth asking for three and for reading a screen as text. For the other three a rule in code did as well or better, for nothing.

## Decision

1. **Jev is part of the harness, for building the studio only.** It is never in the product: no writer's words go to it, and the studio shows no score (ADR 0004).
2. **One client, `tools/studio-jev.mjs`** (`pnpm run studio:jev <set>`), with its questions, thresholds and grades in `tools/studio-jev.questions.json` and its commands on one page, `tools/studio-jev.md`:
   - It never blocks and never throws. No key, no network, an error or no answer in 2 s all print "not answered", and the session carries on as before. "Not answered" is never "no".
   - A probability from 0.3 up to the question's own threshold is "unsure", and the session decides.
   - The key is read at run time from `TYPESAFE_API_KEY`, or from the tandem project's `.env`. It is never printed, copied into this repository, committed or put in a URL.
3. **A question is graded from a measurement before it is used**, as tandem grades its own:

   | Set | Grade | What it does |
   |---|---|---|
   | `aiwriting` | pre-screen | Jev and a rule flag a string to re-read against `reference/ai-writing-signs.md`. Neither clears one. |
   | `jargon` | use | Jev at 0.7, and a rule, flag a line the owner would not follow. |
   | `claims` | second-opinion | Jev at 0.8 says whether a claim outruns its proof. Asked by hand. |
   | `screen` | use | Jev says whether a sentence is true of a screen read as its accessibility tree (`pnpm run studio:jev-screen`). |
   | `flake`, `form`, `share`, `logline` | code | A rule in code answers. Jev is not asked. |

   A new question joins only with a labelled file of at least thirty rows from this repo and its numbers in the config. `jevHarness.test.ts` fails the gate otherwise.
4. **The checks run where the work happens, through one hook, `tools/studio-jev-hook.mjs`.** It prints a note the session reads and exits 0 always:
   - after a write to a file that holds words a writer or a visitor reads, the new strings are read by `aiwriting`;
   - after a write to the owner's queue (`open-questions/A-*.md`), the new sentences are read by `jargon`;
   - after a commit lands, the subject is read by `form`, the changed files by `share` (the Worker deploys first), and new `LOG.md` rows by `logline`;
   - after a test run fails, `flake` counts the timeouts to re-run alone.
5. **The hook is turned on by one entry in `.claude/settings.json`**, kept ready in `tools/studio-jev-hook.settings.json`. The builder of this unit was an agent, and an agent does not change a session's settings on another agent's word, so the entry is the main session's to add on the owner's order.
6. **A session's rules, from this ADR:**
   - A report or a question for the owner goes through `pnpm run studio:jev jargon --lines` before it is sent, and each flagged line is rewritten from the user's seat.
   - A question about what a screen holds is asked with `pnpm run studio:jev-screen` before the Browser pane is opened for it. What a unit must prove stays a Playwright check in its spec (ADR 0246), and how a screen looks stays a saved picture read once and the owner's own look.
   - A flag is a reason to re-read. Nothing is landed, reverted or reported on Jev's answer alone.

## What is not built, on purpose

- **No check on the session's last reply.** A hook there can speak to the session only by stopping it and making it answer again. With the jargon labels as they are, nearly every technical reply would be stopped, which slows the work the owner wants faster.
- **No hook on an agent's report.** The claim question measured on written pairs only.
- **No context compaction, permission classifier or model router** from the Made with Jev catalogue. The first sends every session's transcript to a third party and has no published proof that work survives it; the second changes permission settings; the third has no labelled briefs to measure on. Each is the owner's call (`research/jev-for-the-harness.md` §4).
- **No browser agent driven by Jev.** A walk that proves a unit is a script, and a script needs no decisions made for it.

## Stated limits

- The jargon labels, the claim pairs and the screen expectations were written by the model that built this, and no person has checked them. The sets hold 33 to 64 rows.
- Jev moved a row or two between two runs on the same set. No second decimal here means anything.
- The `aiwriting` question is for interface strings only. Over this ADR's own 51 lines it flagged 24, a heading among them.
- Jev reads a screen's words. It cannot see layout, colour or size.
- English is where it is best. Five Arabic strings were measured, too few to say anything.
- Strings of the studio's interface, lines of its records and the accessibility trees of its screens go to TypeSafe's servers when a check runs. TypeSafe says it does not train on requests. A writer's own project never goes.

## Cost

About USD 0.02 for everything measured for this ADR. A day of 500 writes, each with a dozen new strings, is about half a million tokens: about USD 0.02 a day and under USD 1 a month. The bill is on the owner's TypeSafe account, the one tandem uses.

## Consequences

A string with a long dash or a "not this, but that" is pointed at in the same second it is written, and so is a line of jargon in the owner's queue. A commit that changes the share Worker says so when it lands. A failed run says how many of its failures are timeouts. A session can ask what a screen holds in under half a second without a picture. None of it can stop the work.

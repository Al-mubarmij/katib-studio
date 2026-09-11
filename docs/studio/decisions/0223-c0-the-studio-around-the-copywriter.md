# ADR 0223 — C0, the studio around the copywriter, is six instruments the writer operates

- **Status:** Accepted (2026-09-11, under the owner's standing "you recommend and continue", ADR 0202 §3; every ruling here is the session's recommendation and the owner's word overturns it by a line in this file).
- **Date:** 2026-09-11
- **Numbering:** 0223, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0202 (the copywriting family's road), ADR 0193 (job findings), ADR 0194 (Takes), ADR 0207 (the naming gallery and its cull), ADR 0186 (names and terms), ADR 0020 (the material passage link), ADR 0182 (the brief from a file), ADR 0221 (the record's hierarchy), ADR 0222 §3 (instruments, not forms) and §5 (one grounding pass).
- **Answers:** roadmap C0; open-questions A24 (the eleven lines of part 7 §6.2); part 5 §4 and §9 of the copywriting solution, rewritten in place.

## Context

Two plans for C0 were rejected by the owner on 2026-09-10, as "a text editor with templates" and then as "forms". Part 5 §4, the plan both were written from, listed a header, findings, a facts panel, ten bars, lenses and two rails; every item stated a fact or offered an aid, and none was something a writer does to the work. The owner's rule is now ADR 0222 §3: a studio is the instruments the writer operates, named by the operation.

So the plan was rebuilt from evidence, not rewritten. A harvest of the five discovery entries and the briefs catalogue (`reference/c0-operations-harvest-2026-09-11.md`) found 52 operations a copywriter performs on the work, each cited to a finding or a real document; 26 name a real tool; 24 are already in the studio in whole or part. Read against §4, almost every §4 item is the meter of an operation the plan never let the writer perform. Three operations the session had put into earlier plans (comping a line from fragments, rehearsing the campaign as the reader's week, a second bin for spare lines) trace to nothing but the atlas sweep's own suggestions and are retired.

A grounding pass (`reference/c0-grounding-2026-09-11.md`, ADR 0222 §5) then mapped six instruments to the code that ships: 39 shipped controls cited at file and line. It corrected the plan in four places, all now in this ADR: there is no "coverage bar", M1 shipped as job findings in the Findings panel; the Pair lens is not shipped; "Tags" is already a writer-facing word (Packaging) and "route" is not free; and `patterns.test.ts` has no drag-and-drop row, so a cross-surface drag would be the studio's first.

## Decision

### 1. C0 is six instruments

Each is named by what the writer does, with the precedent the corpus recorded and the shipped control it extends. The full form of each is part 5 §4 and its grounding.

1. **Cut the brief to one strategy, and read it back.** Strike two of the brief's three aims; the one left is pinned above every document (the Rule-of-One header becomes the meter of that cut). Write the brief back in your own words on a page the client confirms, marked confirmed with the date. Precedent: IPA and BetterBriefs' "one brief = one strategy" (briefs D1); the read-back on the briefing call (client F7). Extends the brief profile (ADR 0182).
2. **Mine the material.** Mark a phrase in one transcript with a keyword; the same keyword across every transcript is one set; two keywords that mean one thing merge; a passage is inserted into the draft carrying the customer's name and its source. Precedent: the pass over all interviews at once (day F8b), Dovetail's tag board (tools F25), Airstory's clipper (tools F7). Extends the material passage link (ADR 0020). The studio's word is Keyword, not Tag.
3. **Sketch the skeleton, write routes, cull to one.** Lay down the named sequence as empty sections; write two or three whole alternatives from the same brief, side by side; cull to one; the rest stay. Precedent: the wireframe step (day F4); "never send one" against "only the best" (client F5, F13). Extends sections with roles, Takes (ADR 0194) and the cull (ADR 0207). The side-by-side reuses the translations grid, since the Pair lens is not shipped.
4. **Rename a term across the job.** Change a word in Names and terms and every document in the job changes, exact match, marks carried, with a jumpable list of where. Precedent: Spellbook's cross-file term update and the four contract tools (rev F7). Extends ADR 0186, whose Limits named this unit.
5. **Write the house rule as data.** In the brand rail, write a rule in the brand's words with its reason; it fires on the exact span in every document of the job. Precedent: Vale (rev F8), ASD-STE100 (rev F20), the lightweight tone guide written early (day F27, F22). Extends must-say and must-not-say. The brand object that carries rules across jobs is M15's, not C0's.
6. **See a pillar's reach before cutting it; cut an asset out of the Message.** Select a Pillar section and see every asset that carries it, jumpable. The cut already ships as `File ▸ Add document ▸ Add document from <Message>` with the pillars travelling (ADR 0193); nothing is built for it, and a drag would be a second way to do one thing. Extends job findings (ADR 0193).

### 2. Build order, and what "done" means

6 → 4 → 1 → 5 → 2 → 3, the cheapest and fully shipped seam first, the one that lifts a structural cap last. Each instrument is one unit: one ADR, one commit on `main`, one walkthrough run in a fresh tab; the C0 row lands when the six have. Instruments 6 and 4 are disjoint in code and build in parallel. Every unit's brief pins the form from the grounding, cites ADR 0222 §2, §3, §7 and §8, and adds nothing the grounding does not name. A unit is done when a writer meets the instrument (ADR 0202's addendum).

### 3. The A24 rulings

The owner's ruling on part 7 §6.2's eleven lines was pending since 2026-09-06. Under "recommend and continue" (ADR 0202 §3) this ADR rules, and the owner overturns any line by a dated line here.

1. **Originality and AI detection: out.** An AI-detection percentage is a vendor's confidence, a score (ADR 0004); a web match list is a lookup outside the writer's machine. Refused on purpose, so it cannot be dropped by omission (ADR 0008).
2. **The real screenshot against the static frame:** the frame rule stands (ADR 0222 §3a); the departure is named in the grounding and not built.
3. **Scores by law elsewhere:** nothing to build; known.
4. **Claim wording against its proof: in, at the wording line only.** Instrument 5 ships the certainty words beside an unproven claim as a rule the writer can edit; the studio never judges whether the proof holds.
5. **Arabic character counting:** the cap's source line says "unconfirmed for Arabic" until a first-party check; a data fact on `LengthCap` (ADR 0208), its own small unit.
6. **Rhetoric per job kind:** any Arabic rhetoric check is Format data, never document-wide; a later Arabic row.
7. **A performance fact in the next brief: in.** One plain-text field on `brief.campaign`, held like mandatories, never parsed or charted.
8. **The business edge:** revision-round count and the clock are facts the studio can show later; money stays out; not C0.
9. **Options, never one or only the best:** both practices stay on the record; instrument 3 holds routes and the client's pick is the deck's.
10. **The questionnaire or the call:** the brief takes a file already (ADR 0182); nothing to build.
11. **The client-approved blueprint: not in C0.** A review state, with M15's review states as one later unit for both approval moments.

The 31 MB of downloaded third-party documents stay on disk and uncommitted; `research/real-briefs-and-hand-offs.md` is their citable catalogue.

### 4. What is out of C0, said once

The meters of no operation found (the promise lane, the rhythm strip, the reading pull, the Slide lens) stay in part 5 as candidates until an operation is found for them or the owner cuts them. Saying headlines out loud in a room, merging several reviewers' notes, and moving work by putting it somewhere are real practices outside a single writer's tool. A `Take`'s client-facing reason (harvest op 48) is one field on a shipped record and belongs to M6.

## Consequences

- Part 5 §4 is the six instruments; its earlier text is §12 of the same file, verbatim, as history. §9's unit 1 row points here.
- The roadmap's C0 row is `active` with this ADR; each instrument's landing adds a log line and its own ADR.
- A24 leaves the owner queue with these rulings and sits in the archive; A23's three decided calls are untouched.
- Two instruments have no form in the corpus (3 and 6). Instrument 6 takes one targeted web check for the "where used" list and keeps it as a corpus entry; instrument 3 is last, and its skeleton half may already ship (a new Message may open as the named sequence), which its build verifies before writing code.

## Stated limits

The harvest and the grounding were written by agents and spot-checked, not re-derived; a citation found wrong is corrected in the file with a dated line. The build order is a recommendation on cost and dependency, not a measurement. Nothing here changes the video type.

## History

- 2026-09-11: two citations of ADR 0077 for the material passage link corrected to ADR 0020, found by instrument 2's build; 0077 is the cutting of two Material fields.
- 2026-09-11: instrument 3's build verified §1 item 3's skeleton half as ALREADY SHIPPED — a new Message opens on the Format's seeded named sections (`theCampaign.test.ts`) — and corrected the grounding's citation of the campaign's cap from `projectTypes.ts:418` to `:434`. The cap itself is gone with ADR 0231.

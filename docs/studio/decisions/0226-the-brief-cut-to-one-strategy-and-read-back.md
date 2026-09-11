# ADR 0226 — The brief is cut to one aim, and read back for the client to confirm

- **Status:** Accepted
- **Date:** 2026-09-11
- **Numbering:** 0226, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0026 (the brief's contract), ADR 0037 §1 (the brief is the job's),
  ADR 0192 (the closed-choice field), ADR 0182 (a brief arrives as a file), ADR 0024 (the
  promise strip), ADR 0011 (explicit save), ADR 0222 §7 (availability is pack data).
- **Answers:** roadmap C0 instrument 1 (ADR 0223 §1 item 1), and ADR 0223 §3 item 7.

## Context

The campaign brief asked its first question, the objective, as a free text box. The trade
does not: the IPA and BetterBriefs guide states **"One brief = one strategy"**, names the
three aims, and says "never more than one" (`research/real-briefs-and-hand-offs.md` D1).
And a copywriter reads the brief back before drafting, out loud on the call because **no
tool found records it** (`research/copywriting-discovery-client-side-edges-and-unbuilt.md`
F7). Both halves were mapped onto shipped controls in
`reference/c0-grounding-2026-09-11.md` §1 first.

## Decision

### 1. The objective is a closed choice of three, on the campaign brief alone

`CAMPAIGN_BRIEF_PROFILE.objective` becomes `shape: 'choice'` with the guide's three rows in
its own words and order, a line of help each, and no placeholder (a closed choice is never
a text box — `readerAwareness.test.ts`). It renders as the vertical list of real
`<input type="radio">` with the empty first row this view has shipped since ADR 0192. No
new pattern. `LONG_VIDEO_BRIEF_PROFILE` is untouched.

**Checked before changing it** (ADR 0222 §2): `git blame` traces the field to `5768ce6a`,
`ab2cfb7f` (ADR 0155) and `6996a247` (ADR 0182), all Claude commits in recorded phases, so
no owner made it free text on purpose. The import aliases stay: ADR 0182's importer leaves
a choice field alone and returns the sender's passage unplaced and named.

### 2. The chosen aim pins beside the one idea

`BriefProfile` gains `strategyFieldId`, set to `objective`, following `promiseFieldId`
exactly. `EditorPage` resolves the chosen row's LABEL from the pack and hands it to the
project bar, as it already resolves the one idea: the strip learns no field id and core
learns no pack. It sits beside the idea and quieter than it, because the idea is what the
copy promises and the aim is what the promise is for. A brief with no such field pins
nothing new.

### 3. The read-back, and its confirmed mark

A `block` field, `read-back`, last on the campaign brief, declared through a new
`readBackFieldId`. Beside it one control: **Mark confirmed**, and afterwards **Confirmed on
\<date\>** in words — the word carries the state and no colour carries anything (WCAG
1.4.1, `PackagingView.tsx`'s rule for its findings). Nothing shows until the restatement
has words in it.

**The form was checked**, because the studio displays "confirmed on" nowhere and the
grounding named inventing one as the hazard. Of the two real products in
`research/scope-confirmation-and-acceptance-blocks.md` the studio takes HoneyBook's plainer
shape, the date in place beside the words agreed; neither's wording transcribes.

**The mark is not a brief field, and could not be:** a field is text and a blank deletes
its key, so none can hold a date. It is a second key in the project's `metadata` bag beside
`PROJECT_BRIEF_KEY`, read as tolerantly, and **it carries the words it was given for** — a
date alone would sit there after the writer rewrote the paragraph, claiming a client agreed
to words they never read. So the reader answers for a particular text, and **editing the
read-back takes the mark down** while ⌘Z puts it back up. Nothing is cleared and nothing
drifts; `packages/core/src/brief.ts` holds the mechanics. That departs from HoneyBook on
purpose, which keeps the signature and prompts a re-sign: that needs a send and a client,
and the studio has neither (ADR 0222 §3b).

### 4. Persistence, against ADR 0011

**Written on the press, through the project, not on ⌘S.** ADR 0011's rule is "a durable
checkpoint happens only on **explicit** `save()` … **no autosave** burying checkpoints",
and it is about the MANUSCRIPT: the document, its dirty mark, the crash-backup, History.
Project facts have never been on that path — the brief's own fields, the project's name and
its type write through the moment the writer sets them, never touching `dirty` and never
stamping `updatedAt` (`withProjectBrief`'s note). The mark takes that path and answers the
rule twice: an explicit press on a named control, and no checkpoint of the writing. It
rides the same ledger, so ⌘Z takes it back.

### 5. One more brief field: what happened last time

ADR 0223 §3 item 7, built here because it is one line in the same record: a plain-text
`line` field, `last-result`, holding a result the client mentioned about earlier work, in
their words. Never parsed, charted or read — the shape is the guarantee, since it holds
text and no number. No new id on `BriefProfile`.

### 6. What is out

No sending, sharing or export: the confirming happens between two people and the studio
records that it did. No completeness meter, no gate, no second control to un-mark. No
"strategy" as a writer-facing noun: the word stays **objective**.

## Consequences

- The campaign brief is eleven fields, three chosen rather than written; its head comment
  says eleven rather than being left saying six. And `briefProfiles.ts:80` cited
  `briefProfiles.test.ts`, which never existed here: the guard is
  `apps/studio/src/app/readerAwareness.test.ts`, and the comment now says so.
- Five core exports, tested in `oneJobManyDocuments.test.ts` §2 with the `.ktb` round trip.
  Two guards move with the code: `standingProse.test.ts`'s `BriefView.tsx` rows, and ADR
  0192's radio test, which now reaches its own field's list.
- The steps a writer takes through both halves are
  `reference/brief-strike-and-read-back-walkthrough-2026-09-11.md`, written from the build
  and NOT yet run in a browser — which is the one thing left before this is done.

## Stated limits

- The confirm wording is the studio's own: neither vendor publishes its rendered string or
  date format, and neither opens without an account, so the shape is what was transcribed.
- The mark records that the WRITER says the client confirmed. The studio cannot know
  whether they did, and never claims to. The date is the writer's local calendar day.
- The grounding was written by an agent; every `file:line` it cites here was reopened.

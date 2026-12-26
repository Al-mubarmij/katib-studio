# ADR 0193 — Findings that read the whole job: the campaign that knows itself

- **Status:** Accepted. Built, gated, and verified in a real browser against a Campaign. Amended by ADR 0258 point 6 (2026-12-26): a page made from a Message starts empty, so the proof reading speaks only of pages made before.
- **Date:** 2026-09-04
- **Numbering:** 0193, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Authority:** the owner's question of 2026-09-04 — is the Campaign only a Message
  document? — and roadmap rows **M1**, **M2** and **M3**, which are
  [`reference/copywriting-studio/01-pains-and-answers.md`](../reference/copywriting-studio/01-pains-and-answers.md)
  §1, §2 and §3 word for word: one idea becomes thirty assets and they drift apart; the
  promise in the ad is not kept on the page; a claim goes out bigger than its proof.
- **Decided by the owner's three questions (2026-09-04 06:00).**
  - *Does it augment the writer?* Yes, and it is the one thing no other tool does. A
    copywriter's unit of pain is not a document, it is one idea across thirty assets; every
    tool sells a feature for one asset at a time. Nothing a single document can see says
    that the proposition changed on Tuesday and eleven assets still carry Monday's.
  - *Does it follow the studio's soul and purpose?* Yes. Nothing here is scored, generated,
    or verified as true (ADR 0004, ADR 0080). Every observation is a plain fact about a mark
    the writer made by hand, in the same Findings list beside the filler words, and a job
    where nothing has been marked is silent.
  - *Is it verified and grounded?* Yes. Every mechanism is one the studio already ships,
    doing a second job — the birth record (ADR 0149), the keyword lane (`Section.threads`),
    the setup and payoff marks (ADR 0015, ADR 0133) — and the whole path was driven in real
    Chromium against a Campaign
    ([`reference/job-findings-walkthrough-2026-09-04.md`](../reference/job-findings-walkthrough-2026-09-04.md)).
- **Builds on:** ADR 0158 (the Campaign, and the Message it starts from), ADR 0038 and ADR
  0149 phases 1–2 (derivation and the birth record), ADR 0015 and ADR 0133 (the setup and
  payoff marks), ADR 0002 and ADR 0023 (packs and project types are data), ADR 0004 (no
  score, no verdict), ADR 0013 (one fact, one home), ADR 0039 (one word, one thing),
  ADR 0163 (the honest absence, said in the panel).

## The decision, in one sentence

The writing checks gain a reading of the whole JOB — the source document and every asset cut
from it — and its first three readers are the campaign's own three pains: a pillar no asset
carries, a promise no document keeps, and a claim cut from no proof.

## Why this is one unit and not three

M1, M2 and M3 are three observations, and they are one CHANGE: until now no check in the
studio could see past the document it was run on (`runChecks` walks `doc.sections`). The
three are the first three readers of that one new seam. Shipping them separately would mean
either building the seam three times or stacking three branches on each other, and the
second is the thing this operation does not do. So the unit is the seam and its readers, and
each reader is small because the seam carries the weight.

## What a writer can now do

A campaign holds a **Message** — the proposition, the pillars, the proof — and the assets cut
from it. Three things the writer used to hold in their head are now written down:

1. **The pillars travel.** A page started from a Pillar arrives with that Pillar's name on
   each of its parts as a **keyword** (`Section.threads`, the Inspector's own word). An
   asset that names none of the Message's pillars is said so in Findings, and on the Message
   itself, a pillar no other document names is said so on that pillar's own section.
2. **A promise crosses documents.** The ad's setup and the landing page's payoff are two
   documents, and the studio can now say so. An open setup nothing in the job keeps is a
   Findings row in every other document of the job, naming where it was made; the Inspector's
   Promises card lists it under **Open elsewhere** with a *Payoff here* button, and
   `Markers ▸ Mark as the payoff for "…"` closes it from the menu.
3. **A claim shows its proof.** A Proof in the Message that no other document was cut from is
   named, and an asset that names a pillar and was cut from none of the Message's proof is
   named. The studio never says a claim is true; it says what the writer's work rests on.
   This is read from the words a page was cut from. Since 2026-12-26 a page made from a Message
   starts empty and holds none (ADR 0258), so nothing is said of it; pages made before keep the
   reading.

## The two data seams, and why they are where they are

Nothing in core, in the studio, or in the Findings panel knows what a campaign is.

- **`ProjectType.jobObservations`** — which of the three readings a job runs at all. The
  Campaign declares `['pillar', 'payoff', 'proof']`; the YouTube video type declares none,
  because a script's beats are not ideas its newsletter must also carry and its promises are
  paid off inside the script. A second project type gets these by adding a row, and gets none
  of them by omission (CLAUDE.md's feature-availability rule).
- **`Format.laneRole` and `Format.proofRole`** — which of the SOURCE Format's slots name the
  job's lanes and hold what a claim rests on. The Message declares `pillar` and `proof`; no
  other first-party Format declares either. The findings' own words are those slots' labels
  and the Format's `sourceRoleLabel` (ADR 0167), passed into core as `JobWords`, so a second
  type's sentences read in its own vocabulary with no line changing in core.

The reading itself is `packages/core/src/jobFindings.ts` — pure, no clock, no I/O — and it
returns the same `CheckFinding` shape `checks.ts` returns, so the panel groups, filters,
counts and jumps them with no special case.

## The record that made M2 possible, and why it is not a field on the promise

A promise's payoff has always been a section of the promise's OWN document
(`StoryPromise.payoffSectionId`). The obvious extension is a `payoffDocumentId` beside it —
and it is wrong, because it writes into the one document the writer is NOT in when they mark
the payoff. That write is outside the studio's single edit door, so outside undo: a mark the
writer could not take back with one keystroke.

So `KeptPromise` is a record on the document that KEEPS the promise, written where the writer
is standing, through the same door as every other mark. One fact, one home (ADR 0013):
`payoffSectionId` means "the payoff is a section of mine", and `keptPromises` means "a section
of mine keeps one made next door". Neither can say what the other says. It travels through
duplication and through the `.ktb` archive, and it is residue-free — a document that keeps
none carries no key, and dropping the last one leaves the document byte-identical.

One consequence had to be closed with it, or the two ends would contradict each other on
screen: the document that MADE the promise cannot see a record that lives next door, so it
would keep calling the promise open while the other document called it kept. The job read
therefore also reports which of the open document's own promises another document has taken,
and both the Findings list and the Inspector move them out of *Open* and into **Kept
elsewhere**, naming the document that keeps it.

## What it deliberately does not do

- **It never reads prose to decide anything.** It does not decide that a sentence is a claim,
  that two sentences promise the same thing, or that an asset is off-message. Each of those is
  a judgement, and the studio does not judge writing (ADR 0004). "Draws on a proof" is not
  inference either: it is the birth record ADR 0149 already keeps.
- **It is silent where it knows nothing.** A job holding only its source produces nothing; a
  Pillar the writer has not titled declares no lane; an empty Proof slot the skeleton seeded
  is never reported as a proof nobody used.
- **It creates no per-claim proof record.** PR #64's copy deck left a row waiting for one; this
  unit did not build it, because the birth record already answers the question M3 asks and a
  second record would be a second place to keep in step.

## The stated limit: the studio reads one document at a time

The studio holds SUMMARIES of the library and only ever loads the body it is editing, so the
job's other documents are read **as they were last saved**. A writer who renames a Pillar and
reviews before saving is told, flatly and wrongly, that nothing carries it — which is exactly
the kind of sentence this studio must not print.

It is not fixable inside this unit: the words are in no store to read, and making derivation
save the source would change ADR 0011's explicit-save model on the way past. So the panel SAYS
it, in the shape ADR 0163 already set for the English-only checks — one standing line, *"The
other documents in this project are read as they were last saved."*, shown only where a project
type declares these readings. The same contract `derivedSourceState` already states in its own
words ("the source has been saved since").

## The seam, and the two checks waiting on it

ADR 0191 built the sibling seam — which checks a FORMAT runs — and named two halves it left
for this one, because nothing in the studio could see more than one document: number
consistency between the Message and its assets, and a coverage column reading the whole job.
Both are readers of `findJobObservations`'s input, which already hands a reader every document
of the job.

That ADR reached `main` on 2026-09-05, and the question it left — whether the three ids should
also route through the per-format list — is **answered here: they should not.** ADR 0191's
`DECLARABLE_CHECKS` is what a Format may name in `Format.checkIds`, and `UNIVERSAL_CHECKS` is
what runs on a condition of the text itself. A job observation answers neither question. It is
about the whole job, so what turns it on is `ProjectType.jobObservations`; `runChecks` never
produces one; and a Format that named `pillar` would be demanding a reading it cannot supply
the documents for. The three sit in `CheckId` and in NEITHER list, and
`jobFindings.test.ts` pins that so a later reader sees a decision rather than an omission.

## Cost

Measured on this branch against `main` at `aae7dbd`: entry JS 180.84 → 181.69 kB gzipped
(13.31 kB under the 195 kB budget), all JS a writer loads 310.69 → 313.05 kB (26.95 kB under
340 kB). No new lazy chunk: the reading runs only when the writer asks for it from
`View ▸ Review writing`, and putting 2.4 kB behind a network round-trip at that moment would
cost the writer more than it saves. ADR 0129's budgets are unchanged.

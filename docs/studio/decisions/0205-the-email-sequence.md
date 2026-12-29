# ADR 0205 — The email sequence: the order, the gap, and the reason

- **Status:** Accepted. Amended by ADR 0258 (2026-12-26): a Campaign's posts have days, in the Calendar. The Sequence still holds no date of its own. Amended by ADR 0259 (C9-10, 2026-12-29): an email has a day, an hour and who gets it as its own facts, and the Sequence shows them where they are given; the gap stands for the others. An email that was sent says so there, with its day (point 8, 2026-12-29).
- **Date:** 2026-09-05
- **Extends:** ADR 0158 (the Campaign — the project type this belongs to), ADR 0037 (one
  job, many documents), ADR 0012 (the Project as the container that ORDERS documents),
  ADR 0002 (packs are data), ADR 0013 (one fact, one home), ADR 0004 (no invented
  values), ADR 0039 (one word, one thing), ADR 0046 (one pattern, one implementation).
  It supersedes nothing.
- **Authority:** the owner's decision rule, 2026-09-04: "does this augment the user? does
  it follow the studio's soul and purpose? is it verified and grounded?"
- **Numbering:** 0205, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it. The claim took 0205 on its second attempt:
  another thread took 0204 between the read and the push, and the tool re-read and took
  the next number, which is the compare-and-swap doing its job rather than a gap.

## The three questions

**Does it augment the writer?** Yes. A campaign's emails are written to be read one after
another, and until now the studio held every one of them and knew nothing about the shape
they make: no order beyond the file list, no spacing, and no record of why the third email
exists. A writer planning a welcome or a launch series kept that in a separate document, or
in their head, and handed the client a folder of emails with the plan missing. This is the
plan, in the studio, beside the writing it is about, and the writer types four characters
per step to have it.

**Does it follow the studio's soul and purpose?** Yes, and the line it holds is the sharp
one. The studio's place is BEFORE the work goes out (CLAUDE.md, the de-personalization
rule (b)), and a sequence is exactly the kind of feature that invites the studio past that
line: real sequence software sends. Nothing here sends, schedules, or knows a date. There
is no time, no time zone, no recipient, no automation and no behaviour trigger. What the
writer sets is a plan they hand over; whatever sends the emails is somebody else's
software. The `campaign` row in `vocabulary.test.ts` had already written that refusal down
— "the studio means neither a schedule nor a calendar; it means the WORK", and "if a
scheduling feature ever arrives it needs its own word" — and this is that word, arriving
with the refusal intact. Availability is pack data per project type, so a video project
grows nothing.

**Is it verified and grounded?** Yes, and where it is not, this says so. The form is
transcribed from a real product's shipped surface, not composed
(`research/email-sequence-surfaces.md`, checked 2026-09-05); the mechanism is the studio's
own; the behaviour is proved in a real Chromium in English and Arabic, and by tests in
core and in the editor. The one thing the research could NOT do is read a page directly:
this session's egress blocked every fetch, so every product finding came through
WebSearch's aggregation, corroborated across independent queries. The entry says that
plainly in its own Honest Gaps section, and this ADR repeats it rather than borrowing
confidence the pass did not have.

## What the roadmap asked for, and what is called what

Roadmap M13 is "the sequence's send calendar". What shipped is deliberately **not** called
a calendar and is not one: a calendar has dates and this has none. The word the studio now
reserves is **Sequence**, with one meaning — the order a job's emails are meant to be read
in, how far apart they go, and why each one is there — declared in `vocabulary.test.ts` so
a second sense fails the build. The roadmap row is updated to the shipped word.

## What it is, as data

**The gap and the reason live on the DOCUMENT** (`StudioDocument.sequenceStep`,
`packages/core/src/sequence.ts`), optional and residue-free like every optional record
beside them: clearing the last of the two deletes the key, so a document nobody sequenced
is byte-identical to one written before this existed. Document-owned for
`craftInstruments.ts`'s own stated reason — the writer types the reason, so ⌘Z has to undo
THAT — and being on the document buys the one undo route, the dirty mark, crash backup,
History, Duplicate, Trash and `.ktb` with no second persistence model.

**The ORDER is not stored anywhere new.** It is `Project.documentIds`, which the writer
already orders in the Navigator (`packages/core/src/project.ts:25`). One fact, one home
(ADR 0013): reordering the documents reorders the sequence, and the two cannot disagree.

**The GAP is relative, and the DAY is derived.** Each step declares how many whole days it
comes after the one before it; "Day 0, Day 3, Day 7" is computed by `readSequence` and
never stored. Storing the relative gap rather than an absolute day is what makes inserting
or reordering a step safe: an absolute day would silently be wrong for every step after the
one that moved.

**Which documents are steps is pack data** (`packages/packs/src/sequenceProfiles.ts`):
`sequence.email` names `format.newsletter`, and `CAMPAIGN_PROJECT_TYPE` names the profile.
A type that names none has no Sequence node, no step fields and no way to reach either —
the same rule an undeclared destination follows for Packaging. An article sitting in the
same campaign is in the job and is not a step in its email series.

**The node** is a root node of the project type, `rootNodes: ['brief', 'documents',
'sequence', 'materials']`, because a sequence is a fact about the JOB, not about any one
document in it — the Brief's own reason for sitting at the root (ADR 0037 §1).

## Does the Email type absorb the Newsletter row? No — and here is the evidence

Part 1 of the copywriting spec left this open (`reference/copywriting-studio/04-the-campaign.md`
§8.3), and the Campaign's unit 1 took no position. This unit answers it, because it had to.

**The Newsletter Format IS the studio's email surface, and it already belongs to both job
kinds.** `NEWSLETTER_FORMAT` (`packages/packs/src/formats.ts:216`) opens on a `subject`
slot and a `dek` its own comment names as the preheader — "which every email client treats
as its own field beside the subject" — ships through `export.email-html` and
`export.plaintext`, and declares `deliverableSetIds: ['publish.long-video',
'publish.campaign']`: a cut of a video's script in one job, an asset cut from a Message in
the other. The research corroborates the field set from the other side: Klaviyo's own
per-message card inside a multi-message sequence exposes name, subject line and preview
text as three separate fields, which is what this Format already has.

So a second "Email" Format would be a second set of the same slots with the same export
under a second name — one writer-facing word with two meanings, which `vocabulary.test.ts`
exists to fail (ADR 0039). **The Newsletter row is not absorbed. It stays the row that
gives that one email surface its own deliverable set and its paginated preview, and a
sequence is several of them in an order.** Overturning this costs one line in
`sequenceProfiles.ts`.

## The form, and the one place it departs from what any tool ships

The research found two structurally different real families. The **flowchart canvas**
(ActiveCampaign, Klaviyo, Mailchimp, HubSpot, MailerLite, Beehiiv) makes the gap its own
named node — "Wait", "Time Delay", "Delay for a set amount of time" — because those nodes
also carry branching, sends, tags and SMS. The **linear list** (Kit's Sequences) is a plain
ordered list whose gap is a field on the email that follows it: "the number of days between
this email and the one before it", with only the first email allowed to start at nothing.
Kit ships both families side by side, which the entry records as evidence neither is
obsolete.

This takes the LIST, because the canvas family's nodes exist to carry what this studio
deliberately has none of; a canvas here would be a diagram of one straight line. Kit's
field and Kit's first-email rule are taken as they stand.

**One deliberate divergence from Kit, said out loud.** Kit allows a zero delay on the FIRST
email only, and requires every later one to wait; here a gap of 0 is a legitimate answer
anywhere, and "unset" and 0 are different things throughout. Kit's rule exists because Kit
sends — two messages with no wait between them would fire at the same instant, which is the
failure its constraint prevents. Nothing here fires, so "both go out the same day" is a
plan a writer is entitled to write, and refusing it would be borrowing a sender's
constraint into a studio that does not send.

**Two conventions, kept apart.** The same pass found that "Day 0 / Day 3 / Day 7" is how
writers PLAN a sequence in prose and templates, and that no shipped tool's own FIELD uses
that framing — and it warned a build brief not to conflate them. So the field is the
relative gap, and the day is derived beside it and never stored.

**What is NOT drawn, and why:** no surveyed builder shows a standing "N emails over M days"
figure — that framing appears only in writing ABOUT sequences — so this draws no total. No
visible ordinal, for the same reason: no surveyed tool numbers the emails in its list. And
where a gap above a step has not been set, that step's day is simply absent rather than
zero, because it genuinely is not known (ADR 0004).

**The one addition beyond any shipped tool, said plainly:** "Why this one is here". No
product checked ships a field for the writer's reason. It stands on the archive's own
finding that a sequence has an ARC and that its arc labels are first-class
(`docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
§1D and §2A: "sequence-arc labels", "arc e.g. Welcome → Big Problem → Quick Win → Proof →
Next Step"), and it is the writer's OWN words rather than a closed list of arc labels,
because inventing that taxonomy is exactly what this studio does not do (ADR 0004, and the
craft instruments' posture). It is one line to remove if the owner disagrees.

## What this deliberately does NOT do

- **No caps on the subject or the preheader.** The `'chars'` seam is ADR 0208's unit, which
  landed on `main` while this one was being built: one cited `LengthCap` with a required
  `limitSource`, per-slot on a `structureTemplate` role, and one counter. A second cap
  mechanism beside it is precisely the mistake ADR 0201 backed out of the Ad-Variant
  Matrix, so this unit builds none. Giving the Newsletter's `subject` and `dek` slots
  their published caps is now a small unit of its own on that one mechanism — the Format's
  own comment already quotes the figures as prose in a `hint`, which is exactly the
  three-spellings-of-one-fact shape ADR 0208 exists to end — and this surface needs no
  change when it happens.
- **The sequence does not reach the copy deck yet.** A campaign hands off one folder per
  document (`publish.campaign`), so a recipient gets the emails and not the plan. That page
  belongs to M12 — the deck, its missing-list and its packs, PR #64 — which owns the deck's
  serializer and the designer's per-page notes; building it here would bundle two roadmap
  rows, which CLAUDE.md rule 5 forbids. Named here so it cannot be lost by omission.
- **Hours, weeks and business days are not offered.** Kit's own field takes hours or days,
  and the canvas family goes from minutes to months, with HubSpot adding a business-days
  checkbox — all of them because they SEND, and a send has a moment. A plan does not, and
  the trade writes cadence in days (`research-2026-08-11-copywriting-deliverables.md` §1D: "cadence
  1/day → every 3–7 days"). One field in `sequenceProfiles.ts` is where a second unit
  would put a second unit of time.

## Stated limits

- Kit's own design — the delay as a field on the item that follows — has an attested
  failure mode the research recorded: users cannot tell whether two delay mechanisms stack.
  It cannot occur here, because there is exactly one delay mechanism and nothing sends.
- The Inspector still shows the caret's section (Section, Role, Words, Takes) while a
  project view is open. That is pre-existing on every project view — the Brief does it too,
  verified side by side in the same browser pass — and is untouched here.
- The research is WebSearch aggregation, not a first-hand read of any product screen; the
  corpus entry says so, and the claim in `SequenceView.tsx`'s head is only as strong as
  that.

## Evidence

- `packages/core/src/sequence.test.ts` — the derivation, the residue-free record, whole
  non-negative days, and the refusal to invent a day after an unset gap.
- `apps/studio/src/pages/editor/TheSequence.integration.test.tsx` — the real editor: a
  campaign, two emails, only the pack's step Formats in the list, the first step asked for
  no gap, a typed gap becoming "Day 3", a reason kept on a document that is not the one
  open, the honest empty line, and the bidi isolate on each title.
- Chromium, 1440×900, both languages: the sequence read, a gap typed, reasons typed in
  English and in Arabic (RTL in an English chrome), and the values still there after
  leaving the view and coming back.

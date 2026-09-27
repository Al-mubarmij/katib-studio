# ADR 0202 — The copywriting road is the eight surfaces, not the fourteen mechanisms

- **Status:** Accepted Superseded in part by ADR 0250 (2026-09-27): `preview.skim` is now `preview.outline`.
- **Date:** 2026-09-05
- **Numbering:** 0202, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Records only.** No code, no pack data, no test behaviour changes. The gate runs
  because the records guards live in the studio suite.
- **Extends:** ADR 0154 (the road is the type sequence), ADR 0158 (the Campaign).
  **Answers:** three of part 1's four owner calls, each overturnable in one line.
  **Supersedes:** the roadmap's "Row 0's mechanisms, scoped" section of 2026-09-04,
  moved verbatim to `reference/roadmap-archive-2026-09.md`.

## The failure this closes

On 2026-09-04 the owner asked why a coordinator session had answered a copywriting
question out of the roadmap's video-derived road, and said the research showing
copywriters are the most underserved sector had been lost.

It had not been lost. It is on disk, in the archive, and the road did not read it:

- `docs/_archive/2026-08-12/studio-vision/00-PROJECT-STATE-AND-RESUME.md:11` — "the
  multi-format creative writer is real and underserved; **no tool spans >3 of 10
  formats**; **narrative-aware repurposing does not exist**; **Arabic/RTL is
  doubly-unclaimed**. Office tools (Docs/Notion) actively fail creative work. → a
  genuine white space." Line 13 of the same file: copywriting "seats cleanly as a
  **pack family**".
- `reference/deployment-and-potential-assessment-2026-08-23.md:320`–`:326`, "The
  copywriting wedge — checked against the outside": raw AI copy generation collapsed
  (Jasper $120M → ~$55M, Copy.ai $12M → $2.4M ARR) while workflow and review tools
  held, and "a structured, non-generation-first copy-deck/workflow tool for campaign
  and video copy, bilingual Arabic/English, does not appear to exist as a named
  product."
- `docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
  §2A, lines 74–83 — the eight surface archetypes, with what each one IS, what it
  produces, and why a paragraph editor cannot be it. §2B, lines 87–100 — what is
  shared and what a pack declares.
- The owner's own ruling of 2026-09-03 (OPEN-QUESTIONS §A20, archived): the
  Copywriting family leads the road.

The road after the Campaign was written from a different source. It listed FOURTEEN
mechanisms, one per difficulty in `reference/copywriting-studio/01-pains-and-answers.md`.
Every row is honest and every citation in it was checked, but the list answers the
question "what does the studio do about a copywriter's problems". A road has to answer
"what is a copywriter hired to produce", and the archive had already answered that with
the eight surfaces. Neither page carried the other, so the two lists ran in parallel and
the archive's was the one nobody read.

## The decision

**1. The road after the Campaign is the eight surfaces of §2A, in the order
`reference/copywriting-studio/02-feature-map.md` §6 recommends**, as rows C1 to C8 in
`roadmap.md`. C1 is the ad set, C2 the web page, C3 the email and its sequence, C4 the
product-copy grid, C5 the name and the tagline. §6 ranks only those five; C6 (the
load-bearing line), C7 (the long sales page) and C8 (the design-copy canvas) follow,
and each row says that §6 did not rank it rather than inventing a rank.

**2. The Campaign is the family's shared CORE, not the first of its surfaces.** §2B's
core list — the editor engine and op-log, versions, the Take/variant primitive, the
Client/Brand object, the craft-lens engine, the preview, export, shortlist and
annotation frameworks — is what row 0 shipped as ADR 0158. So the roadmap's later-bucket
line saying "the family itself is row 0 of the road" is corrected: row 0 is the core,
the family is the eight surfaces over it.

**3. The fourteen mechanisms stay, all of them, folded into that one list.** Nine sit in
the core, five belong to one surface each, and every one keeps its M id so the ADRs and
pull requests citing them stay true. Nothing is renamed and nothing is dropped.

**4. Where a surface LIVES is that surface's own spec question.** The feature map writes
the surfaces as project types with their own hand-offs (§4); ADR 0201 ruled the ad matrix
is a Campaign deliverable cut from the Message on the ADR 0014 canvas. Both hold, because
a surface is pack data either way (ADR 0002 and the feature-availability rule). ADR 0201
has decided it for C1; each other row decides it in its own spec page, before code.

**5. This section schedules ONE row** (ADR 0006). C1 is what `NOW.md` §3 already carries
as the next unit. C2 to C8 are named and ordered so nothing is lost by omission.

## 3. The three owner calls, decided

Part 1 ends with four calls (part 4 §8). Call 2 was answered by the owner on 2026-09-03.
The other three were open. The standing instruction is "you recommend and continue", and
CLAUDE.md's project rules say to decide rather than ask, leaving one line to overturn. So
they are decided here, and they sit in the owner queue at
`open-questions/A-waiting-on-the-owner.md` §A23. None is built on.

### 3.1 Which of the fourteen are in, out or later — all IN, none as a row

**Augments the writer?** Yes, and the shape matters more than the count: the split is
§2B's own, so a mechanism is either built once for every surface or declared by one pack.
Nine are core (M1 the campaign that knows itself, M2 promise pairs, M3 claims carried by
their proof, M4 the reader's own words, M6 options with their reasons, M7 the version
panel, M10 mandatories and disclosure, M11 the Arabic as its own write, M12 the deck).
Five belong to one surface (M5 to C1, M8 to C7, M9 to C2, M13 to C3, M14 to C5). M15
stays out where part 1 §15 put it.

**Follows the studio's soul?** Yes. A row is what a writer can START (ADR 0154). A
mechanism is not, so keeping the mechanisms as rows was the thing that made the road read
as a list of internal work.

**Verified and grounded?** Yes, and it is largely settled by what is already built. Nine
of the fourteen are shipped or in an open pull request at the time of writing: M1–M3 in
#68, M6 in #66, M7 in draft #71 in part, M8 in #67, M10 in #65, M12 in #64, and M5's seam
in #45. Ruling any of those "out" now would be ruling out work already done.

**Two honest exceptions, stated rather than smoothed:** M2 and M11 are not in §2B's core
list. The promise pair is this studio's own (ADR 0133) and the two-language pair is ADR
0183's language-equality law, which the 2026-08-11 pass predates. They are core here on
this project's authority, not the archive's.

**One deliberate departure from §2A, also stated:** §2A:76 gives the naming studio
"scoring columns". ADR 0004 forbids scores. C5 carries M14's shape instead — sound devices
marked by hand with the shipped highlight marks, a shortlist, and never a scorer.

### 3.2 Does the Email surface absorb the Newsletter road row — YES

**Augments the writer?** Yes. A newsletter and a nurture email are the same instrument at
different cadence. Part 2 §4 lists the Email type's instruments as subject, preheader,
from, the inbox frame, live counts, a plain-text part, a links list, disclosure and
opt-out facts, and the sequence as ordered documents. Roadmap row 1 listed the Newsletter
bridge as subject/preheader lengths, plain-text part, links list, image slots and a
send-ready export. Those are one surface, and building them twice is how two rows drift.

**Follows the studio's soul?** Yes, with one limit worth writing down. The Charter names
newsletter as a format a writer starts, and `NOW.md` §1's destination says the studio is
the studio when a writer can start any of them as its own project. Nothing here touches
that: `format.newsletter` does not move, and a writer still starts a newsletter. What
folds is the ROW on the road, so the work lands once.

**Verified and grounded?** Yes, in the feature map's own sentence: "The Newsletter row
already on the road (row 1) is the Email type's first member; the two should be one
decision, not two" (§4), and §6's "then Email folded with the Newsletter row". The archive
agrees on the shape at §2A:83: a sequence is a timeline of related messages, not one
document.

### 3.3 Cross-project reuse — NOT decided now; it becomes C5's first question

**Augments the writer?** Unknown today, and that is the reason to wait. The client's
terms, boilerplate and swipe file following a writer into the next job is real, but no
surface reads it: part 2 §4 names it as a seam of the brand-voice row alone.

**Follows the studio's soul?** Deciding it now would decide a persistence question against
nothing running, which ADR 0006 forbids. It also engages `NOW.md` §1's "the work stays on
the writer's own machine", which is the owner's line, not a session's.

**Verified and grounded?** Part 2 §5 says it and review states "need their own decision
before any type relies on it", and part 1 §15 puts it outside the one-project model. The
candidate shape is the archive's Client/Brand object (§3 of the same file), so the
question has a starting point when C5 reaches it. Review states and the paid pre-launch
panel stay out and scheduled nowhere.

## What this unit changes

- `roadmap.md` — the "Row 0's mechanisms, scoped" section is replaced by "The copywriting
  family — the eight surfaces, and the mechanisms under them". Row 0 no longer says three
  calls are open. Row 1 (Newsletter) is marked absorbed into C3. The later bucket's "the
  family itself is row 0 of the road" is corrected.
- `reference/roadmap-archive-2026-09.md` — the replaced section, verbatim, under its own
  dated heading (ADR 0109 addendum: shipped or superseded sequence moves here in the same
  commit).
- `NOW.md` §3 — the re-cut, and the road after the family with Newsletter removed from it.
- `reference/copywriting-studio/02-feature-map.md` — a new §7 carrying the answers to the
  three calls, which is what §6's last line asked for: "Nothing is built until this page
  carries the owner's answers as its next dated section."
- `reference/copywriting-studio/04-the-campaign.md` §8 and `INDEX.md` — the same answers,
  where a reader of those pages meets them.
- `open-questions/A-waiting-on-the-owner.md` — §A23, the three decisions in the shape §A15
  already uses: decided, and open to owner override.

## One records regression fixed in the same commit

`open-questions/A-waiting-on-the-owner.md` held the full A8 body while
`reference/open-questions-archive-2026-09.md` held it too, byte for byte. `ecee457`
(2026-09-03) archived that body and left a short pointer in its place, keeping A8's three
live follow-ups. The §A/§B split (`2e6c74a`, ADR 0168) then carried the pre-`ecee457` body
into the new file, discarding the pointer. `ecee457`'s pointer is restored, with a dated
note saying so. This is a merge accident undone, not a new judgement about A8 — the three
follow-ups are still in the file, and no text was thinned: the long body is in the archive
where `ecee457` put it.

## What this does NOT do

It builds nothing and it schedules nothing beyond the one row `NOW.md` §3 already carried.
It does not write a spec page for any of C2 to C8; each still needs one the owner sees
before code, as row 0 did. It does not settle whether each surface is its own project type
or a Campaign deliverable, except where ADR 0201 already settled it for C1. It does not
touch `format.newsletter`, any pack file, or any test other than by staying inside the
records budgets.

## Limits, stated

The C6, C7 and C8 ordering is this ADR's, not the feature map's — §6 ranks five surfaces
and stops, and each of those three rows says so rather than implying a source it does not
have. The organic social caption and the ATL/BTL vocabulary appear nowhere in the records;
C6 is named as where a caption would sit, and that is a placement, not a spec. Whether
`roadmap.md` should carry per-surface detail at all, rather than one line per row pointing
at a spec page, is a question for the first C row that gets a spec page.

## Addendum, 2026-09-05 — the owner read the landing and the rows were ticked falsely

Seven of the eight rows were ticked on 2026-09-05 as the branches that carried them landed
(ADR 0220). The owner's read of the app the same day: every one of them is a prose page with
titled sections, previewed as a list — a text editor template. The code agrees: nine copy
Formats declare `editorSurface: 'prose'` and `previewLenses: ['preview.skim']`, and the
Preview lens is greyed on all of them with "This format has no video frame". Each row's own
text names an instrument — a grid with live meters and a platform card, a key → string table,
a gallery with a shortlist tray, a timeline shelf, a responsive page, an awareness ribbon —
and §2B of the archive this ADR cites lists **Preview** as pack-specific data: SERP card, ad
card, email client, responsive web, image frame. The branches built the length unit, the
structure schema, the checks and the export, and none of the preview or the surface. The
corpus had already grounded those previews on 2026-09-04
(`research/copywriting-studio-features.md` §Preview: Google's own ad preview, Yoast's snippet
preview, Mailchimp's inbox row). Nobody read it before building.

So the seven rows go back to open, each carrying what is really on `main` and what its own
words still owe. The ticks were this session's mistake, not the branches': a row is shipped
when a writer meets the instrument, not when the data behind it exists. And the deeper
mistake, named by the owner the same day and older than this road: the video project type
was treated as the studio, its features as universal, and copy was fitted into its shell. It
is one type. What a copywriter gets is derived from what a copywriter does — the pains in
`reference/copywriting-studio/01-pains-and-answers.md`, the instruments in §2A/§2B of the
archive this ADR cites, and the corpus entry above — never from what the script has. The
next unit is those instruments, surface by surface. (ADR 0221 was claimed for a preview
lens alone and released the same hour; it is a hole.)

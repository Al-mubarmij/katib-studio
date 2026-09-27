# ADR 0206 — The ad set is a campaign asset, cut from the Message

- **Status:** Accepted; amended by ADR 0233 (2026-09-12), which supersedes the "no ad
  preview" refusal below and re-verifies Google's numbers first-hand. Superseded in part by ADR 0250 (2026-09-27): `preview.skim` is now `preview.outline`.
- **Date:** 2026-09-05
- **Numbering:** 0206, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Authority:** [`NOW.md`](../NOW.md) §3, which has named this unit as the next one
  since the Campaign shipped: "an ad set is only real once its slots carry the platform's
  published caps". [`reference/copywriting-studio/04-the-campaign.md`](../reference/copywriting-studio/04-the-campaign.md)
  part 1 names the search-ad set as the campaign's first asset, and part 4 §4 records why
  it was withheld. The eight-pack plan behind it is
  `docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md` §2A, where
  the Ad-Variant Matrix is one of eight surfaces OVER the shared Campaign core — not a
  ninth studio beside it.
- **Grounding:** [`research/ad-copy-published-limits.md`](../research/ad-copy-published-limits.md)
  (checked 2026-09-05, written for this unit) and
  [`research/ad-variant-matrix-platforms.md`](../research/ad-variant-matrix-platforms.md)
  (2026-09-05, kept from the reverted work and reused rather than re-bought — ADR 0201's
  own instruction).
- **Builds on:** ADR 0208's counted slot (`SectionSlot.cap`, `capCount`, `LengthUnit
  'chars'`), which is where every number below is stated and counted. This unit declares
  no cap mechanism of its own; that was the reverted work's mistake and this ADR does not
  repeat it. It therefore lands on that unit's branch, not on `main`.
- **Closes:** the second half of ADR 0158's part 4 §4 deferral. The landing page stays
  deferred, for its own unchanged reason.
- **Reverses nothing, and replaces ADR 0200.** The Ad-Variant Matrix project type is gone
  (ADR 0201). What that work wanted is here, built the way ADR 0201 said a rebuild owes.

## The three questions, answered first

**Does it augment the writer? Yes, and the test is what a writer can now do that they
could not.** A copywriter writing a search ad counts characters by eye or in a second
window, and pastes the same proposition into three platforms' forms by hand. Here the ad
is cut from the Message with `File ▸ Add document from Message`, so its lineage to the
proposition is recorded (ADR 0149); every headline is a section, so it carries Takes —
the alternates a line was chosen over, which for an ad set is the whole working method;
and every slot states its destination's own maximum and counts against it in the
Inspector, in the destination's own sentence. Nothing generates, ranks or scores a line.

**Does it follow the studio's soul? Yes, and this is where the reverted work failed.**
An ad is a DOCUMENT on the single ProseMirror canvas (ADR 0014), not a grid of native
fields — so Findings, the craft instruments, Names and terms, the copy checks and the
Arabic checks all reach an ad headline without one of them being wired a second time. It
is an ASSET of the Campaign, declared through the same `repurposeTargets` seam a Newsletter
uses (ADR 0038), so availability is data per project type: no project that is not a
Campaign is offered one. It ends at hand-off — the copy deck — because that is where a
copywriter's writing job ends. And the studio draws the ad as its first lines in the
destination's own chrome, under a note saying the destination chooses what shows
(ADR 0233); it never draws a rotation it cannot know.

**Is it verified and grounded? Yes, and unevenly, and the code says which is which.**
Microsoft's numbers are quoted from Microsoft's own documentation source, read first-hand
on 2026-09-05. Google's were shipped on one transcription of a page no session could open,
and were read first-hand on 2026-09-12 with every number standing (ADR 0233); the
writer-facing sentences now say so. Meta's are ABSENT, because no
first-party Meta limit was found and a number that cannot be cited is not a cap
(`caps.ts`, rule 1). The full evidence, including the near-miss that would have mis-cited
a different Google ad type's limits, is in `research/ad-copy-published-limits.md`.

## What was actually there

The Campaign shipped in ADR 0158 with three assets — Newsletter, Article, Thread — and a
comment in `packages/packs/src/formats.ts` saying exactly what the fourth was waiting for:

> The SEARCH-AD SET and the LANDING PAGE … are deliberately NOT here yet: an ad set is
> only real once its slots carry the platform's published caps … Naming them here before
> those exist would be an id with nothing behind it.

ADR 0208 then built the missing half. Its own `SectionSlot.cap` comment names this unit's
case in the abstract — "one slot's cap, where a Format's sections ARE the destination's
slots (fifteen headlines at thirty characters)" — and `LengthUnit 'chars'` was reserved in
core since the type was written and spent by no Format. So this unit adds no mechanism at
all. It is three pack records and the guards that hold them.

Between those two, PR #74 built an Ad-Variant Matrix as a rival project type with no
Message, empty `previewLenses`, `methodTags` and `repurposeTargets`, `editorSurface: 'grid'`
off the canvas, and a second cap field (`AdField.textLimit`) beside the unmerged counted
slot. It was reverted (ADR 0201). Its platform research was kept deliberately, and is
reused here.

## The decisions

### 1. An ad set is a Format, and there is one per destination

Three records: `format.google-search-ad`, `format.microsoft-search-ad`, `format.meta-ad`.
Not one Format with a destination switch, and the reason is the citation. Google's 30 and
Microsoft's 30 are the same integer and two different companies' published numbers, each
with its own sentence, its own date and its own reachability. A shared record would have
to pick one sentence for both, and the studio's rule is that a cap carries the source it
came from. Where their rules genuinely differ — Microsoft requires headlines to be unique,
forbids a newline, replaces a space in a path with an underscore, and halves the allowance
for double-width characters — the difference lives in the record that owns it.

They are `family: 'advertising'` and none declares `standaloneCreation`, so an ad set can
only be cut from a Message: an ad set cut from nothing is not an asset of a campaign.

### 2. Every slot carries the destination's cap, and nothing else does

`GOOGLE_HEADLINE_CAP`, `GOOGLE_DESCRIPTION_CAP`, `GOOGLE_PATH_CAP` and their Microsoft
counterparts are `LengthCap` records — the shape ADR 0208 made shared. The Inspector's
`SectionCapRow` already prints them: "six characters left of thirty", the destination's
sentence beneath, and over the cap a DIFFERENT SENTENCE — "nine characters too many of
thirty" — never a colour and never a refused keystroke. That last point is the one the
reverted work got wrong in the browser: it drew "39 / 30" in the same style as "23 / 30",
so over the limit and under it looked identical.

No `posture` is declared on any of them. Microsoft states what happens when DYNAMIC text
substitution overruns, which is a different claim from what happens to typed text; Google
states nothing reachable. An unstated posture is not "refuses" (ADR 0208 §4).

### 3. Meta ships with no cap, and that is the finding, not a gap

Meta's own Business SDK — read first-hand, `adcreativelinkdata.py` and
`adassetfeedspec.py` — names the fields (`message`, `name`, `description`,
`call_to_action`, and their plural forms `bodies`, `titles`, `descriptions`) and states no
length and no maximum count. Every Meta documentation page was unreachable. So the Meta
Format declares the four slots, no `cap` on any of them, and no `max` either: "Meta takes
several" is what its own schema shows, and "Meta publishes no limit" is a claim this
studio has not verified. Each hint names the one place the real limit is settled, which is
Ads Manager. It is still measured in `'chars'` like the two search formats, because the
absence of a published cap does not make an ad something read at a pace: measured in words
it told a writer their Meta ad was a "0 min" read, which is the figure §5 below removes.

### 4. Where the caps came from, in order of how well they are known

| | Headlines | Descriptions | Paths | Evidence |
|---|---|---|---|---|
| Google | 3–15, 30 chars | 2–4, 90 chars | 2, 15 chars | one transcription on 2026-09-05; Google's own page read first-hand on 2026-09-12 (ADR 0233) |
| Microsoft | 3–15, 30 chars | 2–4, 90 chars | 2, 15 chars | Microsoft's own docs source, read 2026-09-05 |
| Meta | no published number | no published number | — | Meta's own SDK carries none; its pages unreachable |

Google's own published ad definitions WERE reached and state one thing this unit uses:
the second display path "can only be set when `path1` is also set" — the same rule
Microsoft documents, so it is a real convention rather than one company's quirk.

### 5. The reading clock goes away where the destination counts characters

`TwoClocksRow` printed "Reading ≈ 0 min" under a thirty-character headline. That is the
studio quoting a figure for a delivery that never happens — the same defect ADR 0169 fixed
one layer down when it stopped quoting a speaking pace for a Format nobody speaks. So the
row is HIDDEN, not shown as zero, for any Format whose `lengthUnit` is `'chars'`: the
number that Format is measured in is its character count, which the length ticker already
shows (ADR 0208 wired it) and each slot's cap row counts. Two lines in `InspectorTab.tsx`.

### 6. What a hand-off does with an ad set, which is nothing new

Each ad Format declares `deliverableSetIds: ['publish.campaign']`, so an ad set is a
document in the copy deck like any other: one folder, one markdown file, under
`01-copy-deck`. The recipe needed no line. `deliverable.translations` and
`deliverable.handoff` are the two deliverables an ad carries inside a video project's
profile — the same two every written Format carries — and `formatScope.test.ts` and
`formatDeliverableSets.test.ts` both have their rows.

## What this does not do

- **An ad preview: superseded by ADR 0233 (2026-09-12).** This ADR refused one on
  2026-09-05 because Google's preview does not show every combination. The owner's read of
  the app the same day (ADR 0202, addendum) named the ad-card frames as what the row owes.
  Each ad Format now declares its frame as pack data, drawn from the first lines under a
  note saying the destination chooses; `preview.skim` stays as the plain read.
- **No counted "3 of 15 headlines".** `min` and `max` are declared on every slot and go
  out in the structure projection, but no surface counts SECTIONS against them yet. The
  requirement is stated in each cap's own sentence, which the writer reads at the field.
  Recorded as a left-open row.
- **No pins, no final URL, no bulk file.** A pin is a placement instruction, a URL is an
  address, and a native bulk upload needs the destination's own identities. None of them
  is writing.
- **No landing page.** Its own condition — a drawn search-result row and fold — is
  unchanged.

### 7. One difference between the three, found in the browser and kept

Deriving a Google or Microsoft search ad leaves the Message's own sections beside the ad's
slots, with their own titles, because every slot of a search ad declares a `max` and
`deriveDocumentFromSource` has no repeatable slot to pour them into. Deriving a META ad
pours them into Primary text, because Meta's slots declare no `max` — the cardinality its
own schema does not publish. Both are the shipped derive doing what it does; neither was
special-cased. The search-ad behaviour is the one a writer wants (a proposition is raw
material for a thirty-character headline, not a headline), and the Meta behaviour is too (a
proposition IS a candidate primary text). It is recorded here because it looks like an
inconsistency and is not one.

## Verification

Full gate. Browser-verified in Chromium, in English and in Arabic, on a Campaign project:
an ad set derived from the Message through the derive menu, a headline over and under its
cap, and Arabic text rendering right-to-left in the same field. The walkthrough is
[`reference/ad-set-walkthrough-2026-09-05.md`](../reference/ad-set-walkthrough-2026-09-05.md).

## Addendum, 2026-09-05 — which checks run over an ad

ADR 0191 landed on `main` while this unit was open and made `checkIds` a required field:
a Format now declares which of the list-driven checks run over it, and
`formatChecks.test.ts` fails a Format that declares none. So the three ad Formats needed a
list, and the list is a decision rather than a formality.

**They take the Message's list: everything declarable except Coverage.** Coverage calls a
section a stub when its body is under a quarter of the piece's average section length, and
a search ad is the shape that breaks it hardest. A thirty-character headline standing
beside a ninety-character description is not a short section; it is the destination's own
slot at the destination's own size. Coverage would report every headline in a correct ad
as too short, every time. That is the same reason the Message omits it (ADR 0191's own
worked case), reaching a Format whose slots are even more unequal. On a Meta ad the reason
is plainer still: its slots declare no maximum at all, so a one-line headline sits beside
a primary text that can run for paragraphs, and the average those two produce describes
neither of them.

**Two of the checks it keeps are why an ad wants checking at all.** `superlative` is a
check against advertising claim rules; a Newsletter declares it because a copy job hands it
off, and an ad IS the copy job. `must-say` and `must-not-say` read the campaign brief's
mandatories, which for an ad are the lines legal put there. The rest are the ordinary prose
checks, and they read a thirty-character line the same way they read a paragraph.

**What this loses, said plainly:** Coverage's other half reports an EMPTY section, and that
would have been useful on an ad set, where an unfilled headline slot is a real omission. It
goes with the rest because Coverage is one check. Splitting it was not ADR 0191's unit and
is not this one's; a search ad's slots are few enough, and captioned by their own cap rows,
to see empty at a glance.

## History

- 2026-09-12: ADR 0233 supersedes the ad-preview refusal and re-verifies the Google caps
  first-hand. The three questions, §4's table and the refusal under "What this does not
  do" are rewritten to the current state (ADR 0221 rule 3).

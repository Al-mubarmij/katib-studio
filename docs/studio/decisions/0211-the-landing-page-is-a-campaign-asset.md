# ADR 0211 — The landing page is a campaign asset, and there is nothing honest to draw

- **Status:** Accepted. Its §3 was turned round by ADR 0259 point 11 on 2026-12-30 (C9-14): a page has its words for a search, for a shared link and for its pictures, and the first two are drawn.
- **Date:** 2026-09-05
- **Numbering:** 0211, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it. It is the highest plus one at the
  moment of the claim, which is what the ledger requires; a hole below it may be a claim
  whose branch is not pushed yet.
- **Authority:** [`NOW.md`](../NOW.md) §3, which after the ad set landed names the landing
  page as the one half of that entry still open.
  [`reference/copywriting-studio/04-the-campaign.md`](../reference/copywriting-studio/04-the-campaign.md)
  part 1 names the search-ad set and the landing page as the campaign's first two assets,
  and part 4 §4 records why both were withheld. The eight-pack plan behind them is
  `docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
  §2A, where the page belongs to the "Web Page Section-Stack" archetype.
- **Grounding:** [`research/landing-page-copy-conventions.md`](../research/landing-page-copy-conventions.md)
  (checked 2026-09-05, written for this unit), which reuses the tier method
  `ad-copy-published-limits.md` established rather than inventing a second one.
- **Builds on:** ADR 0206, whose shape this follows exactly — a Format per destination
  kind, declared through the Message's own `repurposeTargets`, on ADR 0208's counted slot
  and ADR 0014's canvas. It lands on that unit's branch for the same reason that one landed
  on the counted slot's: it adds no mechanism of its own.
- **Closes:** the second half of ADR 0158's part 4 §4 deferral, and with it the whole of it.
- **Did not build, on its day:** the Web page TYPE. The studio's own feature map
  (`reference/copywriting-studio/02-feature-map.md` §4) gives that type the search-result
  row and the share-card frames, the title/slug/meta fields, and heading level on a section,
  and names those frames as seams the type has to build. This unit ships the landing page as
  a Campaign ASSET on the seams that already exist, which is all the campaign needs.

## The three questions, answered first

**Does it augment the writer? Yes, and the test is what a writer can now do that they
could not.** The pain the campaign's own page names first for this asset is not length: it
is that "the ad says one thing, the landing page opens on another"
(`reference/copywriting-studio/01-pains-and-answers.md` §2). Both documents are now cut
from the same Message, so the proposition each was written from is recorded (ADR 0149), and
both declare the `promises` lane — the ad's promise is a setup and the page's opening is
its payoff, which is the mechanism ADR 0133 already built and nothing else in the trade
checks before anything ships. Beyond that: every part of the page is a SECTION, so it
carries Takes, and the studio's Findings, craft instruments, Names and terms and Arabic
checks all reach a landing-page headline without one of them being wired a second time.
Nothing generates a headline, ranks one, or scores a page.

**Does it follow the studio's soul? Yes, and in the same three ways the ad set does.** It
is a document on the single ProseMirror canvas (ADR 0014), never a grid of fields — the
mistake that reached `main` and came back off it (ADR 0201). It is an ASSET of the Campaign,
declared through the same `repurposeTargets` seam a Newsletter uses (ADR 0038), so
availability is data per project type and no project that is not a Campaign is offered one.
And it ends at hand-off, in the copy deck, because that is where a copywriter's job on a
page ends: what happens after — the build, the design, the traffic — is not writing.

**Is it verified and grounded? Yes, and the most important finding is an absence.** Every
part name below is the trade's own, transcribed from the pass rather than composed here.
Not one slot declares a cap, and that is the finding rather than a gap: no destination
publishes a length for a landing page's headline, subhead, body or button, because the page
is one the writer controls end to end. The two fields a search engine does touch have no
published length either. The pass says plainly which of its claims are first-party and
which are trade convergence, and this ADR repeats the distinction rather than flattening it.

## What was actually there

ADR 0158 shipped the Campaign with three assets and named the two it was holding back, each
with a condition: an ad set was to wait until "its slots carry the platform's published caps
and its card is drawn", a landing page until "its search-result row and its fold are".

ADR 0206 built the ad set — and, on evidence, met only the first half of its condition and
refused the second. It did not draw the card: Google's own preview page says a preview does
not show every combination and may omit assets and shorten copy, so drawing a plausible
search result would be a picture of something that will not happen.

This unit reaches the same place from the other direction, and further: it meets NEITHER
half of its condition as written, and the ADR is mostly the evidence for why the condition
was the wrong test.

## The decisions

### 1. The landing page is one Format, and it is an asset, not a type

`format.landing-page`, `family: 'web'` — the first member of the family the feature map
calls the Web page, of which a campaign's landing page is one member and the about, feature
and pricing pages are that type's own unit. It declares no `standaloneCreation`, so it can
only be cut from a Message: a landing page written for no campaign is a page with no offer
on it. It declares `deliverableSetIds: ['publish.campaign']`, so it goes into the copy deck
as its own folder with no recipe change, exactly as the ad set does.

### 2. No cap on any slot, and that is the finding

An ad slot has a published maximum because the destination owns the field and enforces it.
A landing page has no such owner. The pass found no first-party number for a headline, a
subhead, body copy or a button — and for the button it found that there is no platform in
the picture at all, because the button is the writer's own markup. The trade's "2–5 words"
is craft advice, not a limit, and it is not stated as one anywhere in the pack.

The two fields a search engine does touch are the same story with a first-party source:
Google's own two pages, read on 2026-12-30, say there is no limit on a title or on a description,
and that both are cut to fit the device. The "50–60 characters" and "150–160 characters" figures every
SEO tool enforces have no first-party citation the pass could find or verify. So there is
nothing to cite, and a number we cannot cite is not a cap (`caps.ts`, rule 1). This is the
Meta ad's finding in a different shape, and it gets the same declaration: no cap, no
invented number.

### 3. The page in a search, and as a shared link, has its own words and is drawn

_Current since 2026-12-30 (ADR 0259 point 11). On 2026-09-05 neither was drawn, for two reasons: Google
publishes no length, and it may show a title it made itself. The first holds and is no obstacle. The second is
said in Help._

A page of a site has five more parts, offered and never seeded, each with its Arabic name: **SEO title**
(«العنوان في البحث»), **Meta description** («الوصف التعريفي»), **Social title** («عنوان المشاركة»), **Social
description** («وصف المشاركة») and **Alt text** («النص البديل»), which a page may have as often as it has
pictures. The Landing page, the Web page and the Sales page say them once between them (`packs/src/onAPage.ts`).

**None has a limit.** Google's own pages, read on 2026-12-30, say there is no limit on either text and that the
result is cut to fit the device's width; the Open Graph protocol states no length. Shopify's 70 and 160 are the
limits of its own form. So nothing is counted, and no line is over.

**What is drawn is cut by the browser, at the width it is drawn at:** a result on a phone, one on a computer, and
a link's card. The computer's 600 px is what the trade measures by. Google does not publish it, and the research
note says so. The site's name and the picture are grey bars, since the studio does not hold them, and so is a
part nobody has written. The studio puts no other words there: a search would choose its own. A link's card has
the search's words where it has none of its own, as sites do.

### 4. The fold is an order, not a drawing

The corpus already grounds the fold (`the-fold-and-scroll-cues.md`, with NN/g's own
citations), and the pass found no landing-page-specific number: nobody publishes a length a
hero must fit inside, and where the fold falls depends on the visitor's viewport, which the
studio would have to invent. What the trade DOES state about the fold is structural, and
every source in the pass agrees on it: the headline, the subhead and the one action belong
together, before a visitor scrolls.

That is a fact about ORDER, and order is exactly what a `structureTemplate` is. So the hero
is the first three slots, all seeded, and a new page opens on them. A drawn fold line would
have added a pixel number to a fact the slots already state truthfully.

### 5. The parts are the trade's own names, and only the agreed ones are seeded

| Slot | Seeded | Why |
|---|---|---|
| Headline | yes | The hero. Every source names it the highest-leverage line on the page. |
| Subhead | yes | The hero. Sources split on whether it is required; it is seeded and its hint says what it is for. |
| Call to action | yes | The hero. "One goal, one CTA" is the page's defining structural rule in every source. |
| Problem | no | Named as its own block, and sources disagree about whether a given page needs one. |
| Section | yes | The body, and the first slot with no maximum. |
| Proof | yes | The trade's "social proof". |
| Objections | no | A block, often written as an FAQ. |
| Closing call to action | no | The same action at the end, which the trade names separately. |

The pass found no canonical ordered list the whole trade defers to — only a recurring SET
of parts assembled differently depending on the offer. So the parts every source names as
always present are seeded and the rest are declared roles a writer gives a section they
add, which is what `seed: false` is for and what the search ad's display path already does.
Seeding an eight-part skeleton the trade itself does not agree on would be the studio
deciding something about the writer's page that it has no business deciding.

**Two wording decisions that are ADR 0039's rule doing its job.** The trade's full name for
the fourth slot pairs the problem with the *promise*; the second word is not used, because a
promise in this studio is a setup and its payoff (ADR 0133) and one word means one thing.
And the trade's "social proof" is declared as **Proof**, the word and the role id the Message
already uses for the same thing (ADR 0158) — which is why a Message's Proof sections land in
the page's Proof slot by role when the page is cut from it, rather than being poured into
its body.

### 6. Risk reversal is named, not declared

A guarantee, a refund or a free trial is a real recurring block, and the pass found the
trade genuinely split on whether it is a section of its own or part of the objections
block. Declaring a slot for something sources disagree about would be inventing a
convention; so it is named in the Objections hint, where the sources that do not separate
it put it, and this paragraph records that the split is the reason.

### 7. Measured in words, not characters

The ad Formats are measured in characters because a destination counts characters. Nothing
counts a landing page but a reader, so it takes `lengthUnit: 'words'` with the reading pace
and the same citation the Article carries (ADR 0042 §1) — and the feature map lists reading
time among the web page's own instruments. `preview.paginated` is deliberately absent: a
landing page is one continuous page a visitor scrolls, not a thing cut into pages.

### 8. Where this disagrees with ADR 0210, and exactly what the disagreement is

ADR 0210 (PR #85) ships `format.web-page`, the general section stack — Hero, About,
Feature, Pricing, FAQ — and its §4 says that a landing page is that same stack "with a
destination profile over it", and that `MESSAGE_FORMAT.repurposeTargets` should still not
name `format.landing-page`. Both units were built the same day and neither read the other
first, so the record has to say plainly where they agree and where they do not.

**They agreed on one half, and reached it independently.** Neither drew a frame on that day. Both Formats
have had the same one since 2026-12-30, with the parts it is drawn from (§3).

**They disagree on one thing: whether a landing page is the web page's stack plus
something, or a stack of its own.** It is a stack of its own, and three pieces of evidence
say so.

1. **The archive lists them as two rows, not one row and a modifier.** §1C gives "About /
   feature / pricing pages | Section stack | Modular, scannable, action-oriented sections"
   and, separately, "Landing page | Section stack, single-goal | One offer, one CTA;
   matched to ad/awareness stage". The shared words are the length unit; the conventions
   column is different in each.
2. **The trade's own definition is a distinction, not a degree.** Unbounce's glossary
   defines a landing page as a page with "just one single call to action and no website
   navigation", against an ordinary web page which "typically [has] many goals and
   encourage[s] exploration" (`research/landing-page-copy-conventions.md` §1). A profile
   cannot take the navigation off a page or replace About, Feature and Pricing with a
   problem and an objection block. Doing that means replacing the structure schema, and the
   structure schema is the record.
3. **A destination profile carries the DESTINATION's facts, and none of these are.**
   A profile holds frames, fields and published caps — what somebody else's surface does
   with the writing. Problem, Proof, Objections and the closing ask are the writer's own
   argument. A profile laid over Hero/About/Feature/Pricing/FAQ would hand a landing page a
   search-result row it cannot honestly draw and still leave it nowhere to put an objection.

**And one structural consequence, because it costs the writer something real.** ADR 0210's
Hero is ONE section holding "a headline, the line under it, and the button's words" in its
body. A section is what carries Takes — the alternates a line was chosen over — and
headline alternates are the landing-page copywriter's whole working method. Three lines in
one section share one list of alternates. Here they are three sections, and each keeps its
own.

**What is not in dispute, and what a later unit inherits.** The Web page type still owns
the slug, heading level on a section, and the designer
and developer notes, exactly as ADR 0210 §4 and the feature map §4 place them. When that
profile is built it is DATA, and this Format declares it like any other — one more record,
not a second stack. The two units also touch the same three files
(`MESSAGE_FORMAT.repurposeTargets`, `registry.ts` and `theCampaign.test.ts`, where ADR
0210's branch still carries the `not.toContain('format.landing-page')` line this unit
replaces), so whichever lands second keeps both Formats and this ADR's assertion.

### 9. The checks it declares, and the one it does not (addendum, 2026-09-05)

ADR 0191 landed on `main` while this unit was being built and made `checkIds` a Format's
own declaration, so a landing page has to say which checks run over it. It declares the ad
set's list exactly, reached by the same seam and for the same reason: everything except
**Coverage**.

Coverage calls a section a stub when its body is under a quarter of the document's average
section length, which is a meaningful comparison only where a document is made of
comparable stretches of prose. A landing page is deliberately not: a one-line headline, a
one-line subhead and a two-to-five-word call to action stand beside paragraph-length
Sections and Proof. Coverage would report the page's highest-leverage line as too short,
every time, on a page that is correct — the same failure the Message's own note describes
for a one-sentence Proposition above paragraph-length Pillars, and the same one ADR 0206
records for a thirty-character ad headline.

Everything else runs, and two of them are why a page wants checking at all. `superlative`
is a check against advertising claim rules, and a landing page is where an ad's claim is
repeated at length. `must-say` and `must-not-say` read the campaign brief's mandatories,
which on a page are the lines legal put there. The rest are the ordinary prose checks, and
a headline is prose.

## What this does not do

- **No slug, and no name of the site.** They are the builder's.
- **No drawn fold.** §4.
- **No cap anywhere.** §2. When a first-party page becomes reachable and publishes one, it
  goes in as data and nothing here changes.
- **No counted "one CTA".** The rule is stated in the slot's own maximum and its hint; no
  surface counts a page's sections against the trade's convention, and none should — the
  studio states conventions and never gates a keystroke (ADR 0026).

## Left open, on purpose

Named here rather than in the Open questions registry, whose §B is inside 200 bytes of its
byte budget and which this unit will not push over it (ADR 0109):

1. ~~**Open Graph and share-card lengths.**~~ Closed 2026-12-30: ogp.me states none.
2. ~~**Google's title-link and snippet pages, read first-hand.**~~ Closed 2026-12-30: §3.

## Verification

Full gate. Browser-verified in Chromium against the dev server, in English and in Arabic, on
a Campaign project: the page cut from the Message through the derive menu, its hero and its
Proof seeded, the Message's own sections landing in the body slot, Arabic rendering
right-to-left in the same field with the chrome staying English (FR-U216), and the copy deck
written to disk with the page as its own folder. The walkthrough is
[`reference/landing-page-walkthrough-2026-09-05.md`](../reference/landing-page-walkthrough-2026-09-05.md).

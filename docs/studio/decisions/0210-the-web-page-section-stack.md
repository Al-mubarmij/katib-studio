# ADR 0210 — The web page is the campaign's section stack

- **Status:** Accepted Superseded in part by ADR 0250 (2026-09-27): the Skim lens it names is now the Outline, and `preview.skim` is `preview.outline`.
- **Date:** 2026-09-05
- **Numbering:** 0210, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it. The ledger gave the highest plus
  one, which is what the ledger rule says to take: 0203, 0205, 0207 and 0209 were claimed
  by units running in parallel today and a gap below the top may be a claim whose branch
  is not pushed yet.
- **Authority:** [`roadmap.md`](../roadmap.md) row **C2**, "The web page — the
  Section-Stack", which pull request #76 puts on the road and which
  [`reference/copywriting-studio/02-feature-map.md`](../reference/copywriting-studio/02-feature-map.md)
  §6 ranks second of the copywriting types, "for the two frames, the outline and the
  notes". The pack it names is
  `docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
  §2A line 81, the **Web Page Section-Stack**: one of eight surfaces over the shared
  Campaign core, not a ninth studio beside it.
- **Grounding:** the archive research above, quoted line by line in `formats.ts` and
  below; and the corpus entry
  [`research/copywriting-deliverables-and-tools.md`](../research/copywriting-deliverables-and-tools.md)
  §1, whose per-page deck conventions decide what is deliberately NOT a section role here.
  No new research was bought: the research-first rule was answered by the corpus index and
  the archive, and neither the stack's order nor its section types needed a source the
  studio does not already hold. Nothing here rests on a web page this session could not
  open.
- **Builds on:** ADR 0158 (the Campaign, and the `repurposeTargets` seam that makes an
  asset an asset), ADR 0026 (typed sections, which is the schema seam this pack needed),
  ADR 0014 (the one continuous canvas), ADR 0038 (the derive-target declaration).
- **Reverses nothing.** ADR 0201's instruction to a rebuild — a Campaign deliverable cut
  from the Message on the prose canvas, never a project type with its own field editor —
  is followed here as it is in ADR 0206.

## The three questions, answered first

**Does it augment the writer? Yes, and the test is what a writer can now do that they
could not.** A copywriter writing a website writes it in a Word file with hand-typed
headings, and the sections drift from the proposition they were meant to carry. Here the
page is cut from the Message with `File ▸ Add document ▸ Add document from Message`, so
the words it started from are recorded and its lineage to the proposition is kept (ADR
0149); its sections are the stack's own typed roles, so the Navigator, Skim and the
Inspector all read the page as a page rather than as headings that look alike; and
because it is a document, the craft instruments, Findings, Names and terms, the copy
checks and the Arabic checks reach a hero headline with nothing wired a second time.
Nothing generates a line, ranks one, or scores the page.

**Does it follow the studio's soul? Yes.** It is a WRITING surface for a broad audience —
a section stack is what anyone writing a website works in, not something a video creator
needs — and it is DATA: one Format record, declared as an asset of the Campaign through
the same seam a Newsletter uses, so no project that is not a Campaign is offered one
(feature availability is data per project type). It is derive-only: no
`standaloneCreation`, because a page cut from no message is a page with nothing to say. It
ends at hand-off, in the copy deck, because that is where a copywriter's writing job ends.
And it draws no page: Skim reads the outline and Paginated reads the words, but neither
renders a designed page, because a finished visual is not what this studio shows.

**Is it verified and grounded? Yes, and the one weak spot is named rather than papered
over.** Every section role and the order they sit in is transcribed from a line of the
archive research, cited in `formats.ts` beside the role itself. NOT ONE SLOT CARRIES A
CAP, and that is a finding: nobody publishes a maximum for a hero headline or a pricing
block, and a number whose source cannot be named is not a cap (ADR 0208's rule 1). The
weak spot is §2A:81's per-section "headline+body+CTA slots", which the flat canvas cannot
express; §5 below says exactly what became of it and what is left open.

## 1. What was actually there

At `main` today a Campaign holds a Message and three assets cut from it — Newsletter,
Article and Thread (ADR 0158) — and `formats.ts`'s own header states the rule that kept
the rest out: an id in `repurposeTargets` with nothing behind it "is a promise rendered as
kept". Part 1 of the campaign spec names the search-ad set and the landing page as the
first two assets, and part 4 §4 records why both waited: an ad set needs its slots to
carry published caps (now built, ADR 0206), and a landing page needs its search-result row
and its fold drawn.

The general web page was in neither list, and it is the one that needed nothing. That is
what this unit found and it is the whole reason the unit is small: §2B of the archive
divides a pack into a shared core and a declared part — "length unit · structure schema ·
applicable craft lenses · preview mode · export target" — and every one of those five is
already a field on `Format`. The structure schema in particular has been `structureTemplate`
since ADR 0026. So the Web Page Section-Stack is a record, not a surface.

## 2. The decision

`WEB_PAGE_FORMAT` (`packages/packs/src/formats.ts`), registered like every other Format,
named in `MESSAGE_FORMAT.repurposeTargets`, declaring `deliverableSetIds:
['publish.campaign']` and `editorSurface: 'prose'`.

Its five section roles are the archive's stack, in the archive's order, each citing its
own line:

| Role | Label | Seeded | Cited from |
|---|---|---|---|
| `hero` | Hero | yes, once | §2A:81 "hero"; §4:141 first; §1C:44 "Headline + subhead + CTA \| Above-the-fold promise" |
| `about` | About | yes, once | §2A:81 "about"; §4:141 second |
| `feature` | Feature | yes, repeatable | §2A:81 "feature"; §4:141 "Product/Feature" — the only role the sources put in the plural |
| `pricing` | Pricing | no (`seed: false`) | §2A:81 "pricing"; §4:141 fourth |
| `faq` | FAQ | no (`seed: false`) | §2A:81 "FAQ"; §4:141 last |

`seed: false` on the last two is ADR 0026's sponsor-read rule: an About page has no
pricing block, and starting every page with an empty one would be the studio deciding
something about the writer's page it has no business deciding. Both are offered by
`Add section` and by the Inspector's Role select, which is what `seed: false` means.

The rest of the record: `lengthUnit: 'words'` with `tempoWpm: 240` and the reading
citation, the Article's unit for the Article's reason (read, not spoken — ADR 0042 §1),
which is also what gives the feature map's Web page row the reading time it asks for;
`timelineLanes: ['threads', 'promises', 'takes']`, the Message's own three, and this is
the asset they were built for — a pillar declared in the Message is named on the section
of the page that carries it, and a promise made in an ad is paid off on the page it lands
on; `previewLenses: ['preview.paginated', 'preview.skim']`; `shipPresets: ['export.docx',
'export.pdf', 'export.plaintext']`, because the deck a copywriter hands over is a Word
file across three practitioner sources (corpus §1), PDF is the approval copy and plain
text is what a developer pastes from; `repurposeTargets: []` and therefore no
`sourceRoleLabel`, because nothing is cut from a page; and no `packagingProfileIds`, for
the Newsletter's and the Article's reason (ADR 0169) — see §4.

## 2b. The checks it declares, and the one it drops

ADR 0191 landed on `main` while this unit was in flight: every Format now declares its own
`checkIds`, and the guard `formatChecks.test.ts` refuses a Format that declares none. The
web page takes the Newsletter's list — filler, echo, weak opening, number, cliché, filter
word, constraint, must-say, must-not-say and superlative — including `superlative`, for the
Newsletter's own reason: a marketing page is copy that goes out under advertising claim
rules. The two Arabic checks are universal and are not declared by anybody
(`UNIVERSAL_CHECKS`), because their condition is has-Arabic-content rather than a kind of
writing.

**It drops Coverage, and the reason is ADR 0158's, applied to a page.** Coverage calls a
section a stub when its body falls under a quarter of the document's average section
length, once three sections carry real bodies (`STUB_FRACTION`, `COVERAGE_MIN_BODIES` in
`checks.ts`). That comparison means something where a Format's sections are comparable
stretches of prose, which is why every video and every other written Format declares it. A
web page's sections are not comparable by design: the Hero is a headline, the line under it
and a button's words, while About, Feature and FAQ are paragraphs. On the ordinary shape of
a page, the hero sits far under the average, and Coverage would report the one block a
visitor actually reads as too short. The empty-section half of Coverage would still be
useful; losing it is the honest cost of Coverage being one check, the same cost the Message
already pays, and splitting it belongs to that unit rather than this one.

## 3. No cap on any slot, and why that is the finding

ADR 0208 built `SectionSlot.cap` and its rule 1: a number whose source cannot be named is
not a cap. Applied here it produces nothing, and the nothing is the point.

Nobody publishes a maximum for a hero headline, an about block or a pricing block. The two
numbers that DO circulate for a web page — about 60 characters of title tag and about 155
of meta description (archive §1B) — are not caps on the page's writing at all: they belong
to the SEARCH RESULT ROW, they are pixel-width truncation rather than a refused input, and
they are secondary-source approximations. They land with the destination profile that
draws that row, and this unit does not draw it.

So the file declares no `cap` and no `hardCap`, and `theCampaign.test.ts` asserts the
absence rather than leaving it to be filled in later by somebody who reads an empty field
as an oversight.

## 4. The landing page is a SIBLING Format, not a profile over this stack

This section said the opposite when it was written, and the correction is recorded here
rather than quietly rewritten, because the reasoning is the useful part.

**What it claimed.** That a landing page is this same section stack with a destination
profile over it, on the strength of the archive's §1C:45 row — "Landing page | Section
stack, single-goal | One offer, one CTA; matched to ad/awareness stage".

**What is actually built.** ADR 0211 (PR #83, the same day) ships `format.landing-page` as
its own Format in the same `family: 'web'`, with its own section vocabulary: Headline,
Subhead, Call to action, Problem, Section, Proof, Objections, Closing call to action. Its
grounding is `research/landing-page-copy-conventions.md`, a discovery pass written for that
question.

**ADR 0211 is right, and the reason is mechanical rather than a matter of whose research is
newer.** A destination profile carries FIELDS and FRAMES — a title, a slug, a meta
description, the row that draws them. Section ROLES do not live there. They live in
`Format.structureTemplate`, which is per-Format by construction. So two pages whose blocks
are named differently cannot be one Format with two profiles; they are two Formats. And the
two vocabularies barely overlap: a landing page has no About and no FAQ block, this stack
has no Problem, no Objections and no Closing call to action. The archive row that suggested
otherwise is one table cell in a pass that was mapping the whole deliverable landscape, and
it is superseded for this question by a pass that studied the page itself.

**So the two units divide like this, and neither claims the other's roles.**

| | This unit (ADR 0210) | ADR 0211 |
|---|---|---|
| Format | `format.web-page` | `format.landing-page` |
| The page it writes | a marketing site's own pages — home, about, feature, pricing | one page written for one campaign, with one offer |
| Section roles | hero, about, feature, pricing, FAQ | headline, subhead, cta, problem, section, proof, objection, closing-cta |
| Governs | the general web page, and the Web page TYPE's future seams — the search-result row, the share card, the title/slug/meta fields, heading level on a section | the campaign's landing page |

ADR 0211 §"Does not build" reserves those seams to this side in its own words, and its
`LANDING_PAGE_FORMAT` comment names "the about, feature and pricing pages" as this unit's.
The two agree; only this section's first draft did not.

**What the original claim was right about, and what survives it:** the landing page must
not be a project type of its own with its own field editor (ADR 0201), and it must not be a
second general web-page stack. ADR 0211 is neither.

**Addendum, 2026-09-05: ADR 0211 §8 governs, and adds three grounds to the mechanical one
above.** The archive's own §1C lists the two as SEPARATE rows with different conventions —
"modular, scannable, action-oriented sections" against "Section stack, single-goal; one
offer, one CTA" — so even the line this ADR first leaned on distinguishes them. The trade
defines a landing page *against* a web page: one call to action and no navigation
(Unbounce's glossary, cited there). And headline alternates are the copywriter's own
method, so Headline, Subhead and Call to action are three sections that each carry Takes,
which one Hero section could not. **Not in dispute, and reserved to this unit:** the Web
page type still owns the search-result row and share-card frames, the title/slug/meta
fields, heading level on a section, and the designer notes — and when that profile exists
it is DATA that `format.landing-page` declares like any other Format, which is the one
thing this section's first draft had the right instinct about.

## 5. What is left open, on purpose

**The per-section sub-slot.** §2A:81 says each section block carries "headline+body+CTA
slots", and a copy deck really does hand a designer three labelled lines per block. A
section on this canvas has a heading and a body, so the heading is the block's headline and
the line under it and the button's words are written in the body — which is where the
hints put them. A sixth "Call to action" ROLE was considered and refused: it would file the
hero's button in a different block from the hero, which is not what any source describes. A
named sub-slot inside a section is a real mechanism the studio has never had, it would
touch every Format, and it is not invented here. No OPEN-QUESTIONS §B row is added for it —
that file is 151 bytes from its budget and nothing in it could honestly be archived today —
so this paragraph is its record, and C2's roadmap row is where it belongs when the family's
next surface needs it.

**M9, the skim and the first five seconds**, which the roadmap hangs on C2. This unit
DECLARES the preview lenses; it does not build the five-second read. The roadmap row
already says the five-second-test practice is not in the corpus and must be checked before
anything is drawn, and that stands.

## 6. Guards

- `theCampaign.test.ts` — the page is in `repurposeTargets` and resolves; the five roles
  are exactly the archive's five in the archive's order; not one slot carries a cap; the
  surface is `prose`, the preview lenses and method tags are non-empty, the deliverable set
  is the copy deck alone, and there is no `standaloneCreation`, no `repurposeTargets` and
  no `sourceRoleLabel`.
- `formatChecks.test.ts` (ADR 0191) — the Format declares a non-empty check list. It
  caught this unit in CI: the guard landed on `main` after this branch was cut, so the
  Format shipped with no `checkIds` at all until §2b answered it.
- `formatScope.test.ts`, `formatDeliverableSets.test.ts`,
  `productionPacketFoundation.test.ts` — the three per-Format tables that must be told
  about a new Format by hand, on purpose: when a Format's scope changes, a person should
  have to look.

## 7. The browser walkthrough

`reference/web-page-walkthrough-2026-09-05.md`, run against a real build in Chromium in
both languages. It records what a writer sees, including the two things a test cannot
assert: that the Arabic paragraph resolves right-to-left inside an otherwise-English page,
and that the derive submenu is correctly GREYED once the web page is the open document,
because nothing is cut from a page.

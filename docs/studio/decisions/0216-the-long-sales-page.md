# ADR 0216 — The long sales page, and the rung a block is written for

- **Status:** Accepted Superseded in part by ADR 0250 (2026-09-27): the Skim lens it names is now the Outline, and `preview.skim` is `preview.outline`.
- **Date:** 2026-09-05
- **Numbering:** 0216, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it. The ledger gave the highest plus one, which
  is what the ledger rule says to take: 0212 to 0215 were claimed by units running in
  parallel today, and a gap below the top may be a claim whose branch is not pushed yet.
- **Authority:** [`roadmap.md`](../roadmap.md) row **C7**, "The long sales page — the Long
  Sales-Page Editor", which pull request #76 puts on the road. The pack it names is
  `docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
  §2A line 82, one of eight surfaces over the shared Campaign core (ADR 0158) — never a
  ninth studio beside it. The owner's ruling that copywriting is the wedge (§A20,
  2026-09-03) is why this family is being built at all.
- **Grounding:** a new corpus entry,
  [`research/long-form-sales-page-structure.md`](../research/long-form-sales-page-structure.md)
  (2026-09-05), which went looking for what the published record says such a page is MADE
  OF and reported the whole landscape including what it could not settle; the archive
  above, treated as claims to check rather than as truth; and this corpus's own
  [`copywriting-studio-features.md`](../research/copywriting-studio-features.md) and
  [`copywriting-deliverables-and-tools.md`](../research/copywriting-deliverables-and-tools.md),
  reused rather than re-bought.
- **Builds on:** ADR 0192 (the reader's five rungs and the ten copy structures, which this
  unit reads and does not rebuild), ADR 0158 (the Campaign and its `repurposeTargets`
  seam), ADR 0026 (typed sections and the sponsor-read seeding rule), ADR 0014 (the one
  continuous canvas), ADR 0208 (`SectionSlot.cap` and its rule 1), ADR 0191 (checks
  declared per Format), ADR 0038 (the derive-target declaration), ADR 0129 (the bundle
  budgets), ADR 0004 (nothing is scored) and ADR 0013 (one fact, one home).
- **Reverses nothing.** ADR 0201's instruction to a rebuild — a Campaign deliverable cut
  from the Message on the prose canvas, never a project type with its own field editor —
  is followed here.

## The three questions, answered first

**Does it augment the writer? Yes, and the test is what they can now do that they could
not.** A copywriter writing a long sales page writes it in one undifferentiated column and
holds the argument's shape in their head. Here the page is cut from the Message, so the
words it started from are recorded and its lineage to the proposition is kept (ADR 0149);
its parts are the trade's own named blocks, so the Navigator, Skim and the Inspector read
it as a sales page rather than as headings that look alike; each block can be marked with
the rung of the reader's ladder it is written for, and the shelf then shows the page as the
sequence of rungs it climbs — which is the one thing the trade says decides whether long
copy works, and which lives in nobody's tool (the research pass looked and found none).
And because it is an ordinary document on the one canvas, Findings, the craft instruments,
Names and terms, the copy checks and the Arabic checks reach a sales page with nothing
wired a second time.

**Does it follow the studio's soul? Yes.** It is a WRITING surface for a broad audience —
anyone writing long persuasion works this way, and nothing here is about video. It is DATA:
one Format record, one ladder record, declared as an asset of the Campaign through the same
seam a Newsletter uses, so no project that is not a Campaign is offered one and no other
Format grows the mark or the lane. It is derive-only, because a page that sells nothing in
particular has nothing to say. Nothing is generated, ranked, scored or detected: a rung is
CHOSEN by the writer and never inferred from a word, and there is deliberately no readout
anywhere saying which rungs a page covers or lacks (§4). And it ends at hand-off, in the
copy deck, because that is where a copywriter's writing job ends.

**Is it verified and grounded? Yes, and the weak spots are named rather than papered
over.** Every block below is transcribed from §1 of the research pass and cited beside the
block itself. That pass is honest about its own reach: it could not fetch a single primary
source from this environment, so everything it reports is search-summary or secondary and
says so. Its two findings that bind this unit hardest are both negatives — no source
publishes a maximum length for such a page or any part of one (§3), and no two sources
give the same page-by-page order (§2) — and both are answered by declaring less rather
than by inventing more.

## 1. What was there, and what this needed

At `main` a Campaign holds a Message and the assets cut from it. The long sales page needed
almost nothing that did not exist: §2B of the archive divides a pack into a shared core and
a declared part — "length unit · structure schema · applicable craft lenses · preview mode ·
export target" — and every one of those is already a field on `Format`.

What it genuinely needed is the ONE thing §2A:82 asks for that no Format could express: a
per-block mark saying which reader the block is written for. That is this ADR's only new
mechanism, and it is two small fields and one lane.

## 2. The parts of the page, and why the order is a starting arrangement

`SALES_PAGE_FORMAT` (`packages/packs/src/formats.ts`), registered like every other Format,
named in `MESSAGE_FORMAT.repurposeTargets`, `editorSurface: 'prose'`,
`deliverableSetIds: ['publish.campaign']`.

Thirteen roles. Eleven are the blocks §1 of the research found the trade converges on;
`subhead` is the twelfth because the sources say "often" rather than always; and `section`
is the running argument they all sit inside — AWAI's own account is "a headline and lead as
foundational elements; a **body** built around a core story or big idea", and the studio
already calls that a Section (ADR 0039).

| Role | Label | Seeded | From §1 |
|---|---|---|---|
| `headline` | Headline | yes | block 1, named by every account |
| `subhead` | Subhead | no | block 1, "and often a sub-headline" |
| `lead` | Lead | yes | block 2, the long-form tradition's own named opener |
| `section` | Section | yes, repeatable | AWAI's "body"; also the derivation's body slot (§3) |
| `story` | Story | no, repeatable | block 3, "story or agitation" |
| `proof` | Proof | yes, repeatable | block 4; the Message's own word (ADR 0158) |
| `offer` | Offer | yes | block 5 |
| `benefits` | Benefits | no, repeatable | block 6, AWAI's named bullet block |
| `objection` | Objections | no | block 7 |
| `guarantee` | Guarantee | no | block 8 |
| `urgency` | Urgency | no | block 9 |
| `cta` | Call to action | yes, repeatable | block 10, "repeated multiple times down the page" |
| `ps` | P.S. | no | block 11; the Newsletter's own word |

**The order is the one those accounts most commonly present, and it is not a schema.** The
pass's own words: "No two secondary sources checked this pass gave an identical page-by-page
anatomy; what converges is the SET of jobs, not one canonical sequence." So the template is
a starting arrangement the writer reorders on the canvas, and nothing anywhere checks a
draft against it.

**Only six are seeded** (ADR 0026's sponsor-read rule): the four every account names, plus
the body they sit inside and Proof for the derivation reason in §3. Seeding a
thirteen-part skeleton the trade itself does not agree on would be the studio deciding
something about the writer's page it has no business deciding.

**No slot carries a cap, and that is the finding** (ADR 0208 rule 1). §3 of the pass went
looking for a published length and found none: nobody states a maximum; the reference word
counts that circulate disagree with each other (short-form under about 1,200 words;
"long-form" variously 2,500 to 8,000; one platform's own stated average of 5,000); every
teller frames their own number as non-binding; and the trade's maxim, "as long as it takes
to make the sale, no longer", could not have its usual attribution verified. A disputed
range from secondary sources is not a cap. `theSalesPage.test.ts` asserts the ABSENCE, so
an empty field cannot later be read as an oversight.

## 3. The body slot, and the defect the browser pass found

The first version of this Format had no `section` role. The browser walkthrough then showed
a Message's Proposition and Pillar landing on the page as **Call to action** blocks — which
is nonsense to a writer, and it was nobody's bug but this Format's: `deriveDocumentFromSource`
means by "the body" the first SEEDED slot with no maximum, and with the ask being the only
repeatable seeded slot, the ask was the body.

The fix is the right shape rather than a special case: the running argument is a real part
of the page (AWAI's "body"), it belongs before the offer, and a Message's proposition and
its pillars are exactly the material a page is written from. `proof` is seeded for the
other half of the same reason — the Message declares its own `proof` sections, so with the
slot seeded they land on the page's Proof BY ROLE instead of being poured into the body.

Recorded because it is the kind of thing only a real browser finds: every test passed while
the derivation was wrong.

## 4. The rung, the ribbon, and the rail

§2A:82 names four overlays. What became of each, said once so nobody has to guess:

**"Section blocks tagged to awareness stage" — built.** `Section.stage` holds a rung's own
id, a plain string, exactly as `Section.role` holds a role's; core never resolves it and
learns no vocabulary. `Format.sectionLadderId` says which ladder a Format's blocks may be
marked against, the same optional shape `deliverableSetIds` and `packagingProfileIds` take
and for the same reason — availability is data per kind of writing, and only the sales page
declares one. The control is the `<select>` the Role row above it already is (ADR 0046),
with the empty answer FIRST, because every mark is optional and a control whose way back to
nothing sits at the bottom is one a writer has to hunt in to undo something. It is
residue-free in both directions: clearing deletes the key, and a page marked and unmarked
again is byte-identical to one that never was.

**"An awareness-ladder ribbon" — built, as a lane.** The archive itself maps this overlay
onto this studio's own instrument: "Structure overlays (awareness stages, framework beats)
| **Promise** primitive + timeline shelf | Repurpose as 'beat/stage coverage' lanes on a
sales page" (line 183). So `TimelineLane` gains `'stages'`, declared by this Format alone,
rendering the page's marked blocks in DOCUMENT order with each rung's plain name — the
sequence the page climbs, including where it doubles back. An unmarked block is simply not
in the lane, exactly as an untagged section is not in `threads`.

**"A framework rail (AIDA/PAS/FAB)" — already shipped, in a different home, and
deliberately not built twice.** ADR 0192 put the ten published copy structures in the Craft
drawer's Method tab six days ago, each named by its own steps, credited, ticked by hand,
and reordered by the rung chosen on the brief. Building a second per-section mark for
"which step of the framework is this" was considered and refused on two grounds. The first
is ADR 0013: a block already carries what part of the page it is (`role`) and who it is
written for (`stage`), and a third mark reading "Attention" beside a role reading "Lead"
would be one fact in three homes. The second is measurable — ADR 0192 deliberately keeps
that catalogue OUT of the chunk a writer waits for, and `startupChunks.test.ts` fails the
build if it becomes statically reachable from the entry; a step control in the Inspector or
a step lane in the shelf would drag it straight back in, against a budget that may never be
raised (ADR 0129). The rail's content is shipped; where it lives is a decision, and this is
it.

**"Runtime/read-length meter" — already shipped, and declared here.** `lengthUnit: 'words'`
with `tempoWpm: 240` and the reading pace's own citation is the estimate the Inspector and
the status bar already show. No new instrument was built for it.

**And the thing that is refused.** The archive ranks "awareness-stage / framework coverage
meters — show which awareness stages / framework beats are present or missing" as an idea
(line 167). It is refused twice over, and the refusal is the point: this corpus already
checked and found **no real shipped tool that scores a draft's framework coverage**
(`copywriting-studio-features.md`, correcting the archived idea), and a structural verdict
over a writer's page is what ADR 0004 forbids. The marks are a reading; they never become a
readout. `TimelineLanes.test.tsx` asserts the empty lane says "No blocks marked yet." and
nothing about anything missing.

## 5. What it is that the landing page is not

Recorded so the two cannot drift. Both are pages that sell, and they are not the same
deliverable: a landing page is one offer and one action a visitor meets without scrolling;
a long sales page is the direct-response tradition's sales LETTER, read at length, whose
distinguishing claim is that the argument is sequenced by where the reader is standing.
They share the roles that are genuinely the same thing — `headline`, `subhead`, `proof`,
`objection`, `cta` — and this one adds the parts only the long-form tradition names, and
the ladder mark, which a single-offer page does not need because it is one rung by
definition.

## 6. The checks it declares

Every declarable check (ADR 0191), which is the Newsletter's and the Article's list exactly
— and this is the only campaign asset that takes `coverage` alongside the copy checks. The
prose checks and coverage belong because this is long running prose read by one reader;
coverage needs the piece's own average length to mean anything, which is why the Message
declines it and why a page of several thousand words is what it was built for. The copy
checks belong for the campaign's reason, and `superlative` matters here more than anywhere
in the studio, because a page of claims is where unearned superlatives collect. Bidi and
Arabic are absent because they are not declarable: their condition is has-Arabic-content
and they gate themselves on it.

## 7. Guards

- `theSalesPage.test.ts` — the roles are the researched set in the researched order; only
  the six are seeded; not one slot carries a cap and neither does the document; the ladder
  resolves and this is the ONLY Format that declares one or the lane; the surface is
  `prose`; the deliverable set is the copy deck alone; there is no `standaloneCreation`, no
  `repurposeTargets` and no `sourceRoleLabel`; and every video instrument stays away.
- `document.test.ts` and `ktb.test.ts` — the mark is residue-free, never mutates its input,
  survives a strict version-snapshot round-trip, keeps a rung id this build has never heard
  of, and refuses a non-string.
- `TimelineLanes.test.tsx` — document order, marked blocks only, an unresolvable rung shown
  as its stored id, nothing rendered for a Format that does not declare the lane, and no
  language of absence in the empty state.
- `salesPageStageRow.test.tsx` — the control renders for the sales page and NOWHERE else,
  the empty row is first, and a rung it cannot resolve keeps its own option.
- `formatScope.test.ts`, `formatDeliverableSets.test.ts`,
  `productionPacketFoundation.test.ts` — the three per-Format tables a new Format must be
  told about by hand, on purpose.

## 8. The browser walkthrough

`reference/sales-page-walkthrough-2026-09-05.md`, driven in real Chromium against the built
bundle. It records the derivation defect in §3 and its fix, that an Arabic paragraph
resolves right-to-left inside an otherwise-English page, that the Awareness lane draws the
marked blocks in document order, and that the page reaches the copy deck at hand-off.

## 9. Limits, stated

- **No primary source was in hand.** The research pass could not fetch a single one from
  this environment: Copyhackers, AWAI, StoryBrand, ClickFunnels and Schwartz's own book are
  all outside the egress allowlist, so every claim about the page's parts is
  search-summary or secondary and the entry says so per claim. Someone who can open them
  should check the block list and the order against them. That is the entry's own biggest
  gap and it is named there too.
- **Four branded frameworks were met and none of them ships**, which is ADR 0192's refusal
  holding a second time: a seven-part framework with a live certification programme, a
  six-step framework sold as a masterclass, and two more from a funnel-software vendor. The
  generic, unowned formulas of the trade are what ADR 0192 already ships, under their own
  steps.
- **The C7 roadmap row could not be ticked in this commit.** The row itself lives in pull
  request #76, which had not landed on `main` when this branch was cut; there is nothing on
  `main` to tick. It is ticked when #76 is merged into this branch, and this paragraph is
  the record until then.
- **The `spot` is not built.** §2A:85 makes a radio, VO or VSL spot a TIMED variant of this
  surface. A schema variant of a Format is a mechanism the studio has never had — the web
  page's own ADR left the same question open for the case study and the press release — and
  inventing one here for a deliverable nobody has asked for would be the improvisation this
  ADR is otherwise refusing. It belongs with whichever unit first needs a variant.
- **One ladder ships, and the naming question a second one raises is not answered.** The
  ladder record carries no writer-facing name of its own: the lane's word and the
  Inspector's word are chrome, and this studio keeps chrome copy beside the surface that
  renders it (`TimelineLanes.tsx`'s own stated rule). Both say "Awareness", which is the
  trade's word and the word the Campaign brief already uses to a writer. A second ladder —
  market sophistication is the obvious one, and ADR 0192 already ships its rungs on the
  brief — would have to decide whether the name comes from the pack instead. It is one
  field when somebody needs it.
- **Nothing detects anything.** No block is marked automatically, no coverage is counted,
  and no order is called wrong. That is not a limitation to be lifted later; it is ADR 0004.

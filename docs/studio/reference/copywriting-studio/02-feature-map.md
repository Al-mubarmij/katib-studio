# The copywriting studio — the feature map (for the owner, 2026-09-03)

_Part 2 of the copywriting studio's one solution ([`INDEX.md`](INDEX.md)). **Scope note,
2026-09-04.** The owner ruled on 2026-09-03 that this page on its own was too small: a list of
what other tools have, without the pains or the studio's own mechanisms turned to copy. It
stands as the INVENTORY part 1 draws from: the features by family with their precedents, what
stays out, the seven new seams, the types the features imply. One thing here is superseded:
the recommendation of the ad set first; part 1 recommends the Campaign, for the reason it
gives. Read it as the parts list, not the plan._

_The owner opens this to decide which features the copywriting side of the studio has,
before any project type is specified (roadmap row 0; owner ruling 2026-09-03: each type
gets its own features, and a brief plus a text document is a text editor, not a studio).
After the owner rules, the type spec is written from the features kept here. The world
side cites `research/copywriting-studio-features.md` and
`research/copywriting-deliverables-and-tools.md` (both checked 2026-09-03) and
`research/newsletter-and-thread-tools.md` (2026-08-28). The studio side cites a file and
line at HEAD, verified 2026-09-03._

## 1. The studio's promise, applied to copy

NOW §1 says what the studio does with any writing: it derives what the work needs from
the writing itself, shows the work as it will appear in the real world, checks it
against the real world's published rules, and hands off what the next person needs.
Craft aids are pull-only and after the writing. Nothing is scored, nothing is generated.

For a video that meant the runtime clock, chapters, the teleprompter, the shot list, the
packaging previews and Shorts. For copy it means different things, because the copy
lives somewhere else: in an ad card with a published cap, in a search result row, in an
inbox row, in a share card, in a button of a fixed width, in a thirty-second spot, and
finally in a copy deck a client approves and a designer builds from. The features below
are those things. None of them is the video's feature renamed.

## 2. The features, by family

Each row: what it does for the copywriter; the real precedent; its kind (a derived fact,
a preview, a check, a craft aid, a hand-off); what in the studio it extends, or NEW; and
which kinds of copy it serves. "Extends" names a shipped mechanism whose data seam
already exists; it never means "already done for copy".

### 2a. Derived from the copy itself

| Feature | For the copywriter | Precedent | Kind | Studio | Serves |
|---|---|---|---|---|---|
| Live count per slot against the destination's published cap, counted in graphemes | knows a headline is over Google's 30 or LinkedIn's 70 while typing, and that Meta only truncates past 125 | Google RSA, LinkedIn, Microsoft first-party specs; Meta's recommendations (deliverables §2.1–2.2) | fact | extends `packagingCount` (`packages/core/src/packaging.ts:521`, grapheme rule ADR 0024 §3) and the profile's `PackagingFieldRule` with `limitSource` (`packages/packs/src/packagingProfiles.ts`); NEW: fields declared per profile, not the fixed YouTube six | ads, email subject and preheader, meta title and description, UX strings |
| Reading time and word count | knows a page reads in four minutes | Medium's convention; a blog norm, not an email norm (newsletter entry) | fact | shipped: the ticker and reading clock (`packages/core/src/runtime.ts:255`, `READING_PACE_SOURCE`) | pages, emails, press |
| Spoken length for a spot | knows a :30 holds about 75–85 words | the VO script trade (deliverables §2.8) | fact | shipped: word budget from minutes and pace (`packages/core/src/targets.ts:201`), the speaking clock | radio, VO, VSL |
| Sentence rhythm strip | sees flat or varied sentence lengths at a glance | ProWritingAid's report (corpus: sentence-rhythm) | fact | shipped: Rhythm shelf lane (`apps/studio/src/pages/editor/RhythmTab.tsx`) | all prose copy |
| Repetition, filler, clichés, filter words, weak openings, numbers, bidi hazards | sees each occurrence, where, no grade | ProWritingAid's repeats and cliché finder; six independent cliché tools (features §Derive) | fact (a finding, never a score) | shipped: the checks engine (`packages/core/src/checks.ts:19`); NEW: checks declared per format, and copy-specific lists (vague superlatives with no fact beside them, the specificity idea; the plain-language checklist items) | all copy |
| Passive voice and adverb spans | sees them marked in place | Hemingway, Yoast (features §Derive) | fact | extends the checks engine with two more finders; never a percentage band | all prose copy |
| Heading structure of a page | sees the H1 and H2 outline the page will have | the copy deck's per-page markup guidance (deliverables §1); Yoast | fact | shipped: the Navigator's section tree and Skim (`SkimView.tsx`); NEW: a page's sections carry a heading level | web pages, articles |
| The deck's per-asset table | the deck assembles itself from the sections: asset, copy, notes, version | the copy deck (deliverables §1) | derived hand-off | extends the hand-off page and manuscript serializers (`packages/core/src/publish.ts:346`, `:454`); NEW: per-section notes that go out (2h) | all |

### 2b. Shown beside the writing

| Feature | For the copywriter | Precedent | Kind | Studio | Serves |
|---|---|---|---|---|---|
| The brief pinned above the work | the reader, the one idea, the promise, the ask, in view while writing | the Rule of One (archived craft §C2, generic); the IPA canon | show | shipped: the Brief node and the promise strip (`packages/packs/src/briefProfiles.ts:73`, promise field) | all |
| Tone words and mandatories beside the draft | what must be said, what never may, what it sounds like | the copy deck's front matter (deliverables §1); the IPA's objective, tone, mandatories (`briefProfiles.ts` header) | show | extends the brief profile with fields the video left out | all |
| Reader awareness and market sophistication set once | the two questions that decide where the copy starts | Schwartz's two ladders, encoded generically with attribution (archived craft §F) | show, and it reorders the craft aids | NEW: a closed-choice brief field (`BriefFieldShape` is line or block today, `briefProfiles.ts:27`) | ads, pages, emails, sales copy |
| Term list with do and don't pairs | the brand's words, one lookup away | Writer.com's Terms block, Do/Don't boxes; Mailchimp's public style guide (deliverables §2.3–2.4) | show | extends Materials (a term list is a material) plus a check (2c); NEW: a term record with usage example | all |
| Reference and voice-of-customer beside the draft, swipe from it | the reader's own words dragged into the copy, marked as theirs | Copyhackers' VoC process (archived craft §C1); Scrivener's copyholder (corpus) | show | shipped: Materials, exact passage links, the Coverage view (ADR 0020) | all |
| A swipe file of saved examples | past ads and lines kept, tagged, to study not copy | the trade's hand practice; Foreplay (features §Reuse) | show | extends Materials with tags; cross-project reuse is 2f | ads, pages |

### 2c. Checked against a published rule

| Feature | For the copywriter | Precedent | Kind | Studio | Serves |
|---|---|---|---|---|---|
| Over-cap per slot, stated as the platform's fact and its posture | "Google refuses this at 31; Meta shows 125 then See more" | first-party specs (deliverables §2.1–2.2) | check | extends `PackagingFieldRule` with the posture (refuse or truncate) as data | ads |
| Forbidden and required terms against the brief's mandatories | a must-say missing, a must-not-say present | memoQ's forbidden-term QA (features §Check); the brief's mandatories | check (a finding) | NEW check reading a brief field; the engine shape exists | all |
| Numbers present in both languages | a price in the English and missing in the Arabic | memoQ's number-consistency QA (features §Check) | check | extends the Translations node's staleness idea (ADR 0069) with one mechanical pair check | bilingual jobs |
| Localization headroom | an English button that will not fit once it is Arabic | the 20–40% expansion figure (deliverables §3; archived §1A) | check, stated as an estimate with its source | extends the count with a labelled estimate, the `visibleEstimate` shape | UX strings, ads |
| Plain-language checklist | the reader-first items, each present or absent, no score | US Plain Language Guidelines (features §Check) | craft, pull-only | extends the craft drawer's checklist shape (the beat sheet the writer ticks, `packages/core/src/craft.ts:189`) | pages, emails, press |
| Disclosure and opt-out facts | what sponsored copy must say; what an email must carry | FTC 16 CFR 255.5 (corpus: sourcing-disclosure); CAN-SPAM and RFC 8058 (newsletter entry) | fact | shipped for video packaging (`disclosureLine`); extends to email and sponsored copy as profile data | sponsored copy, email |

Out, and why: readability grades, headline scores, spam scores, SEO content scores,
brand-tone scores, predictive scores. Every one is a verdict (ADR 0004). Their
underlying counts, where they are counts, appear above as facts.

### 2d. Previewed in the real chrome

Every preview is a static frame with slots for the writer's own fields, the surrounding
chrome drawn true and nothing false drawn (the four rules in
`apps/studio/src/pages/editor/packaging/PackagingPreview.tsx`). The frame and its slots
are DATA per destination (`packagingProfiles.ts` header: a second destination is a
second record, not a second panel).

| Preview | Slots | Precedent | Studio | Serves |
|---|---|---|---|---|
| Search ad card (Google, Microsoft) | up to 15 headlines and 4 descriptions recombined; the platform's own preview admits it shows not every combination | Google Ads preview, first-party (deliverables §2.1) | NEW profile and surface; the frame mechanism is shipped | search ads |
| Social ad card (Meta, LinkedIn) | primary text with the See-more fold, headline, description | Meta and LinkedIn specs (deliverables §2.2) | NEW profile and surface | social ads |
| Search result row | title tag, slug, meta description, desktop and phone | Yoast (corpus: packaging-metadata-editor-preview) | NEW profile and surface | web pages, articles |
| Inbox row | from name, subject, preheader, with the phone's cut | Mailchimp's Email Info panel (newsletter entry) | NEW profile and surface | email, newsletter |
| Share card | title, description, image slot | Facebook, X and LinkedIn debuggers (features §Preview) | NEW profile and surface | pages, articles |
| Thread posts | each post rendered beside the composer | Typefully (newsletter entry) | the `post-composer` surface exists for the Thread format | social |
| A control in its width | a button label inside a box of the declared width | Frontitude's counter bound to a component (deliverables §2.3) | NEW surface | UX strings |

### 2e. Structure the copywriter drafts into

| Feature | For the copywriter | Precedent | Kind | Studio | Serves |
|---|---|---|---|---|---|
| Slot matrices with caps | the ad as its real fixed slots, not prose | Google, Microsoft, LinkedIn, Meta (deliverables §2.1–2.2) | structure | NEW: a format whose "sections" are capped slots; core reserves `lengthUnit: 'chars'` and `hardCap` (`packages/core/src/types.ts`) for exactly this | ads |
| Fields per deliverable, each with its own rule | the newsletter's six fields; the page's title, slug, meta, headings | Bynder Content Workflow; the copy deck's per-page columns (features §Structure) | structure | extends format slots with hints (`packages/packs/src/formats.ts:189`); NEW: per-slot cap and posture as data | all |
| Frameworks as scaffolds the writer fills or ticks | attention, interest, desire, action; problem, agitate, solve; before, after, bridge; features to benefits; the 4 U's and 4 C's | the archived craft pass, each generic and attributed (archived craft §E); no shipped tool detects coverage (features §Structure), so these are scaffolds and checklists, never meters | craft, pull-only | extends the craft drawer's templates and checklists (`craft.ts:58`); NEW: the catalogue declared per project type | all persuasive copy |
| Headline archetypes and the 4 U's | try a draft headline as a question, a how-to, a number, and judge the U's yourself | Caples' archetypes, Masterson and Bly's 4 U's (archived craft §A2, §E6) | craft | extends Takes (options per slot) with the archetype as the take's label | ads, pages, email subjects |
| The naming and tagline surface | many one-liners side by side, length shown, sound devices marked, a shortlist | Squadhelp's contest sequence; sound symbolism; tagline mechanics (deliverables §2.9; archived craft §D) | structure and craft | NEW: the `oneliners` surface core reserves (`types.ts`) | naming, taglines |
| Keyed strings with states | one row per string: key, text, limit, state, note | Ditto's components and Dev IDs; Frontitude (deliverables §2.3) | structure | NEW: the `grid` surface core reserves | UX copy |
| A set of related pieces as one job | an email sequence; a direct-mail package | ActiveCampaign sequences (archived §1D); the direct-mail package (deliverables §2.7) | structure | shipped: a project holds a job's several documents (ADR 0029, 0037); NEW: order and spacing between them | email sequences, direct mail |
| Common elements written once | headers, navigation, footer, boilerplate, in one place, printed once in the deck | the copy deck (deliverables §1); the press release's sub-100-word boilerplate (§2.6) | structure | extends a role (`common`) and the deck serializer; never live transclusion (ADR 0038 §3) | pages, press |

### 2f. Options, versions, reuse

| Feature | For the copywriter | Precedent | Kind | Studio | Serves |
|---|---|---|---|---|---|
| Options per slot, one chosen, all kept, with a note | five subject lines, one primary, the reasons kept | Ditto's Variants; the packaging option lists (deliverables §2.3; ADR 0024) | structure | shipped: Takes (`packages/core/src/takes.ts:49`) and packaging options with a primary (`packaging.ts:294`); NEW: a note on a take | all |
| Keyed candidate values for one slot | a headline written three ways for three ad groups | Unbounce's dynamic text replacement, the writing side only (features §Preview) | structure | extends Takes with a key label | landing pages |
| Version panel and what changed | "V2 of 3, 3 September: shortened the hero" | the copy deck's title page and prose change-notes (deliverables §1) | hand-off | shipped: named saves and compare (`packages/core/src/version.ts:11`, `compareVersions.ts`); NEW: the note travels into the deck | all |
| The deck's revision notes instead of track changes | the client reads three sentences, not a red page | the copy deck (deliverables §1) | hand-off | extends the version label into a note | all |
| Cross-project reuse: brand terms, boilerplate, past lines | the client's words and the approved boilerplate follow the writer into the next job | Writer.com's snippets; a DAM's reuse; the swipe file (features §Reuse) | reuse | NEW and outside today's one-project model; needs its own decision | all, later |

### 2g. Bilingual and Arabic

| Feature | For the copywriter | Precedent | Kind | Studio | Serves |
|---|---|---|---|---|---|
| The Arabic as its own write beside the English, per section, against the same brief | not a translation column; two decks answering one brief | Gulf practice, priced per language; "White Friday" (deliverables §3) | structure | shipped: per-section Translations with language, Arabic register and numerals (`packages/packs/src/deliverableSpecs.ts:187`, ADR 0064–0070); NEW: the pair is two writes, both out, both in the packet | all bilingual jobs |
| Counts that are true for Arabic | graphemes, not code units; expansion stated | ADR 0024 §3's own rule; the unconfirmed double-width question (deliverables §3) | fact | shipped counting; the platform question stays "not confirmed" in the data's source sentence | ads, UX |
| Number consistency across the pair | see 2c | memoQ | check | NEW check | bilingual |
| Arabic readability | a syllable-based Arabic metric exists and is not Flesch | OSMAN, peer-reviewed (features §Arabic) | fact, if ever shown | not built; recorded so no English formula is run over Arabic | Arabic prose |
| Diacritics on a spoken line | a VO line marked so it is read right | Mishkal, Farasa (features §Arabic); the studio's pronunciation guide (ADR 0025) | craft | extends the pronunciation deliverable; automatic diacritization is an algorithmic call and stays out | spoken Arabic |
| Bilingual deck layout | Arabic right, English left; stacked Arabic above | Gulf design convention, search-summary only (deliverables §3) | hand-off | NEW packet page; the convention needs a first-party check before it is drawn | bilingual |

### 2h. Hand off

| Feature | For the copywriter | Precedent | Kind | Studio | Serves |
|---|---|---|---|---|---|
| The copy deck: title page, version panel, front matter from the brief, style notes, common elements, per-asset tables with notes | one document the client approves and the designer builds from | the copy deck (deliverables §1) | hand-off | extends the recipe and serializers (`packages/packs/src/publishRecipes.ts:60`; `publish.ts:346`, `:454`, `:1371`); the Word file is export today (`packages/core/src/export.ts:819`) | all |
| Notes for the designer or developer per asset | URL, title tag, meta, markup guidance, "this is the hero" | the deck's notes column (deliverables §1) | hand-off | NEW per-section record that goes OUT, in the deliverables seam ADR 0025 built (`documentDeliverables.ts:141` is the shape) | pages, ads |
| Strings for engineering | key, text, limit, state, as CSV or JSON | Ditto's Dev IDs and export (deliverables §2.3) | hand-off | extends the CSV serializers (on-screen text's shape) | UX copy |
| Review states, plainly named | approved, approved with changes, changes required | Ziflow's decision set (deliverables §2.5) | hand-off | NEW, later; the studio is single-writer today | all, later |
| The spot's sign-off line | copyright, approval, date at the foot of a VO script | the VO script (deliverables §2.8) | hand-off | data in that recipe | spots |

## 3. What stays out, said once

Scores and grades of any kind (readability, headline, spam, SEO, tone, predictive).
Text generation. Live search-engine research and competitor scraping. Rendering a sent
email across real clients. The live swap of dynamic text at page-load. Sending,
scheduling, bidding, A/B measurement. One edge case is the owner's call: pre-launch panel
feedback (Wynter, PickFu) is human judgement on a draft before it ships, not analytics;
it needs a paid outside panel the studio cannot supply, so at most it is a hand-off
target, never a feature inside.

## 4. The types the features imply

The features sort by the destination the copy is checked and previewed against, and by
the hand-off it ends in. That is the type axis, as pack data (ADR 0002, ADR 0023).

| Type | Destination the copy lives in | Its instruments (from §2) | New seams it needs | Hand-off |
|---|---|---|---|---|
| **Ad campaign** | search and social ad cards with published caps | slot matrices; per-slot counts and postures; the ad-card frames; options per slot; keyed candidates; localization headroom; bilingual pair | profile-declared fields and slots; `'chars'` unit and per-slot caps; per-format checks | the deck with per-ad notes; the platform's own sheet as CSV |
| **Web page** | a search result row and a share card | title, slug, meta, headings; the result-row and share-card frames; plain-language checklist; heading outline; reading time; options for the hero | the two profiles and frames; heading level on a section; designer notes | the deck with URL, title, meta, markup notes per page |
| **Email** (single and sequence) | an inbox row; the sequence in time | subject, preheader, from; the inbox frame; live counts; a plain-text part; links list; disclosure and opt-out facts; the sequence as ordered documents | the inbox profile and frame; order and spacing across a job's documents | the deck plus email HTML and plain text per message |
| **Product and UX copy** | a control of a fixed width; a key in code | keyed strings with limits and states; the control frame; localization headroom; the component's guideline beside the string | the `grid` surface | strings as CSV and JSON |
| **Brand voice and naming** | the client's own words, reused by every job | the term list with do and don't pairs; the naming and tagline surface with sound devices and a shortlist; tone words | the `oneliners` surface; cross-project reuse (a decision of its own) | the voice guide; the shortlist with clearance notes |
| **Spot** (radio, VO, VSL) | a timed read | the speaking clock and word budget; the two-column script; diacritics on Arabic lines | little: the spoken instruments exist | the script with the sign-off line |
| **Press release** | the wire's fixed anatomy | dateline, inverted pyramid, boilerplate under 100 words, end mark; share card | data only | the release |

The Newsletter row already on the road (row 1) is the Email type's first member; the
two should be one decision, not two.

## 5. What is genuinely new in the studio

Seven seams, each a mechanism the video never needed. Each is data-declared so a second
type carries only what it declares (the feature-availability rule).

1. A destination profile declares its own **fields, caps, postures and preview slots**;
   the record stores values by field id; the frame draws slots from the data. Today the
   record is the fixed YouTube six (`packaging.ts:52`).
2. **Checks declared per format**, with copy's own finders (vague superlatives, forbidden
   and required terms, number consistency across a pair, passive spans). Today
   `runChecks` runs one list for every document (`checks.ts:641`).
3. **Craft catalogue declared per project type**: copy scaffolds and checklists beside
   the story ones. Today the catalogue is one list in core (`craft.ts:58`).
4. **A per-section note that goes out** with the work (designer, developer), in the
   deliverables seam.
5. **A closed-choice brief field** (awareness, sophistication) that the craft drawer reads.
6. **Character-unit slots**: `'chars'`, `hardCap` per slot, grapheme counts, a labelled
   expansion estimate.
7. **The two-language pair as two writes**, both out, both in the packet, with the
   mechanical pair checks.

Two more sit past today's model and need their own decision before any type relies on
them: cross-project reuse (brand terms, boilerplate, swipe file) and review states.

## 6. Recommendation and the owner's calls

**Ad campaign first.** It is the copy with the most published rules, the clearest real
structure (slot matrices), the truest previews (the card the platform itself draws), the
sharpest bilingual question (caps and expansion), and it exercises six of the seven new
seams. It is the one type where "the studio derives, shows, checks and hands off" is
visible in the first minute, and every number in it is first-party. Then Web page (two
frames, the outline, the notes), then Email folded with the Newsletter row, then UX copy
(the grid), then Brand voice and naming (the one-liners surface and the reuse decision).
Spot and Press release are small and can land between.

The owner decides:

1. Which features in §2 are in, which are out, and which are "later". A struck row is
   struck; an added row needs its precedent.
2. The type order, or a different first type.
3. Whether the Email type absorbs the Newsletter row.
4. Cross-project reuse and review states: decide now, or leave them named and out.

Nothing is built until this page carries the owner's answers as its next dated section;
the type spec is then written from the rows kept.

## 7. The answers, 2026-09-05 (ADR 0202) — decided, each overturnable in one line

Call 2 was answered by the owner on 2026-09-03 (the Campaign, INDEX.md's rulings). The other
three were decided under the same standing instruction, "you recommend and continue", rather
than left queued. They sit in the owner queue as
[`open-questions/A-waiting-on-the-owner.md`](../../open-questions/A-waiting-on-the-owner.md)
§A23; the evidence is [ADR 0202](../../decisions/0202-the-copywriting-surfaces-road.md) §3.

**Call 1 — which features are in, out or later.** All fourteen of part 1's mechanisms are IN,
and none of them is a road row. The archived 2026-08-11 pass splits exactly this way
(`docs/_archive/2026-08-12/studio-vision/market-research/RESEARCH-copywriting-deliverables.md`
§2B): a shared core built once, and five things a pack DECLARES — length unit, structure
schema, applicable craft lenses, preview, export. Nine of the fourteen are core (M1, M2, M3,
M4, M6, M7, M10, M11, M12), five belong to one surface each (M5 to the ad set, M8 to the long
sales page, M9 to the web page, M13 to the email sequence, M14 to naming). M15 stays out where
part 1 §15 put it. Nothing in §2 of this page is struck.

**Call 3 — does the Email type absorb the Newsletter row.** YES. §4 of this page already said
so in its own words: "The Newsletter row already on the road (row 1) is the Email type's first
member; the two should be one decision, not two." The instruments §4 lists for Email (subject,
preheader, from, the inbox frame, live counts, a plain-text part, a links list) are the same
ones roadmap row 1 listed for Newsletter. What folds is the ROW. `format.newsletter` does not
move, and a writer still starts a newsletter, so the Charter's five formats are untouched.

**Call 4 — cross-project reuse, now or later.** LATER, and its place is named rather than left
floating: it is C5's own first question. §4 makes it a seam of the brand-voice row alone, and §5
says it and review states "need their own decision before any type relies on it". No surface
today reads it, so deciding it now would decide a persistence question against nothing running
(ADR 0006). The candidate shape is the archive's Client/Brand object (§3 of the same file).
Review states and the paid pre-launch panel stay out, unscheduled.

The road that follows from these answers is `roadmap.md`, "The copywriting family — the eight
surfaces, and the mechanisms under them".

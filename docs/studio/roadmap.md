# Roadmap

_This file owns SEQUENCE: what is adopted to build, in what order, and what is named so it
cannot be lost. It is a WINDOW like `NOW.md` (ADR 0109 + addendum): shipped sequence moves
verbatim to [`reference/roadmap-archive-2026-08.md`](reference/roadmap-archive-2026-08.md)
and [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md)
— each unit's authoritative record is its ADR — and this file holds only what is LIVE.
The founding rule stands unchanged (2026-08-12): a capability ships with its complement,
or gets cut on purpose in an ADR (ADR 0008) — never by leaving it off a list._

## Where the studio stands

**Everything sequenced to date has shipped.** Phases 0–5 of the build-plan ledger, the
N1–N8 sequence, N9–N10, the F1–F11 production-run fixes, the de-personalization pass, the
Arabic & translation wave, P4–P11, the Idea-Atlas adopted set, and the end-to-end batch
sequence A–E are all shipped history — the full sequenced text is in the archive, the
records are the ADRs (through 0108 at the time of this rewrite), and **the end-to-end goal
is MET**: one real YouTube project, idea → Hand off, English and Arabic, fresh-browser
verified (P13, `reference/p13-end-to-end-acceptance-2026-08-23.md`; Batch D's precedents
exceptions table emptied by ADR 0100; Batch E is that P13 run). Two statuses corrected
from the archived text, which had gone stale: the teleprompter options row SHIPPED (ADRs
0083/0084, follow-ups in OPEN-QUESTIONS §A8), and `FR-U059`'s preflight report SHIPPED in
N7 (ADR 0036).

**The data-safety readiness phase SHIPPED complete 2026-08-26** (ADRs 0111–0115: persistent storage, PWA installability, the honest storage surface, the automatic `.ktb` safety copy — live-verified; its sequenced section is in the archive verbatim; the one residual is owner-only, OPEN-QUESTIONS §A14). **The launch-hygiene &
deployability phase SHIPPED complete 2026-08-26** (ADRs 0116–0121: LICENSE + font-license
compliance, the Playwright junk untracked, the root README, the `_headers`/`_redirects`
deploy config live-verified from the built bundle, Dependabot recorded as dormant-but-ready and in fact never delivered — the mirror filtered `.github` out, closed by ADR 0160; its
sequenced section is in the archive verbatim; residuals are owner-only — the license
override §A15 and the NAME question, assessment §11 item 3; the repo split is DONE — ADR 0160
made GitHub the working repository and moved the gate into CI, superseding ADR 0116's
"out of scope" line). **The accessibility & real-browser hardening phase SHIPPED complete 2026-08-26**
(ADRs 0122–0126: runtime axe in the per-commit gate with every verified violation fixed,
the shared focus trap + the `inert` shell, the logical-CSS stylelint law, and the
three-engine Playwright acceptance — 60 passing, OPEN-QUESTIONS §B6 and B3 closed, one
honest new row B12 opened for Firefox's Arabic-typing scatter; its sequenced section is
in the archive verbatim). **The performance & resilience phase SHIPPED complete
2026-08-26** (ADRs 0127–0131: the top-level error boundary + loud export/save
failures, the size-limit budget in the per-commit gate, code-splitting at the one
real seam — entry JS −50% gzip, throttled first-load −40% — and the measured
large-project pass: typing 88 → 16 ms/key, zero long tasks; its sequenced section is
in the archive verbatim; the assessment's §8.13 row is closed in place; the one
owner residual is §A16, the deliberately-not-built "clear local data" hatch).
**The memory phase SHIPPED complete 2026-08-31** (ADR 0153: the ~1.3 GB
Safari-tab report root-caused by measurement and closed in three gated units — byte-bounded
`Uint32Array` derivation caches, the per-keystroke closure-retention chain cut, one document
walk per keystroke; measured on the final build: typing retention 80.1 MB climbing → 3.9 MB
plateau, WebKit typing footprint 450–650 → 249–322 MB, idle Δ+113 → Δ+5 MB; its sequenced
section is in the archive verbatim; two named leftovers are OPEN-QUESTIONS B19).
**A section divides at the caret and joins back, shipped 2026-09-03** (ADR 0166) — an
owner-reported gap outside the road, not a row of it: the studio could add an empty
section and remove a whole one, and nothing in between, so dividing a long section meant
cutting and pasting the words, which detached every comment, source link, shot row,
screen note, do-not-translate mark, pronunciation anchor and breath mark riding on them.
Two pure inverse operations carry every one of those across the cut by the text it holds,
with three rows in Insert (`Split "…" here` ⌥⌘K, `Insert a section here`, `Join with "…"`
⌥⇧⌘K — Shift inverts, as ⌘Z and ⇧⌘Z already do here)
and a new corpus entry grounding the form (`research/splitting-and-joining-text-units.md`).
**And the destination is not reached** (NOW.md §1–§2, ADR 0154): the Charter names five
formats and the studio has one project type. **The road is the type sequence, directly
below.** The native mobile shell stays adopted and in build (ADR 0110). Everything ELSE
still needs the owner to adopt it (ADR 0006), checked against working software.

## The road — one project type per Charter format (ADR 0154)

Set 2026-09-02 on the owner's direction to stop polishing the one type. Each row is a
project type a writer can START, with its own tree, packaging, deliverable set and hand
off, in English and Arabic; each is grounded by ONE spec page the owner approves before
any code (the website's lesson, ADR 0151 addendum 2) and lands as gated units. Building
each one is also how the video assumptions surface: the Newsletter, Thread and Article
Formats named only `publish.long-video` in `deliverableSetIds` until the Campaign gave them
a second set (`packages/packs/src/formats.ts`, ADR 0158).

- [x] **The seam under every row — capability follows the document (ADR 0169, 2026-09-04).**
  The owner's report: "in the YouTube video project, the newsletter and thread are treated
  like the script as they have the full feature scope." They did. A Newsletter document
  showed YouTube packaging, the shot list, on-screen text, quote cards, captions, the
  pronunciation guide, the teaser, a speaking figure and a runtime target, because those
  hung off the PROJECT type rather than the document's Format. Two declarations were added
  as pack data — `Format.packagingProfileIds` and `DeliverableNodeSpec.requires` — and the
  spoken figures, the three format-bound lenses and the two Marks rows now read the Format.
  Audited first (`reference/format-scope-audit-2026-09-04.md`); the audit also reports what
  is NOT a leak, and that neither the checks list nor the craft catalogue holds a video-only
  item, so neither got a seam it does not need. `deliverableSetIds` is untouched here — that
  is row 5's and the type rows' line to move.

- [x] **0 · The first copywriting project type — the CAMPAIGN, unit 1 shipped 2026-09-03**
  ([ADR 0158](decisions/0158-the-campaign.md), spec
  `reference/copywriting-studio/04-the-campaign.md`). Set 2026-09-03 by the owner
  (OPEN-QUESTIONS §A20): the Copywriting family leads the road. Method as written —
  discovery research (`research/copywriting-deliverables-and-tools.md`,
  `research/copywriting-studio-features.md`), then the one solution in parts
  (`reference/copywriting-studio/INDEX.md`), then the type's own spec as part 4. The first
  spec copied the video type's skeleton and was rejected (archived); the Campaign is the
  answer to it — one Message and every asset cut from it, handed over as one copy deck.
  Unit 1 is pack data alone: the type, the Message Format, the campaign brief, the
  derivation seam (ADR 0038), the copy-deck recipe and its Arabic overlay. It made the
  three written formats the first to declare TWO deliverable sets, and it exposed the two
  places that assumed a video — Hand off requiring a deliverables profile it never used,
  and `exportLabelsFor` unable to be handed "no deliverables" — both fixed at the seam.
  **The family is not finished:** part 4 §7 names the units after this one (destination
  profiles for copy, the designer's per-page notes, the version panel, cross-project
  reuse), and three of the owner's four calls in part 1 are still open (part 4 §8).
  Two defects found by building it are now closed, each as its own unit: the caption
  leak in `editorHandoffHtml`, which hit every non-spoken document in a VIDEO job too
  (ADR 0156), and the "from Script" menu literal a campaign's writer reads (ADR 0167).
- [ ] **0b · Hand off by link — the second destination beside the packet.** Recommended
  2026-09-03 to sit HERE, between the first copywriting type and Newsletter, because by then two
  project types exist and that is what proves the link is per-type pack data rather than
  video-shaped. The writer picks a recipient pack that already exists (`turnoverPresets`,
  ADR 0103) and gets a link instead of a zip; the recipient reads without an account and without
  JavaScript, comments, and the notes come home through `restoreRangeComments` and `matcher.ts`,
  with everything the matcher cannot re-anchor shown as a loud orphan. What leaves the machine is
  the rendering the studio already builds — never the `.ktb` — so no ADR supersedes anything:
  the Charter has no local-first line, and `NOW.md` §1's is not engaged by a rendered copy the
  writer pushes. Grounded by three research entries landed 2026-09-03; the recommendation, the
  architecture, the units and the cost are
  [`reference/cloud-handoff-recommendation-2026-09-03.md`](reference/cloud-handoff-recommendation-2026-09-03.md).
  Its ADR lands with unit 1, after the owner rules (OPEN-QUESTIONS §A21). **Explicitly not sync,
  not backup and not co-editing** — off-device backup is the separate decision that does need a
  ruling on `NOW.md` §1, and the persistence-store unification is ITS first unit, not this one's.
- [ ] **1 · Newsletter** — format, email export and repurposing target exist (the paginated
  preview is declared, not built; verified 2026-09-03); the bridge
  is small and standards-backed (subject/preheader lengths, plain-text part, links list,
  image slots, send-ready export). Spec page first.
- [ ] **2 · Article** — headline, dek, sections, closing ask exist; bridge: description/SEO
  fields, pull quotes, image slots, CMS-ready export. Spec page first.
- [ ] **3 · Social thread** — hook, points, closing post exist; bridge: per-post length
  against the platform's published limit, media slots, the thread as a numbered export.
- [ ] **4 · Short as its own project type** — today a document inside a video project
  (ADR 0135); its own start and its own set.
- [x] **5 · A guard that makes the gap impossible to hide** (SHIPPED, ADR 0157) — a format
  may declare only a deliverable set whose deliverables it can produce; a Newsletter
  pointed at a shot list fails the suite. Built ahead of rows 0–4 because it touches none
  of their seams: `pages/editor/publish/formatDeliverableSets.test.ts` reads one maximal
  document under each Format and under a teleprompter-surfaced twin of it, so what the
  FORMAT withholds separates from what the writer simply did not write. Today's five all
  pass — each writes real files of `publish.long-video`, so ADR 0037 §3's declaration is
  honest — and the four files the three text Formats withhold (ADR 0081) are a table a
  change has to come through. The rows above still have to give the written Formats their
  own sets; this is what holds the line when they do.

## Row 0's mechanisms, scoped (from [`reference/copywriting-studio/`](reference/copywriting-studio/INDEX.md))

_Added 2026-09-04. The one solution in parts names fourteen pains and answers each with a
mechanism ([`01-pains-and-answers.md`](reference/copywriting-studio/01-pains-and-answers.md)),
and inventories the features and the new seams behind them
([`02-feature-map.md`](reference/copywriting-studio/02-feature-map.md)). Neither page carried a
line here, so the road's row 0 pointed at the pages without saying what building them costs.
Each row below is one mechanism AS THE PAGES WRITE IT — nothing is added, renamed or merged —
with the shipped code it stands on and what is missing, every citation checked at `16300bd`._

**This section SCHEDULES NOTHING** (ADR 0006). Part 1's four calls are unanswered: which
pains and answers are in, out or later; the first type; whether Email absorbs the Newsletter
row; whether cross-project reuse and review states are decided now. A row here is a scope
estimate for the owner to rule on, not an adopted unit. Row 0 stays the live sequence, and
the Campaign's spec is written from the rows the owner keeps.

- [ ] **M1 · The campaign that knows itself** (pain 1: one idea, thirty assets, they drift).
  Every asset is cut from one **Message** document — the idea, the proposition, the pillars,
  the proof, the mandatories, the boilerplate — and keeps its birth record; the pillars are
  the studio's threads, and the coverage bar reads which pillar each asset carries.
  **Builds on:** `deriveDocumentFromSource` (`packages/core/src/derivedDocument.ts:138`, ADR
  0038) and the birth record with its three states (ADR 0149 phases 1–2b, shipped);
  `Section.threads` (`packages/core/src/document.ts:132`); the masthead's keyword filter
  (`apps/studio/src/pages/editor/ManuscriptMasthead.tsx`); the exposure lane
  (`apps/studio/src/pages/editor/TimelineLanes.tsx:169`, ADR 0095).
  **To build:** the Message as a Format whose roles are the message hierarchy's parts;
  derivation into several documents of several formats (one target per call today); ADR 0149
  **phases 3 and 4** — the marker at the changed sentence, and "used in 14 assets" — designed
  and not built; the coverage bar reading across a job's documents instead of one.
- [ ] **M2 · Promise pairs across documents** (pain 2: the ad's promise the page does not keep).
  The ad's promise is a setup, the page's opening its payoff; the promises lane lists every
  open pair in the campaign.
  **Builds on:** the promise marks, `StoryPromise` (`packages/core/src/document.ts:238`, ADR
  0133); the cross-document passage links ADR 0149 phase 5 names.
  **To build:** a promise pair whose setup and payoff sit in two documents. Today both ends
  are section ids inside one document, and phase 5's links are named, not built.
- [ ] **M3 · Claims carried by their proof** (pain 3). Proof is material, a claim links to the
  exact passage it rests on, and the deck prints each claim with its source line. The studio
  never says a claim is true (ADR 0004; the sourcing posture is ADR 0080).
  **Builds on:** Materials and exact passage links (`packages/core/src/document.ts:388`, ADR
  0020), the Coverage view (`apps/studio/src/pages/editor/CoverageView.tsx`), and the
  script-with-sources serializer (`publish.script.sources`).
  **To build:** the deck's own claim-with-source layout. The link model and the unused-material
  read are shipped as they stand.
- [ ] **M4 · The reader's own words** (pain 4). Reviews and interview notes are materials; a
  swiped line is linked; Skim shows the grounded lines, Coverage the voice-of-customer material
  never used.
  **Builds on:** the same seam as M3, plus Skim (`apps/studio/src/pages/editor/SkimView.tsx`).
  **To build:** nothing new in the mechanism — the pages call this the same mechanism doing a
  third job. What it needs is the material tags §2b names, and a Format that declares it.
- [x] **M5 · The slot and its published cap** (pain 5: the cap met at the platform, too late).
  **The MECHANISM landed 2026-09-04 (ADR 0208); the ad set’s slot Format did not, and is the
  Campaign spec’s.** One cited `LengthCap` and one counter replace the three spellings the studio
  had; `SectionSlot.cap` and `LengthUnit 'chars'` are wired; a field carries every cap its
  destination publishes and binds on the tightest, which is what makes an Arabic description
  honest against YouTube’s byte limit; YouTube’s three fields, X’s per-post 280 and the packet
  index all read from it. What is NOT built is this row’s own first sentence — a Format whose
  sections ARE the platform’s slots — because that is a project type and the owner’s type rulings
  are open. The original scope, for the record:
  A format whose sections are the platform's own slots as data, with the runtime readout saying
  "six characters left of thirty" and the platform's posture in its own words (Google refuses
  the thirty-first; Meta folds past 125).
  **Builds on:** `LengthUnit 'chars'` and `Format.hardCap`, both reserved
  (`packages/core/src/types.ts:20`, `:96`); the grapheme counter `packagingCount`
  (`packages/core/src/packaging.ts:521`, ADR 0024 §3); the counter's shipped surface
  (`apps/studio/src/pages/editor/packaging/CharacterCount.tsx`); `PackagingFieldRule` with its
  `limitSource` (`packages/packs/src/packagingProfiles.ts:39`, `:48`); the preview's four rules
  (`apps/studio/src/pages/editor/packaging/PackagingPreview.tsx`); opening likeness for
  headlines that repeat each other (`packages/core/src/tension.ts:91`); the labelled estimate
  shape `visibleEstimate` (`packagingProfiles.ts:46`).
  **To build:** seam 1 below — a destination profile that declares its own fields, caps,
  postures and slots. Today the packaging record is the fixed YouTube six
  (`packages/core/src/packaging.ts:52`).
- [x] **M6 · Options with their reasons, and the lines you kept** (pain 6) — **shipped
  2026-09-04, ADR 0194.** A version carries the writer's own NAME for it and a NOTE saying
  why, both free text, a removed one included; the Memory panel draws from the slot in hand
  (lines kept from a slot of that name in any piece, plus this slot's own set-aside and
  killed versions); the Campaign's deck prints "Options considered", and only the versions
  the writer named or explained. The row said the label was "the headline's kind, after
  Caples": it is not, and the picker was refused — four tool families ship a NAME and none
  ships a closed kind list, and the eight-item list traces to no source (ADR 0194, and
  `research/copywriting-studio-features.md`'s 2026-09-04 addendum). Across jobs is M15, out.
- [x] **M7 · The version panel and the change note** (pain 7: what changed, without a red page).
  The deck's title page prints "V2 of 3, 4 September"; "Since V1" is derived from the compare
  as plain facts, and the red page stays in the compare lens.
  **Builds on:** named versions (`packages/core/src/version.ts:11`) and
  `packages/core/src/compareVersions.ts`; the hand-off index already states a version.
  **Landed (ADR 0198, 2026-09-04 and 2026-09-05):** round one gave the note on a version, the
  counts derived from the compare, the chrome in both languages, the store write, and the
  panel the start-here page renders when a recipe declares one. Round two closed the rest —
  the field in History where the writer writes the note (`VersionsTab.tsx`, the Inspector's
  comment-composer form) and the handed-off version travelling from `PublishView` through
  `publishArchive` to the page, so a Campaign's folder now actually prints it. The Campaign
  declares the panel; the video packet does not and its page is unchanged to the byte.
- [ ] **M8 · Awareness and sophistication, and the craft drawer that reads them** (pain 8:
  writing at the wrong altitude). Two closed choices on the brief reorder the craft sheets;
  nothing detects a beat and nothing scores.
  **Builds on:** the brief profile as data (`packages/packs/src/briefProfiles.ts:73`); the
  checklist shape the beat sheet already has (`packages/core/src/craft.ts:189`,
  `CRAFT_TEMPLATES` at `:58`).
  **To build:** seams 3 and 5 below — a closed-choice brief field (`BriefFieldShape` is `line`
  or `block` today, `briefProfiles.ts:27`) and a craft catalogue declared per project type,
  with the reorder rule as data.
- [ ] **M9 · The skim and the first five seconds** (pain 9). Skim is the skimmer's read as it
  stands; the preview clock draws, at the reading pace, where a reader is at five seconds and
  where the phone's first screen ends, as an estimate with its source stated.
  **Builds on:** Skim (`SkimView.tsx`); the reading pace and its citation
  (`packages/core/src/pace.ts:101`, `READING_PACE_SOURCE`) — note the feature map cites this as
  `runtime.ts:255`, and it is `pace.ts`; the fold estimate's shape (`visibleEstimate`).
  **To build:** the reading-pace clock over a page, and the five-second line. The
  five-second-test practice is not in the corpus yet and part 1 says to check it before drawing.
- [x] **M10 · Mandatories as a plain check — PER ASSET, shipped 2026-09-04 (ADR 0191)**
  (pain 10). Seam 2 landed with it: a Format declares which checks run over a document
  written in it (`Format.checkIds`), and the two Arabic checks stay universal because their
  condition is the text and not the kind of writing. The brief's Must say and Must not say
  are two fields now (one box could not be checked without a syntax somebody invented), the
  brief profile declares which field is which, and both checks read Arabic and English
  through ADR 0171's matcher. Superlatives ships as the five terms the UK ASA publishes
  guidance pages for — no authority anywhere enumerates, which the research says out loud —
  and is honestly silent in Arabic. The seam's first act was to stop Coverage calling a
  Message's one-sentence Proposition a stub.
  **Left of the row, and why:** the **column on the campaign's coverage bar**, which reads a
  whole JOB. No check in this studio has ever seen more than one document; that is M1's
  cross-document seam (`02-feature-map.md` §5), and half of it built here would be built
  wrong. Number consistency between the Message and its assets is cross-document too, and
  its bilingual half is M11's. **Composing** a disclosure line from sponsor fields (ADR
  0080) needs the destination profile of seam 1; a required disclosure is already servable
  today as a must-say line, which is what the field's own placeholder asks for.
- [ ] **M11 · The Arabic as its own write, both out** (pain 11). The Arabic sits beside the
  English section by section, both go out and both are in the deck, each counted against the
  same cap in its own script; the translator's note carries the transcreation decision; a
  mechanical pair check joins the engine (numbers, mandatories, links present in both).
  **Builds on:** the Translations node with language, Arabic register and numerals
  (`packages/core/src/translations.ts:44`–`:61`, ADRs 0064–0070); the translator's note
  (`packages/core/src/translatorNotes.ts`, ADR 0071); the grapheme counting above.
  **To build:** seam 7 below — the "both out" posture through the packet, the three pair
  checks, and the bilingual deck page, whose Arabic-right convention part 1 holds back until it
  is confirmed first-party.
- [x] **M12 · The deck, its missing-list and its packs** (pain 12) — **ADR 0195**, 2026-09-04.
  Three things landed. A per-section **note that goes out** (`Section.handoffNote`, declared by
  `PublishRecipe.sectionNote`), authored in the Inspector and printed inside the deck under its
  own section and on the hand-off page — inside the deck rather than beside it, because all
  three sources say the same deck serves the client and the builder. The **missing-list**:
  four checks declared on the recipe (`PublishRecipe.handoffChecks`) that the ADR 0088 report
  runs and that refuse nothing — an empty section, a Format part the deck has no section for,
  a named brief line left empty, a promise set up and not paid off. And **three packs** —
  client, designer, developer — real because the developer's carries the copy as **keyed
  strings** (CSV and JSON, keys derived from the document and section titles, transcribed from
  Ditto's Dev IDs, research §2.3).
  **Left out on purpose, with reasons in the ADR:** which assets a campaign INTENDED and has
  not written (nothing on `main` records an asset plan; `repurposeTargets` is a different
  claim), a per-claim proof record, a finding for a section with no note, and the notes in
  File ▸ Export ▸ Word/PDF — that last one is a real gap with its seam named
  (`export.ts`'s shared block model) and is its own unit.
- [x] **M13 · The sequence** (pain 13; SHIPPED, ADR 0205). A job already holds several
  documents; the order they are read in is the project's own document order, each step
  declares how many days it comes after the one before it and why it is there, and the day
  ("Day 0, Day 3, Day 7") is derived and never stored. Pre-production, never a send: no
  date, no time, no recipient, nothing that sends.
  **Built on:** several documents per project (ADRs 0029, 0037); `Project.documentIds` as
  the one ordering (`packages/core/src/project.ts:25`); the Campaign type (ADR 0158).
  **Not the row's original word:** it read "send calendar", and what shipped is deliberately
  not called one — `vocabulary.test.ts`'s `campaign` row had already refused the studio
  meaning a calendar, and `sequence` is now the reserved word with its own single meaning.
  **Not a lane:** the timeline lane this row named derives chapters WITHIN one document,
  and a sequence spans several, so it is a project node of its own (ADR 0013).
  **Answers OPEN-QUESTIONS §A / part 1's third call with evidence:** the Email type does NOT
  absorb the Newsletter row — `NEWSLETTER_FORMAT` already is the email surface and already
  declares both job kinds' deliverable sets, so a sequence is several of them in an order
  (ADR 0205).
  **Left for its own row:** the sequence does not reach the copy deck yet; that page is
  M12's (ADR 0195, shipped on `main` while this branch was open), which owns the deck's
  serializer. Subject and preheader caps are ADR 0208's one
  cited `LengthCap`, not a second mechanism (ADR 0201's lesson); giving the Newsletter's
  two slots their published figures on it is a small unit of its own.
- [ ] **M14 · The naming and tagline surface** (pain 14). Many one-liners side by side, length
  beside each, sound devices marked BY HAND with the shipped highlight marks, a shortlist, and
  clearance notes as linked materials. Never a scorer.
  **Builds on:** the `oneliners` surface core reserves (`packages/core/src/types.ts:29`); Takes;
  the packaging shortlist with one primary; the highlight marks (ADR 0035).
  **To build:** the surface itself. The data seams are reserved and empty.
- [ ] **M15 · Past the edge, named so they are not lost** (part 1 §15, and part 2 §5's two).
  Cross-project reuse — the client's terms, boilerplate and swipe file following the writer into
  the next job — sits outside the one-project model. Review states need a second person in the
  studio. Pre-launch panel feedback needs a paid outside panel and is at most a hand-off target.
  **Builds on / to build:** each needs its own decision before any type relies on it. Named
  here, out of scope, scheduled nowhere.

**The seven seams the rows share** (part 2 §5), each data-declared so a type carries only what
it declares (the feature-availability rule): **1.** a destination profile declaring its own
fields, caps, postures and preview slots (today the fixed YouTube six, `packaging.ts:52`);
**2.** checks declared per format with copy's own finders (SHIPPED 2026-09-04, ADR 0191:
`Format.checkIds`, with Bidi and Arabic held out as universal); **3.** a craft catalogue declared per project type (today one list in core,
`craft.ts:58`); **4.** a per-section note that goes out, in the deliverables seam ADR 0025
built; **5.** a closed-choice brief field (`briefProfiles.ts:27`); **6.** character-unit slots —
`'chars'`, `hardCap` per slot, grapheme counts, a labelled expansion estimate (all reserved,
none wired); **7.** the two-language pair as two writes, both out, with the mechanical pair
checks. Three of these cross documents for the first time: derivation into many assets (M1),
promise pairs (M2), and the coverage bar over a job (M1, M10).

**Out, and said once** (part 2 §3): scores and grades of any kind, text generation, live search
research and competitor scraping, rendering a sent email across real clients, the publish-time
swap of dynamic text, sending, scheduling, bidding and A/B measurement.

## Adopted and in build — the native mobile shell (ADR 0110)

The shipped rows (1, 2, 3, 5 and 7) are in [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).

**Goal:** make the phone experience feel NATIVE and touch-first while staying recognizably
the same studio, WITHOUT changing or breaking the desktop version. Grounded first in three
research passes (SHELL · TOUCH · EDITING, `research/` INDEX) and a written acceptance-criteria
spec, [`reference/mobile-ux-acceptance-criteria-2026-08-25.md`](reference/mobile-ux-acceptance-criteria-2026-08-25.md),
which is the binding acceptance bar. Every phase is one or more committed, gated, desktop-safe
units, each citing its precedent; broad features decompose (the infra-stall rule). The desktop
version is untouched as a property of the branching mechanism (touch behind `pointer: coarse`,
layout behind a width breakpoint — neither can match a full-width mouse desktop).

- [ ] **8 · Tablet follow-on** — phone-first grounding does not cover the medium/tablet tier;
  the same breakpoint machinery answers it as a later, separately-grounded pass (not designed now).

### Apple Pencil + hardware gestures — owner-adopted 2026-08-30, needs its own research + ADR

The app will support **Apple Pencil (English AND Arabic)** and **hardware gestures**, in the
browser — the owner believes this a strong selling point. It is research-heavy and partly
unsolved (Arabic-side pencil input; browser hardware-gesture support), so it must be grounded
thoroughly, with creative/proactive solutions for the parts that may not have been solved
before, and adopted as its own unit with its own ADR (relates to the tablet follow-on above).
Not built — captured here so it is not lost (also in Claude's memory). Owner directive; do not
narrow the scope to any single example when it is grounded.

## Adopted and in build — the public website (ADR 0151)

The shipped rows (0, 1, 2, 3 and 5) are in [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).

**Goal:** a bilingual public marketing site at `katibstudio.com`, a NEW surface separate from
the app, under the language-equality standard (English content first; the structure
equality-ready so Arabic later slots in with zero URL/redirect/layout change).

**The method, set by the owner 2026-08-30 and binding on every row below:** provenance is the
acceptance test, not appearance — every value, layout, section and string traces to a cited
real source (a measured real site, an official doc, the product's own tokens/records) or it
does not ship. Transcribe first, then build; never build and cite afterwards. The committed
plan is [`website-build-plan-2026-08-30.md`](reference/website-build-plan-2026-08-30.md)
(owner-approved 2026-08-30), standing on four committed grounding files
(`website-spec-system-*`, `website-spec-pages-*`, `website-completeness-gaps-*`,
`website-implementation-grounding-*`) and the corpus entry
[`website-marketing-site.md`](research/website-marketing-site.md). Build FROM the plan; do not
re-research it, and do not improvise past it — a value the plan does not carry is a stop, not
a judgement call. Every string additionally passes the plan's Part 1 claim ledger and the
60-sign catalog [`ai-writing-signs.md`](reference/ai-writing-signs.md).

- [ ] **4 · Assets** — the Playwright screenshot pipeline (a seeded neutral non-identifying
  project, English and Arabic states, a dated re-capture policy) and Satori OG generation with
  a bilingual RTL template.
- [ ] **6 · The owner's copy pass + the real sample** — the owner rewrites every page; D14's
  neutral non-identifying sample lands and the Handoff page's labelled-list placeholder is
  replaced by the real browsable instance.
- [ ] **7 · The Arabic release** — the `/ar/` tree authored by the owner, `ARABIC_LIVE`
  flipped, the parity gate moved to parity mode (D3/D11; a native read + an RTL visual pass +
  Arabic screen-reader smoke are its own gate).

## Waiting on an owner decision (raise early; details in [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md) §A and `NOW.md`)

- **The P7 rundown view** (the one unshipped piece of P7 and of the adopted Atlas set) —
  its convention is a TABLE (`reference/p7-grounding-2026-08-23.md`); its PLACEMENT (a
  read lens vs the Shelf) wants the owner's call.
- **The P9 seed shape** — a new script's sections: blank/opt-in (the cross-tool standard
  the research found) vs the current guided Hook/Context/Payoff/CTA skeleton. The role
  MECHANISM and the neutral "Section" role are shipped (ADRs 0026/0097); this is only the
  seeding decision. (This is the surviving half of the archived "item 7"; its sibling
  "item 8", the familiar highlight/text palette, shipped as ADR 0087.)
- **The Shelf → Panel rename** — blocked on a real collision, §A11.
- **P5 element 2 (claim + disclosure, PUB-008)** and the **command effect-labels** idea —
  both deliberately unbuilt pending the owner (§A10).
- **A1 (Properties-dock material pass)** and **A2 (one columned overview instead of Skim +
  Coverage as two lenses — Scrivener's Outliner is the precedent; scope strictly those
  two)** — both open in §A.
- **Verify the first-pass Arabic strings** (§A12) — one native-speaker pass over the three
  vocabulary catalogs.

## Named debt, grounded and buildable when adopted

- **RhythmTab placement follow-up** — ProWritingAid is the cited precedent; grounded, no
  decision needed, not yet adopted as a unit.
- **The two floating-menu positioners** (§B5), the **two where-am-I disagreements**
  (§B7h), and the **accessibility-guarding gaps** (§B6) — the surviving chrome/guard debt;
  everything else Batch C named has since closed (B7d → ADR 0096, B7i resolved, A2d → ADR
  0061; the session-recovery banner's slot → the G20 build, ADR 0041 addendum; B7e's label
  pass → ADR 0108 and both its tails → ADR 0147 — all three archived out of the live file
  2026-09-04).
- **Human-only checks** — §B1 (open-document lag) needs a real clock. §B3, Enter on Lock
  draft, was pressed by the real-browser suite and closed (ADR 0126).

### Arabic writing tools — the rows the 2026-09-03 pass specified but did not build (ADR 0163)

_The evidence is four corpus entries; the seam map and the per-row blocker are in
[`reference/arabic-writing-tools-plan-2026-09-03.md`](reference/arabic-writing-tools-plan-2026-09-03.md)
§7. Order is by what an Arabic writer feels first. Each row names what has to be sourced
before it can be built, because ADR 0163's rule is that the studio does not guess at what a
word decides._

1. [ ] **Arabic caption norms as pack data** — `captions.ts:33-40` names the gap in the file.
   Needs a published Arabic timed-text specification for characters per line, characters per
   second and the breaking rule; lands as `deliverableSpecs.ts` `CaptionNorms` data plus the
   breaking logic. Depends on nothing else.
2. [x] **Arabic word lists for the five English-only checks** — three of the five, built
   2026-09-04 (ADR 0171). The blocker written here was the wrong one: the lists were the
   second half. `normalize()` mapped every Arabic character to a space, so `findEchoes`
   produced zero tokens and no phrase could ever match — perfect lists would have changed
   nothing. The matcher now reads Arabic (marks skipped inside a word, one proclitic on word
   one, Arabic-script lookarounds instead of `\b`), and **Filler**, **Weak opening** and
   **Echo** carry sourced Arabic lists: thirteen pleonasms from Baianat and Hijawi under the
   classical الحشو, three openers each carrying its own authority's reason, and Jacques
   Savoy's 119-form BSD stopword list (Zerrouki's far better 24,850-form list is GPL and
   would relicense a closed-source bundle). **Cliché and Filter word stay empty on purpose**
   and the panel now names those two: three Arabic authorities name the cliché category and
   none publishes an enumeration, and the filter-word list would be أفعال القلوب, a named
   grammatical class. Both reasons live in the code.
3. [ ] **The Arabic sentence abbreviation list** — `sentences.ts:26-32` names the gap. Same
   shape as row 2 and much smaller.
4. [ ] **ʿarūḍ as a craft method** — `craft.ts:54` already invites it by name, and the meters
   are a fixed published system, so no lexicon is needed. This is also the row that should
   add the missing per-project-type gate to craft: `craft.ts` imports no pack, and ʿarūḍ is
   the first craft method that plainly does not belong to every project (CLAUDE.md's
   data-per-project-type rule).
5. [ ] **A prompter reading face and size per language** — the lens tracks an accessibility
   reading face already (`TeleprompterLens.tsx:108`); the Arabic one is separate and tracked
   nowhere. The standards entry's optical-size finding makes it a need rather than a
   preference, and the named-step table shape is already there.
6. [x] **Lexical orthography help — final ى against ي and ة against ه** — built 2026-09-04
   (ADR 0173). The blocker written here was wrong twice over. A lexicon does exist and can be
   licensed: AyaSpell is GPL 2 / LGPL 2.1 / MPL 1.1 tri-licensed and the studio elects the MPL
   arm. And the class list was wrong: **hamza seats are refused**, not for want of data but
   because they were measured — a hamza check over the same lexicon flags one word in a
   hundred of ordinary prose and its commonest fires are wrong, because the seat is a mid-word,
   four-way, morphologically conditioned decision that a stem list cannot make. Word-final ة/ه
   and ى/ي are single-position and binary: the shipped check speaks about one word in three
   thousand with zero wrong answers across 954,264 gold pairs. It observes and never rewrites.
   **Still open: ض against ظ**, which Ghalatawi enumerates 490,897 times and which has no
   positional rule to hang a check on.
7. [ ] **Automatic diacritization** — a model, not a rule. Blocked on the local-first law
   until a bundled model is acceptable to the owner.
8. [x] **The Arabic tools a writer RUNS** — built 2026-09-04 (ADR 0174). The row the 2026-09-03
   pass never wrote, because the whole pass was framed as reading. Six operations at
   `Edit ▸ Arabic`, applied to a selection or to the whole script and taken back with one ⌘Z:
   remove diacritics, remove tatweel, restore ordinary letters, use Arabic punctuation, and the
   two digit families. Each names the product that already ships it; tafqit, diacritization and
   hamza seating are refused under the same rule, because their result is a judgement and not a
   fact about the characters. Building them found two defects in the detectors: the check was
   calling a thousands separator bad punctuation, and nothing distinguished a decorative tatweel
   from the teaching carrier `ـَ`.
9. [x] **Per-paragraph text direction** — built 2026-09-04 (ADR 0175). The one Arabic control
   every shipping product puts on a toolbar, and the studio had none: every paragraph rendered
   `dir="auto"`, so an Arabic paragraph opening with a Latin brand name laid out left to right
   with no override. Two buttons on the formatting toolbar, transcribed from Word's Home ▸
   Paragraph pair, with the same two acts as rows in Edit; auto is the absence of a stored span,
   so pressing the direction a paragraph already carries hands it back. Stored as an offset span
   rather than a paragraph index, because three paragraph splitters in this repository disagree
   about a blank line holding spaces. Honoured on every surface that lays the words out: the
   canvas, print/PDF/.docx through `manuscriptBlocks`, the hand-off page, and the teleprompter
   and preview, whose sentence-cut lines now carry the direction of the paragraph they came from.
   No keyboard chord: two of the five products ship none, the pair Word and LibreOffice share is
   a Windows-only Ctrl+Right/Left Shift with no macOS equivalent, and the only expressible pair
   is LibreOffice's alone.
10. [x] **The findings offer their fix** — built 2026-09-04 (ADR 0176). `CheckFinding` now carries
   its span and, where there is exactly one correct answer, the correction itself; the row draws a
   control showing the result, or "Remove" where the fix only takes characters out. Six of the
   seven Arabic classes qualify and the seventh does not: which digit family should win is the
   writer's decision, and so is whether a filler word should go, so no English check carries one
   either. The three classes an ADR 0174 operation already transforms take their correction FROM
   that operation, so the per-place fix and the whole-script sweep cannot disagree. Pressing it
   rewrites through `updateSection`, re-runs the checks so the row leaves, and scrolls to the
   place — each the convention the grounding pass found. A Packaging finding is fixable too. The
   applier refuses, with a sentence, when the writing moved under the offsets since Run.
11. [x] **A finding you have judged stays judged** — built 2026-09-04 (ADR 0177), the unit ADR
   0176 named and left. The panel recomputed its whole list from nothing on every Run, so a
   writer who had decided "this 'just' stays" was shown it again on every run for the life of
   the piece. A judgement is now stored on the document, keyed on the check, the exact words and
   the text either side of them — never on an offset, which shifts under any edit above it and
   would move a judgement onto words nobody was ever shown. Two separately-labelled scopes,
   Word's own **Ignore** / **Ignore all**; an **Ignored** chip listing what was set aside, each
   row saying its scope in words and carrying a Restore, because every product where a dismissal
   can be trusted also ships a place to go and look at it. Every span-bearing check now reports
   its span, which is what tells one "just" from the other.

## Phase 3/4 rows never built (live, unscheduled)

- [ ] **Read-aloud preview** (the "cold read") — stranger-voice; record-a-read for
  timing/pronunciation/captions **+ ↩ recovered — typeset lenses** (paperback/phone
  previews) — hearing it *and* seeing it as a stranger are the two halves of the same
  instrument.
- [ ] **DOCX round-trip — BOTH HALVES SHIPPED** (export 2026-08-27, ADR 0143; import
  2026-09-04, ADR 0179). `File > Export` offers **PDF (.pdf)** and **Microsoft Word
  (.docx)** on the two video Formats, as pack data; `File > Import older writing` now
  takes `.docx` beside `.txt` and `.md` and lands it as a DOCUMENT in the project and
  Format the writer picks — headings become sections, all six marks come across, and
  whatever had no home is named on the file's own line rather than lost. The import
  needed no library: `DecompressionStream` and `DOMParser` are already in the browser.
  A test packs a real file with the shipped encoder and reads it back, so "round trip"
  is a fact about the manuscript rather than a hope. **What remains on this row: +
  cross-panel drag-to-link** (drag a source onto a line to link it,
  no mode switch — the still-open half of the where-each-fact-came-from row).
- [ ] **↩ reclaimed craft/reference (ADR 0009):** a **piece-prep brief** · a **title/hook +
  thumbnail-text pack** (candidates + length meter) · a **sensitivity / voice-guide
  check** (against your own banned-terms/tone list) · a **motif/callback tracker** with
  rest rules · light **sourcing-status** labels (provenance, never a verdict).
- [ ] **Names/terms for your own work** (`FR-U184`, `FR-U185`) — one page per
  person/place/thing, agreed spelling, and mentions.
- [x] **The remaining craft instruments** — **shipped 2026-09-04 under ADR 0187**; the row
  moved verbatim to [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).
- [ ] **Arabic depth** — exact-quote protection · per-show word list (lexicon,
  `FR-U192`) · dialect/register profiles with a validation gate · the Arabic-typing
  qualification check · tashkeel overlay (`FR-U248`) · digit profiles (`FR-U271`).
  (The archived "accessibility" bullet closed at the rule: audit ADR 0044, enforcement
  ADR 0046; the named residue is §B6.) **The deterministic half of this row shipped
  2026-09-03 under ADR 0163**; what is left here is the lexical half, sequenced in the
  Arabic section under "Named debt" above.)
- [ ] **Dubbing-script export** (timed speaker/source/translation table, toward the DAPT
  standard) + a **protected-original + attested-translation** object — still live from
  the archived production-handoff wishlist. Of that list's other rows (corrected
  2026-08-24 after an adversarial check): most shipped under ADRs 0024–0027/0038/0053/
  0064–0073; the **"(Podcast format) run-of-show + ad-read" row did NOT ship as such** —
  no podcast project type exists (its disclosure concept generalised into the Sponsor-read
  role, ADR 0026, and the run-of-show idea rides the later bucket's "other project
  types"); and "register/tone adaptation" shipped narrower than the wishlist's words, as
  the writer-declared Arabic dialect selector (ADR 0067), never AI adaptation. The "AI
  reel-candidate finder" stays out by the no-AI stance.

## The later bucket (named so nothing is lost; being here schedules NOTHING)

_The 2026-08-29 census of everything deferred, unbuilt or left open, with each item's reason and record: [`reference/unbuilt-inventory-2026-08-29.md`](reference/unbuilt-inventory-2026-08-29.md)._

The script as linked MATERIAL beside a derived document (option (c) of the repurposing
research — needs its own ADR lifting ADR 0020's link model cross-document) · series and
episode management across projects · sponsor-version diffs on the shipped compare engine ·
a filming-day checklist derived from the shot list · a "what changed since the editor's
zip" delta · the invisible-character inspector (`FR-U272`, the honest tool for the deferred
no-break-space finding) · the idea inbox (`FR-U011`) · **other project types beyond the five the Charter names**
(the five are the road above, not the later bucket) · multi-destination packaging · bilingual chrome (`FR-U216`) · replacing the
fiction-ported runtime multipliers · the copywriting coherence graph, after the family's
first types (the family itself is row 0 of the road; the
cluster map is `the-studio-tomorrow/writer-clusters-mapped-and-unmapped.md`; the archived
taxonomy is `docs/_archive/2026-08-12/studio-vision/market-research/RESEARCH-copywriting-deliverables.md`;
the owner's 2026-09-03 ruling is OPEN-QUESTIONS §A20).

## The separate show product

The audience-intelligence half (claims/receipts ledger, comment intelligence, view
velocity, prediction) is a separate product (ADR 0001, "Deewan"). **Owner decision,
2026-08-20: it lives in its own repository now** (the show-intelligence tool moved out of
this monorepo; the archived text's `apps/deewan` framing predates that split). Nothing of
it is built from this repo.

## How this stays honest

PWA verification correction (2026-09-05, ADR 0126 addendum): the storage assertion
follows ADR 0158's project chooser and ADR 0162's Backups placement. This repairs the
existing acceptance check; it adds no capability and changes none of the sequence.

Every good idea is **named** here or in the later bucket, and every complementary pair
ships **together** or is cut by ADR (ADR 0008). The recovered 60+40 inventory is permanent
in [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md) (ADR 0018); run
`pnpm run studio:feature-register` when it or this roadmap changes. A row moves to
`shipped` only in the same commit as its ADR/NOW counterpart. Shipped sequence moves to
the archive in the same commit that lands it; `records.test.ts` holds this file to its
byte budget.

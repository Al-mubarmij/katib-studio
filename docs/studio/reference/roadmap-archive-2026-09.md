# Roadmap archive — the shipped mobile-shell and website rows, moved out on 2026-09-04

> Moved VERBATIM from [`../roadmap.md`](../roadmap.md) when its byte guard bound (ADR 0109
> addendum: the roadmap owns LIVE sequence, and shipped sequence moves here). Nothing in
> this file is authority — each unit's record is its ADR in [`../decisions/`](../decisions/README.md)
> — and the live roadmap is [`../roadmap.md`](../roadmap.md). The rows still open in both
> sections stayed there.

## Adopted and in build — the native mobile shell (ADR 0110), shipped rows

- [x] **1 · Foundation seam** (SHIPPED `eb8f5c6`) — `viewport-fit=cover` + safe-area protection,
  the `--w-touch-target` token, `overscroll-behavior` guards behind `@media (pointer: coarse)`.
  No visible restructure; desktop untouched by the mechanism (AC-0.1, AC-1.x, AC-5.1, AC-6.1).

- [x] **2 · Front door** (SHIPPED `126ddb7`) — the library cards stack title-over-actions at
  compact width, actions reachable without hover, 44px targets on coarse pointer (AC-5.1/5.2).

- [x] **3 · The shell** (SHIPPED `cdf5653`) — single-surface Canvas + a fixed bottom nav
  (Write/Navigator/Inspector/Shelf) replacing the naive vertical stack (AC-2.1/2.2, AC-8.1). The
  mobile TOP bar (menu → overflow) is folded into Phase 5, not built here.
- [~] **4 · Summonable panels** — split. **4a (SHIPPED)**: the cross-area jump gap Phase 3
  left is closed — every Shelf and Inspector jump (findings, comments, source links, screen
  notes, keyword locate) now brings the stage back on a phone, so a jump from a full-surface
  panel lands the writer on the manuscript where it went. **4b (DEFERRED, reasoned)**: the
  non-modal peek SHEET treatment for Inspector/Shelf (AC-2.3/2.4). Kept full-surface for now —
  it works and reads native — while a true drag-detent sheet has real integration friction (the
  dock components carry their own header/collapse chrome a sheet header would duplicate) and its
  drag physics are not verifiable in this harness. Revisit as polish; not dropped (ADR 0008).
  Status-bar readouts still need a mobile home (folds into P5).

- [x] **5 · Top chrome + commands** (SHIPPED `0975627` + this commit). **5a**: the project-bar
  title truncates instead of running off the edge, Hand off reachable. **5b**: the desktop menu
  bar collapses to a single "Menu" overflow — a scrimmed bottom sheet of the SAME commands, still
  grouped by their original category (Apple's grouping rule + Google Docs mobile), run from the
  same `commands.ts` registry (`MobileMenu`), the desktop `MenuBar` untouched (AC-3.x). The
  command palette stays the supplementary route. Deferred: the status-bar readouts still lack a
  mobile home (fold into a later polish pass with 4b).
- [~] **6 · Editing** — split. **6a (SHIPPED)**: prose virtual-keyboard input hints
  (`autocapitalize`/`inputmode`/`enterkeyhint`) — the manuscript root carries
  `autocapitalize="sentences"` + `enterkeyhint="enter"`, the library search field
  `inputmode="search"` + `enterkeyhint="search"` (AC-4.5). Mobile-only effect (per MDN these shape
  only on-screen keyboards/voice input); desktop physical typing unchanged, `spellcheck`/
  `autocorrect` deliberately left untouched. **6b (REMAINING, real-device)**: the keyboard
  accessory bar (reposition `FormattingToolbar` above the keyboard) + Visual-Viewport keyboard
  avoidance + the real Android marks/IME test — cannot be built or verified without a real mobile
  keyboard/device, so deferred (ADR 0008); fully specified in AC-4.1/4.3/4.4/4.6 (the Android test
  is a standing obligation, HANDOFF).

- [x] **7 · RTL pass** (VERIFIED live, no code) — at 375px with `dir=rtl` every mobile surface
  mirrors correctly because all were built with LOGICAL properties (inset-inline, padding-inline,
  flex): the bottom nav reverses order (Write becomes rightmost), the top bar mirrors, the Menu
  button moves to the right, the formatting toolbar mirrors (AC-7.x). No code was needed. The
  studio's own Arabic UI-chrome (bilingual chrome, `FR-U216`) remains a later-bucket item, so
  there is no Arabic UI to ship yet — these surfaces are RTL-READY for when it comes.

## Adopted and in build — the public website (ADR 0151), shipped rows

- [x] **0 · The improvised skeleton, discarded** (SHIPPED, `7f18692`) — `apps/web` removed
  wholesale, source and lockfile entry together, on the owner's directive. The first build was
  code-first: a generic layout with precedent names attached afterwards, then patched. Patching
  it would have kept the invented spine, so it goes and the rebuild starts from the plan
  (ADR 0045's record-the-false-start precedent; ADR 0151 addendum 2). Nothing is lost — the
  grounding corpus stays, and the fonts re-derive from the product, which is where the plan
  says they come from.

- [x] **1 · Foundation** (SHIPPED, this commit — with rows 2 and 3; see below) — the `apps/web` package; Astro i18n (`/en/` + `/ar/` prefixed, no
  bare-root language, `/` = the language gate); the grounded design tokens (plan Part 2);
  fonts (per-script conditional load + metric-matched fallbacks); the site's own first-paint
  theme script and light/dark toggle; the parity gate; the logical-CSS, a11y, link-check and
  Lighthouse-budget gate scaffolding; the precedents census.

- [x] **2 · Chrome** (SHIPPED, this commit) — Base layout (head: lang/dir/canonical/staged hreflang/OG/
  `WebApplication` + `Organization` with **no** `founder`/`Person`/theme-color/favicon), the
  nav (iA Writer's no-hamburger shape first, Linear's CTA-persistent collapse as the fallback),
  the footer, the language switcher in its own slot, the skip link.

- [x] **3 · Pages** (SHIPPED, this commit) — Home, Product (**non-alternating** — the zigzag was invented and none of
  the three precedents alternates), Handoff (browsable + provenance line), Standard (single
  column + print styles), About (product-led, least visual weight), Help, Accessibility
  Statement, Privacy/Terms/Licenses, bilingual 404 — from plan Part 4, with the copy deck's
  scaffold copy for the owner's rewrite.
**Rows 1–3 are one commit, and that is stated rather than hidden.** They were built in
order, but they cannot be gated in order: the chrome's job is to link the whole information
architecture, so the moment the nav and footer exist the link checker fails a build whose pages
do not; and the parity gate deliberately fails a build with zero content pages, because a gate
that passes on an empty build is not a gate. Splitting the commit meant weakening a guard or
shipping a chrome that links nowhere. Full reasoning in ADR 0151 addendum 3.

- [x] **5 · Deploy surface** (SHIPPED, this commit) — the `katib-web` Worker + the edge language-gate Worker sharing
  ONE header helper (the load-bearing seam: `_headers` does not cover the Worker's own
  responses), `_headers` with hashed `_astro/*` opted into `immutable`, sitemap, robots,
  `security.txt`.

## The copywriting programme (ADR 0158's family), shipped rows

- [x] **M8 · Awareness and sophistication, and the craft drawer that reads them** (pain 8:
  writing at the wrong altitude) — **shipped 2026-09-04, ADR 0192**. The Campaign brief asks
  two closed choices, the third `BriefFieldShape`; a `CraftProfile` on the project type says
  which named methods the drawer offers, so a campaign gets ten published copy structures and
  a video project the same three story ones it always had; the chosen rung prints what the
  source says the copy must do, and the sheets a source claims for it come first. Three
  claims are declared and seven sheets claim nothing, which is the honest state. Three live
  trademarked frameworks, two untraceable acronyms, one sequence with no stable wording and
  pain 8's own "identity sheet" were refused, each with its reason on the record. Grounded in
  `research/copy-scaffolds-and-reader-awareness.md`. Nothing detects a step and nothing
  scores.
## From "Phase 3/4 rows never built (live, unscheduled)"

- [x] **The remaining craft instruments** — **Spark** · **Worry Ledger** · the widened
  constraint/corset family + the Obvious List. **Shipped 2026-09-04 under ADR 0187**,
  adopted under the owner's three-question rule. They join the Craft drawer's existing
  three tabs rather than adding a fourth: constraints under Method, the obvious takes
  under Ideate, "why you started" and the parked worries under Memory, with Edit ▸ Park a
  worry (⌥⌘W) as the mid-flow capture. Three refusals are on the record in the ADR —
  hard "whalebone" enforcement, freezing the founding note, and pinning a take TAKEN —
  and the constraint catalogue holds only rules that need no dictionary, so it is not
  English-only.

## Row 5 of the copywriting road, moved out on 2026-09-05

> Moved VERBATIM from [`../roadmap.md`](../roadmap.md) when its byte guard bound again. Its
> record is [ADR 0157](../decisions/README.md).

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

## Arabic writing tools (ADR 0163's list) — the three rows built on 2026-09-04, moved out 2026-09-05

> Moved VERBATIM from [`../roadmap.md`](../roadmap.md) when its byte guard bound again.
> Their numbers in that list (6, 8, 9) are unchanged, and the rows still open there stayed
> there. Each unit's record is its ADR in [`../decisions/`](../decisions/README.md).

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

## The Campaign's first three pains (roadmap M1–M3), shipped 2026-09-04 under ADR 0193

- [x] **M1 · The campaign that knows itself** (pain 1: one idea, thirty assets, they drift).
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
- [x] **M2 · Promise pairs across documents** (pain 2: the ad's promise the page does not keep).
  The ad's promise is a setup, the page's opening its payoff; the promises lane lists every
  open pair in the campaign.
  **Builds on:** the promise marks, `StoryPromise` (`packages/core/src/document.ts:238`, ADR
  0133); the cross-document passage links ADR 0149 phase 5 names.
  **To build:** a promise pair whose setup and payoff sit in two documents. Today both ends
  are section ids inside one document, and phase 5's links are named, not built.
- [x] **M3 · Claims carried by their proof** (pain 3). Proof is material, a claim links to the
  exact passage it rests on, and the deck prints each claim with its source line. The studio
  never says a claim is true (ADR 0004; the sourcing posture is ADR 0080).
  **Builds on:** Materials and exact passage links (`packages/core/src/document.ts:388`, ADR
  0020), the Coverage view (`apps/studio/src/pages/editor/CoverageView.tsx`), and the
  script-with-sources serializer (`publish.script.sources`).
  **To build:** the deck's own claim-with-source layout. The link model and the unused-material
  read are shipped as they stand.

  **M1, M2 and M3 shipped together on 2026-09-04 as [ADR 0193](decisions/0193-findings-that-read-the-whole-job.md)**,
  because they are three readers of one change: no check in the studio could see past the
  document it ran on. What landed: the lanes travel with a derived section, and a pillar no
  asset carries, a setup no document in the job keeps, and an asset cut from no proof are
  named in Findings. Which readings a job runs is `ProjectType.jobObservations`; which slots
  hold the lanes and the proof is the source Format's `laneRole` and `proofRole`. What each
  row still names and this unit did NOT build: ADR 0149 phases 3 and 4 (the marker at the
  changed sentence, and "used in 14 assets"), the coverage bar reading across a job, and the
  deck's own claim-with-source layout.

## "Row 0's mechanisms, scoped", moved out on 2026-09-05

> Moved VERBATIM from [`../roadmap.md`](../roadmap.md) by [ADR 0202](../decisions/0202-the-copywriting-surfaces-road.md),
> which replaced it with the copywriting family's eight SURFACES. This section listed the
> fourteen mechanisms one per difficulty in
> [`copywriting-studio/01-pains-and-answers.md`](copywriting-studio/01-pains-and-answers.md);
> the live roadmap now carries the same fourteen, by their same M ids, folded into the
> surface each belongs to. Nothing here is authority — the record is ADR 0202 and each
> mechanism's own ADR.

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

- [x] **M1, M2 and M3 · the campaign that knows itself, promise pairs across documents,
  claims carried by their proof.** Shipped together on 2026-09-04 as
  [ADR 0193](decisions/0193-findings-that-read-the-whole-job.md), because they are three
  readers of one change: no check in the studio could see past the document it ran on.
  The three rows as they were written are archived verbatim in
  [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).
  **Still open, and named by those rows:** ADR 0149 phases 3 and 4 (the marker at the
  changed sentence, and "used in 14 assets"), the coverage bar reading across a job
  rather than one document, and the deck's own claim-with-source layout.
- [ ] **M4 · The reader's own words** (pain 4). Reviews and interview notes are materials; a
  swiped line is linked; Skim shows the grounded lines, Coverage the voice-of-customer material
  never used.
  **Builds on:** the same seam as M3, plus Skim (`apps/studio/src/pages/editor/SkimView.tsx`).
  **To build:** nothing new in the mechanism — the pages call this the same mechanism doing a
  third job. What it needs is the material tags §2b names, and a Format that declares it.
- [x] **M5 · The slot and its published cap** (pain 5: the cap met at the platform, too late).
  **The MECHANISM landed 2026-09-04 (ADR 0208) and the SLOT FORMAT landed 2026-09-05 (ADR 0206),
  so this row is now whole.** One cited `LengthCap` and one counter replace the three spellings
  the studio had; `SectionSlot.cap` and `LengthUnit 'chars'` are wired; a field carries every cap
  its destination publishes and binds on the tightest, which is what makes an Arabic description
  honest against YouTube’s byte limit; YouTube’s three fields, X’s per-post 280 and the packet
  index all read from it. Then the ad set spent them: three Formats whose sections ARE the
  destination’s slots — Google and Microsoft search ads and Meta ad copy — cut from the Message as
  Campaign assets, NOT a project type of their own. The row’s original scope said the readout
  would say “six characters left of thirty” and it does, on a section of a real document.
  **Two halves of that scope were refused rather than built, and the ADR says why:** no posture is
  declared anywhere, because neither Google nor Microsoft publishes what it does to typed text past
  the cap in anything this studio could reach; and “Meta folds past 125” is dropped outright — that
  number traces to secondary blogs, Meta’s own SDK carries no limit, and the Meta Format therefore
  ships with no cap at all.
  **The landing page landed beside it the same day (ADR 0211) and belongs to this row only as its
  limit:** it is the campaign's other first asset, on the same seam and the same canvas, and it
  declares NO cap on any slot — because a landing page is a page the writer controls end to end,
  and nothing publishes a length for a headline, a subhead, body copy or a button. Google states
  there is no fixed length for a search snippet, and that it may show a title it generated instead
  of the one written, which is also why no search-result row is drawn. Where a destination owns the
  field this row's mechanism states its number; where nobody owns it, the honest declaration is
  silence.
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
- [x] **M11 · The Arabic as its own write, both out** (pain 11, **ADR 0203**). Three of the four
  parts landed. The Arabic goes OUT: `toMarkdown` — the campaign's only hand-off file — emits
  each language under its section, so a copywriter paid for two writes delivers two. The
  transcreation decision has its own home: a note per section PER LANGUAGE
  (`Translation.notes`), which is the target-scoped segment comment Trados and memoQ ship, NOT
  a widening of ADR 0071's source-side note. And the pair check is in the engine as the
  `translation` check — UNIVERSAL in M10's seam (ADR 0191), because its condition is that the
  document carries another language with words in it, not what kind of writing it is —
  "Both languages" to a writer: a figure, a link, or a keep-as-is phrase
  that is in one language and in neither version of the other. Mandatories are NOT one of the
  three — a must-say line is transcreated like everything else, so a literal match would fire on
  every correct Arabic version; the keep-as-is mark is how a writer declares the string that
  really must survive, and Weblate's `GlossaryCheck` was read first-party as the precedent for
  verifying that it did.
  **Still open, each for a stated reason** (ADR 0203 §"What this does NOT do"): the bilingual
  deck page, whose Arabic-right convention is still not confirmed first-party; the `.docx` and
  the print sheet, which share `manuscriptBlocks` and a round-trip contract with the importer
  (OPEN-QUESTIONS §B13 item 4); and counting each language against the same cap, which needs seam 6's
  grapheme slots and belongs to that row.
  **Landed 2026-09-05 (ADR 0213):** a Campaign has a Deliverables view at all. The profile is
  data per project type now — its shoot-shaped fields optional and paired with the nodes that
  read them — so the Campaign declares one node, Translations, and this row's writer-facing
  half is reachable on a copy job rather than only on a video.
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
  claim), a per-claim proof record, and a finding for a section with no note.
  The fourth, the notes in File ▸ Export ▸ Word/PDF, was that gap and is now closed by
  **ADR 0209** (2026-09-05): a fifth manuscript block kind, turned on by the same
  `PublishRecipe.sectionNote` the deck reads, so the note prints after the copy it belongs
  to in both files and a type that declares none exports byte for byte what it always did.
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
- [x] **M14 · The naming and tagline surface** (pain 14) — **shipped 2026-09-05, ADR 0207**; the row moved verbatim to [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).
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
## From "Row 0's mechanisms, scoped" — shipped rows

- [x] **M14 · The naming and tagline surface** (pain 14) — **shipped 2026-09-05, ADR 0207.**
  The `Naming sheet` Format, born blank inside a Campaign: a `name` and a `tagline` role, both
  repeatable, on the ordinary prose canvas. "Many one-liners side by side, length beside each"
  is the shipped **Skim lens** doing a second job — one row per candidate, its role at the
  left and its length at the right — so no surface was built and the candidates keep Findings,
  the craft instruments and the Arabic checks (the failure ADR 0201 backed out). Sound devices
  are marked BY HAND with the highlight marks, as this row asked. Setting a candidate aside is
  cutting it, and the Cuts tray keeps it. Clearance notes are Materials linked to a candidate.
  **The `oneliners` surface was NOT used:** it is an unwired member of a type union, and
  declaring one is exactly what ADR 0201 named as the Ad-Variant Matrix's error. The reserved
  `'lines'` LENGTH unit WAS spent, the Thread's `'posts'` case one medium over — the ticker
  reads how many candidates are on the table, and the Format declares no tempo.
  **Not built, with the source that says why (ADR 0207 §5):** no pronounceability measure and
  no trademark database — the trade's own answer to both is a person, not a score. The
  packaging shortlist could not be the shortlist: a Campaign declares no packaging profile.
  **Left to a named owner:** a per-candidate character count waits on the per-slot `'chars'`
  seam; the superlative check, the checks-per-format seam and the own-words clash arrive as
  one data line each when ADR 0191 and ADR 0186 land, never as a second implementation.
  _[Added on moving the row, 2026-09-05: none of those three is waiting any more. ADR 0191
  landed first, so the Format declares the Message's list minus Coverage, and the
  superlative check comes with it. ADR 0186 landed later the same day, and the own-words
  clash is inherited rather than declared — the Campaign type carries a `terms` node and
  the editor passes the project's own words into every check run. ADR 0194's takes are on
  `main` too. Both notes are at the foot of ADR 0207.]_
## From the copywriting road (ADR 0158), shipped rows

_Moved 2026-09-05, verbatim, when the roadmap's byte guard bound after `main` took in
the M6, M7 and M10 units. The unit's own record is
[`../decisions/0157-a-format-may-declare-only-a-set-it-can-produce.md`](../decisions/0157-a-format-may-declare-only-a-set-it-can-produce.md)._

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
  **The family is not finished:** the Campaign is its shared CORE, and the eight surfaces a
  copywriter is hired to produce are the section below. Part 4 §7's four named units
  (destination profiles for copy, the designer's per-page notes, the version panel,
  cross-project reuse) each sit under a row there. Part 1's three remaining owner calls were
  decided 2026-09-05 under "you recommend and continue", each overturnable in one line
  (OPEN-QUESTIONS §A23, [ADR 0202](decisions/0202-the-copywriting-surfaces-road.md) §3).
  Two defects found by building it are now closed, each as its own unit: the caption
  leak in `editorHandoffHtml`, which hit every non-spoken document in a VIDEO job too
  (ADR 0156), and the "from Script" menu literal a campaign's writer reads (ADR 0167).

## The copywriting rows' landed halves, 2026-09-05 — moved out the same day

> Moved VERBATIM from [`../roadmap.md`](../roadmap.md) when its byte guard bound after the seven
> C rows went back to open (ADR 0202's 2026-09-05 addendum). Each note is what a branch landed
> under its row, in that branch's own words; the row itself stays live because the instrument it
> names is not built.

**C1 (ADR 0206)**
  **Shipped 2026-09-05 (ADR 0206):** three Formats whose sections ARE the destination’s slots —
  Google and Microsoft search ads and Meta ad copy — cut from the Message as Campaign assets, NOT
  a project type of their own, every slot carrying its destination’s own cited maximum. No posture
  is declared anywhere, because neither Google nor Microsoft publishes what it does to typed text
  past the cap in anything this studio could reach; “Meta folds past 125” is dropped outright, and
  the Meta Format ships with no cap at all.
  **The landing page landed beside it the same day (ADR 0211)** as the campaign's other first asset,
  on the same seam and the same canvas, declaring NO cap on any slot — a landing page is a page the
  writer controls end to end, and nothing publishes a length for a headline, a subhead, body copy or
  a button; Google states there is no fixed length for a search snippet, which is also why no
  search-result row is drawn.

**C2 (ADR 0210)**
  **Shipped 2026-09-05 (ADR 0210):** the archive's Web Page Section-Stack as one Format record — five
  typed section roles, hero, about, feature, pricing, FAQ, in the archive's own order — cut from the
  Message on the ordinary canvas, printed in the copy deck, derive-only. Not one slot carries a cap:
  nobody publishes a maximum for a hero headline, and the title-tag and meta-description figures
  belong to the search result row. The landing page is a SIBLING Format in the same `web` family
  (ADR 0211). Left open on purpose: §2A:81's per-section headline/body/CTA sub-slot, which the flat
  canvas cannot express; M9, the five-second read this row carries, is untouched.

**C3 (ADR 0205)**
  **Shipped 2026-09-05 (ADR 0205), as M13, the sequence:** the order the documents are read in is
  the project's own document order, each step declares how many days it comes after the one
  before it and why it is there, and the day ("Day 0, Day 3, Day 7") is derived and never stored.
  Pre-production, never a send. Not called a calendar: `sequence` is the reserved word. A project
  node of its own, not a lane. ADR 0205 answered the Newsletter question the other way from ADR
  0202 — `NEWSLETTER_FORMAT` already is the email surface, so a sequence is several of them in an
  order; the two agree the Format does not move, and the road as cut here stands. Left for its own
  row: the sequence does not reach the copy deck yet, and the subject and preheader caps.

**C4 (ADR 0212)**
  **Shipped 2026-09-05 (ADR 0212):** the Strings sheet, the campaign's product copy — one Format
  record, one optional word on the `Format` type, and no new serializer. A section IS a keyed string:
  the title is the key, the body is the string, the role is the kind of control, so the Skim lens
  reads as the archive's key → string table with nothing built for it. It adds NO exporter: ADR
  0195's `copy-strings.csv`/`.json` already leave the copy deck, and now take the writer's OWN key
  where the Format says the title is a key. No caps, and that is a finding: neither Shopify Polaris
  nor the GOV.UK Design System publishes a character limit for UI copy
  (`research/ui-text-kinds-and-published-guidance.md`).

**C5 (ADR 0207)**
  **Shipped 2026-09-05 (ADR 0207):** the `Naming sheet` Format, born blank inside a Campaign: a
  `name` and a `tagline` role, both repeatable, on the ordinary prose canvas. "Many one-liners side
  by side, length beside each" is the shipped **Skim lens** doing a second job, so no surface was
  built and the candidates keep Findings, the craft instruments and the Arabic checks. Sound devices
  are marked BY HAND with the highlight marks; setting a candidate aside is cutting it. From-scratch
  creation became a project type's own declaration (`ProjectType.standaloneFormatIds`). M14's row
  is verbatim in [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).

**C6 (ADR 0214)**
  **Shipped 2026-09-05 (ADR 0214):** the campaign's load-bearing lines — the positioning line, the
  bio, and the organic social caption, which had no surface anywhere before this — are one Format
  cut from the Message onto the prose canvas. A line's shorter and longer versions are Takes with
  ADR 0194's name and note, and where each line came from is the birth record. Its Caption states
  NO character cap, on purpose: of ten platforms only X, Bluesky and Mastodon publish their counting
  rule as inspectable source (`research/social-caption-published-limits.md`). Two readouts it shares
  with the naming sheet are left open in ADR 0214 §5.

**C7 (ADR 0216)**
  **Shipped 2026-09-05 (ADR 0216):** the trade's own thirteen blocks as one Format cut from the
  Message, and the studio's first per-block mark saying WHO a block is written for, read by a new
  Awareness lane that shows the page as the sequence of rungs it climbs; the rungs live once, in
  `packages/packs/src/ladders.ts`, and the brief's choice reads the same ladder. No slot carries a
  cap: nobody states a published length and the counts that circulate disagree. The framework rail
  is ADR 0192's Craft drawer and is not built twice; the coverage meter is refused outright (ADR
  0004).

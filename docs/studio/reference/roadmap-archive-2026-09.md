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
- [ ] **M5 · The slot and its published cap** (pain 5: the cap met at the platform, too late).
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
- [ ] **M6 · Options with their reasons, and the writer's own swipe file** (pain 6). Takes per
  slot carry the headline's kind and a note; Cuts keep the killed lines; saved lines resurface
  on the slot they belong to; the deck prints "options considered".
  **Builds on:** Takes and their kept/cut states (`packages/core/src/takes.ts:49`); packaging
  options with a primary (`packages/core/src/packaging.ts:294`); `SavedLine` and its gentle
  resurfacing (`packages/core/src/craft.ts:500`).
  **To build:** a label and a note on a take; resurfacing scoped to the slot in hand; the deck
  section that prints them. Across jobs is M15, out.
- [ ] **M7 · The version panel and the change note** (pain 7: what changed, without a red page).
  The deck's title page prints "V2 of 3, 4 September"; "Since V1" is derived from the compare
  as plain facts, and the red page stays in the compare lens.
  **Builds on:** named versions (`packages/core/src/version.ts:11`) and
  `packages/core/src/compareVersions.ts`; the hand-off index already states a version.
  **To build:** the derived change note travelling into the deck, and the deck's title page.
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
- [ ] **M10 · Mandatories and disclosure as a plain check** (pain 10). Present, absent, where —
  per asset, and a column on the campaign's coverage bar.
  **Builds on:** the checks engine's finding shape and its closed `CheckId` set
  (`packages/core/src/checks.ts:19`); the sponsor fields that compose a disclosure line
  (`packages/core/src/packaging.ts:781`, ADR 0080).
  **To build:** seam 2 below — checks declared per format, with a finder that reads a brief
  field. Today `runChecks` runs one list for every document (`checks.ts:641`).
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
- [ ] **M12 · The deck, its missing-list and its packs** (pain 12). The hand-off packet prints
  the deck from the job — title page, front matter from the brief, style notes, common elements
  once, one table per asset with the writer's notes for the designer — and the pre-hand-off list
  grows the copywriter's items.
  **Builds on:** the recipe as data (`packages/packs/src/publishRecipes.ts:60`, registered at
  `:386`, ADR 0027); the manuscript and hand-off-page serializers
  (`packages/core/src/publish.ts:346`, `:454`); the pre-hand-off checklist (ADR 0088); turnover
  presets (ADR 0103); Word as an export route (`packages/core/src/export.ts:48`, `:68`, ADR
  0143); the deliverable-set gate a format must declare (`packages/core/src/deliverables.ts:740`).
  **To build:** seam 4 below — a per-section note that goes OUT, shaped like `ScreenNote`
  (`packages/core/src/documentDeliverables.ts:141`) without the video's hold and position — plus
  the copy deck's own recipe, its serializer, and the copywriter's pre-hand-off items. Part 3
  holds the deck's unit-by-unit table.
- [ ] **M13 · The sequence's send calendar** (pain 13). A job already holds several documents;
  the calendar is derived from their order and each one's declared day offset, in
  pre-production, never a send.
  **Builds on:** several documents per project (ADRs 0029, 0037); the timeline lane that derives
  chapters from sections at a clock (`apps/studio/src/pages/editor/TimelineLanes.tsx`).
  **To build:** order and spacing across a job's documents, and the lane reading them.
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
**2.** checks declared per format with copy's own finders (today one list for every document,
`checks.ts:641`); **3.** a craft catalogue declared per project type (today one list in core,
`craft.ts:58`); **4.** a per-section note that goes out, in the deliverables seam ADR 0025
built; **5.** a closed-choice brief field (`briefProfiles.ts:27`); **6.** character-unit slots —
`'chars'`, `hardCap` per slot, grapheme counts, a labelled expansion estimate (all reserved,
none wired); **7.** the two-language pair as two writes, both out, with the mechanical pair
checks. Three of these cross documents for the first time: derivation into many assets (M1),
promise pairs (M2), and the coverage bar over a job (M1, M10).

**Out, and said once** (part 2 §3): scores and grades of any kind, text generation, live search
research and competitor scraping, rendering a sent email across real clients, the publish-time
swap of dynamic text, sending, scheduling, bidding and A/B measurement.

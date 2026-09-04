# Roadmap

_This file owns SEQUENCE: what is adopted to build, in what order, and what is named so it
cannot be lost. It is a WINDOW like `NOW.md` (ADR 0109 + addendum): shipped sequence moves
verbatim to [`reference/roadmap-archive-2026-08.md`](reference/roadmap-archive-2026-08.md)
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
deploy config live-verified from the built bundle, Dependabot dormant-but-ready; its
sequenced section is in the archive verbatim; residuals are owner-only — the license
override §A15 and the NAME question, assessment §11 item 3; the repo split stays open,
out of scope by ADR 0116). **The accessibility & real-browser hardening phase SHIPPED complete 2026-08-26**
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
**And the destination is not reached** (NOW.md §1–§2, ADR 0154): the Charter names five
formats and the studio has one project type. **The road is the type sequence, directly
below.** The native mobile shell stays adopted and in build (ADR 0110). Everything ELSE
still needs the owner to adopt it (ADR 0006), checked against working software.

## The road — one project type per Charter format (ADR 0154)

Set 2026-09-02 on the owner's direction to stop polishing the one type. Each row is a
project type a writer can START, with its own tree, packaging, deliverable set and hand
off, in English and Arabic; each is grounded by ONE spec page the owner approves before
any code (the website's lesson, ADR 0151 addendum 2) and lands as gated units. Building
each one is also how the video assumptions surface: today every format's
`deliverableSetIds` points at `publish.long-video` (`packages/packs/src/formats.ts`).

- [ ] **0 · The first copywriting project type** — set 2026-09-03 by the owner (OPEN-QUESTIONS
  §A20): the Copywriting family (naming, ad variants, microcopy, sales page, email sequence,
  brand coherence) leads the road. Nothing of it exists as data or in the live corpus. Discovery
  research first (`research/copywriting-deliverables-and-tools.md` and
  `research/copywriting-studio-features.md`, both landed 2026-09-03); then the one solution in
  parts (`reference/copywriting-studio/INDEX.md`: pains and answers, the feature inventory, the
  copy deck and hand-off; the Campaign recommended first; the owner's rulings dated there).
  Then the Campaign's spec as its part 4, from what the owner keeps. Owner ruling 2026-09-03: each type gets its own features; the
  first spec copied the video type's skeleton and was rejected (archived). Its ADR lands with unit 1.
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
- [ ] **5 · A guard that makes the gap impossible to hide** — a format may declare only a
  deliverable set whose deliverables it can produce; Newsletter pointing at a shot list
  fails the suite.

## Adopted and in build — the native mobile shell (ADR 0110)

**Goal:** make the phone experience feel NATIVE and touch-first while staying recognizably
the same studio, WITHOUT changing or breaking the desktop version. Grounded first in three
research passes (SHELL · TOUCH · EDITING, `research/` INDEX) and a written acceptance-criteria
spec, [`reference/mobile-ux-acceptance-criteria-2026-08-25.md`](reference/mobile-ux-acceptance-criteria-2026-08-25.md),
which is the binding acceptance bar. Every phase is one or more committed, gated, desktop-safe
units, each citing its precedent; broad features decompose (the infra-stall rule). The desktop
version is untouched as a property of the branching mechanism (touch behind `pointer: coarse`,
layout behind a width breakpoint — neither can match a full-width mouse desktop).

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

- [ ] **4 · Assets** — the Playwright screenshot pipeline (a seeded neutral non-identifying
  project, English and Arabic states, a dated re-capture policy) and Satori OG generation with
  a bilingual RTL template.
- [x] **5 · Deploy surface** (SHIPPED, this commit) — the `katib-web` Worker + the edge language-gate Worker sharing
  ONE header helper (the load-bearing seam: `_headers` does not cover the Worker's own
  responses), `_headers` with hashed `_astro/*` opted into `immutable`, sitemap, robots,
  `security.txt`.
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
- **The two floating-menu positioners** (§B5), the **session-recovery banner overlap**
  (§B7c), the **two where-am-I disagreements** (§B7h), and the **accessibility-guarding
  gaps** (§B6) — the surviving chrome/guard debt; everything else Batch C named has since
  closed (B7d → ADR 0096, B7e's label pass → ADR 0108, B7i resolved, A2d → ADR 0061).
- **B7e's two tails** — the accessible `aria-label="and then"` separator form, and the
  RTL `◀` glyph research task.
- **Human-only checks** — §B3 (Enter on Lock draft) and §B1 (open-document lag) need a
  real keyboard and a real clock.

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

## Phase 3/4 rows never built (live, unscheduled)

- [ ] **Read-aloud preview** (the "cold read") — stranger-voice; record-a-read for
  timing/pronunciation/captions **+ ↩ recovered — typeset lenses** (paperback/phone
  previews) — hearing it *and* seeing it as a stranger are the two halves of the same
  instrument.
- [ ] **DOCX round-trip — the EXPORT half SHIPPED 2026-08-27 (ADR 0143); the IMPORT
  half stays live and unscheduled.** `File > Export` now offers **PDF (.pdf)** and
  **Microsoft Word (.docx)** on the two video Formats, as pack data. Reading an
  arbitrary incoming `.docx` back into editable structure is the other, materially
  larger half: every source the corpus found addresses generating OOXML and none
  addresses parsing it, so it stays a separate row rather than being folded into a
  shipped export. **+ cross-panel drag-to-link** (drag a source onto a line to link it,
  no mode switch — the still-open half of the where-each-fact-came-from row).
- [ ] **↩ reclaimed craft/reference (ADR 0009):** a **piece-prep brief** · a **title/hook +
  thumbnail-text pack** (candidates + length meter) · a **sensitivity / voice-guide
  check** (against your own banned-terms/tone list) · a **motif/callback tracker** with
  rest rules · light **sourcing-status** labels (provenance, never a verdict).
- [ ] **Names/terms for your own work** (`FR-U184`, `FR-U185`) — one page per
  person/place/thing, agreed spelling, and mentions.
- [ ] **The remaining craft instruments** — **Spark** · **Worry Ledger** · the widened
  constraint/corset family + the Obvious List (Held Beats and Tension/Spine Drift
  shipped; the rest stays deliberately unstarted — CLAUDE.md says do not continue into
  these without adoption).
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

Every good idea is **named** here or in the later bucket, and every complementary pair
ships **together** or is cut by ADR (ADR 0008). The recovered 60+40 inventory is permanent
in [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md) (ADR 0018); run
`pnpm run studio:feature-register` when it or this roadmap changes. A row moves to
`shipped` only in the same commit as its ADR/NOW counterpart. Shipped sequence moves to
the archive in the same commit that lands it; `records.test.ts` holds this file to its
byte budget.

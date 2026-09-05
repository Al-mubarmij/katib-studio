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
  _[Added on moving the row, 2026-09-05: ADR 0191 landed first, so the checks-per-format
  seam and the superlative check are no longer waiting — the Format declares the Message's
  list, minus Coverage, per ADR 0207's addendum. The own-words clash still waits on ADR
  0186.]_

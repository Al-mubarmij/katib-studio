# NOW — current state and stop boundary

> **This file is a WINDOW, not a ledger (ADR 0109).** It holds three things only: the
> current verified state, the live stop boundary, and the last few shipped units. A
> unit's authoritative record is its ADR in [`decisions/`](decisions/); when a new entry
> lands here, entries beyond the window move VERBATIM to
> [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) **in the same
> commit** — nothing is lost, and this file stays readable in one glance.
> `records.test.ts` (apps/studio) enforces the size budget; when it fails, archive old
> entries — never answer it by thinning the writing.

## Current verified state (2026-08-26)

- Everything is on `main`, tree clean, full gate green: **1101 core + 1740 studio tests**
  · lint · build · Feature Register · a11y · `git diff --check`. Always read HEAD from
  `git log`, never from this file.
- **The core YouTube-type goal is met end to end** (P13 acceptance, 2026-08-23,
  [`reference/p13-end-to-end-acceptance-2026-08-23.md`](reference/p13-end-to-end-acceptance-2026-08-23.md)):
  idea → script → packaging → deliverables → Hand off, in English AND Arabic, verified in
  a fresh browser. The first real full-featured project (a 16-section Arabic episode with
  two translations) has been through the whole flow including a `.ktb` round trip.

## Stop boundary — live

- **The data-safety readiness phase is COMPLETE (2026-08-26, ADRs 0111–0115)** — all four
  units shipped, gated, and live-verified (the assessment's §11 item 1 is marked done in
  place). Its one residual is owner-only: the provisional letterform app icon
  (OPEN-QUESTIONS §A14). **The launch-hygiene & deployability phase is COMPLETE
  (2026-08-26, ADRs 0116–0121)** — all five units shipped and gated, the deploy config
  live-verified from the built bundle (the assessment's §11 item 2 is marked done in
  place, except the repo split, which ADR 0116 records out of scope). Its residuals are
  owner-only: the license posture/copyright name (§A15) and the product NAME question
  (assessment §11 item 3). **Two initiatives are authorized and in build: the
  accessibility & real-browser hardening phase** (owner directive 2026-08-26, ADR 0122 —
  grounded, four gated units; closes OPEN-QUESTIONS §B6 and B3) **and the native
  mobile shell** (owner directive 2026-08-25, ADR 0110) — grounded, acceptance criteria in
  `reference/mobile-ux-acceptance-criteria-2026-08-25.md`, each phase a committed, gated,
  desktop-safe unit; the hard rule for every mobile unit: **desktop is untouched** (touch
  behind `pointer: coarse`, layout behind a width breakpoint), and every new mobile surface
  cites a precedent. Everything ELSE below is shipped history — Phases 0–5, N1–N8, N9,
  N10, the de-personalization pass and the finishing batches through P13 — and a NEW,
  non-mobile phase still needs the owner to adopt it first (ADR 0006).
- **What remains is owner decisions and named polish, tracked in
  [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md)** (raise §A items early in a session, not at
  the end): the P7 rundown view's placement; the Shelf→Panel rename (blocked, §A11); the
  P9 seed shape; native-speaker verification of every first-pass Arabic string (flagged
  in the vocab files themselves); and the RhythmTab placement follow-up (grounded,
  buildable). The Feature Register ([`FEATURE-REGISTER.md`](FEATURE-REGISTER.md)) still
  sequences its own rows — no `FR-U###` row moves until its phase ships.
- **Standing prohibitions that outlive any phase** — each owned by its ADR, details there
  and in `CLAUDE.md`'s working rules: no autosave (0011); packs/formats stay data (0002);
  no scores or verdicts (0004); one word one thing (0039); one pattern one implementation
  (0046); every writer-facing surface cites a real precedent (0046 addendum); visuals are
  static template frames, never files (0025 + owner directive); the studio ends at Hand
  off — pre-production only (owner directive); craft/AI stay pull-only and post-hoc.

## Recent units (the window — full records in their ADRs)

**2026-08-26 — A11Y-HARDENING UNIT 3 SHIPPED: THE LOGICAL-CSS LAW (ADR 0125), gate
green.** Third of the four units (ADR 0122). Stylelint's own built-in
`property-layout-mappings` (added `17.8.0`, already inside the pinned `^17.14.1` — no
plugin, config-only) joins `stylelint.config.mjs`, grounded in a real, dated precedent
(Mozilla Bugzilla 1956526, fixed in Firefox 146). `ignoreProperties` scopes out the
size/axis family (`width`/`height`/`overflow-x`/`overflow-y`/their min-max) — these have
no inline start/end polarity, so they vary only under a vertical writing mode this studio
never ships, never under RTL/LTR. The two sibling rules (`unit-layout-mappings`,
`value-keyword-layout-mappings`) were run against the tree and left OFF on their own
findings: every hit was a viewport unit (`vw`/`vh`/`dvh`) or `resize: vertical` — the
identical writing-mode-not-direction reasoning, zero genuinely RTL-relevant hits (no
physical `text-align`/`float`/`clear`). Of 36 raw violations, 35 were silenced by the
scoping (confirmed no-RTL-implication by direct read) and exactly ONE was genuinely
physical: `tension.css`'s exposure-lane `left: var(--exposure-left, 0%)`, already
commented as deliberately physical (a timeline's time axis, not prose) — now carries a
per-site `stylelint-disable-next-line` with that reason, ADR 0046's pattern. Zero
conversions needed — the tree's own ~330-logical-uses discipline left no genuine
physical-with-a-safe-swap stragglers once size/axis was scoped out. Orchestrator
real-browser evidence (chromium, built bundle): a long Arabic project title's ellipsis
truncation falls on the correct logical end through the existing `<Bidi>` primitive alone
— the risk class the grounding named is confirmed handled, no fix needed. Closes
OPEN-QUESTIONS §B6's second bullet for the RTL/logical class. Studio tests unchanged at
1740 (CSS + one comment only). Full record: ADR 0125.

**2026-08-26 — A11Y-HARDENING UNIT 1 ADDENDUM: THE VERIFIED VIOLATIONS, FIXED
(ADR 0123 addendum), gate green.** A dedicated max-effort verification pass
adversarially re-checked every named override and dry-run finding unit 1 shipped
(hand-computed WCAG luminance, `axe-core@4.13` source reading, jsdom reproductions,
real upstream issues) — this lands the real half. Fixed: Paper's `--w-ink-faint`
(`#6D685F`→`#6B665D`, WCAG 1.4.3 — `colorContrast.test.ts` now computes the three
`color-mix(in oklab, …)` tint backgrounds too, the gap that let it ship; one new real
Ink gap the extension surfaced, `--w-status-warn-tint` at 4.48:1, named and left for
the look-pass rather than fixed outside this pass's authorised scope); the
`.new-start__primary:hover` translucent wash (composited to a real ~3.9:1, now an
opaque oklab mix computed to 4.53:1); the command palette's empty listbox (the APG
combobox collapse — `aria-expanded` is now real, the empty note moved outside the now-
`hidden` listbox, the pending-verification override deleted); `StudioWindow`/
`MobileMenu`'s dialog headers (`<header>`→`<div>` — ARIA-in-HTML: a header computes
`banner` regardless of `role="dialog"`); the H1 convention (seven project views
promoted `h2`→`h1`, their own internal trees promoted one level to match, the
manuscript gained a screen-reader-only `h1`); `ProjectRow.tsx`'s heading-order skip
(`h3`→`h2`, unit 1's own override deleted); `ContextMenu.tsx`'s five focus sites now
`scrollIntoView` (ADR 0096 parity, one shared helper). Declined and cited rather than
gated: `scrollable-region-focusable` (upstream-acknowledged, dequelabs/axe-core#4914/
#4830 — recorded as unit 4's per-scan `disableRules`); the menu bar's own landmark
role (APG application-menubar precedent + VS Code's `role="none"`). Studio tests
unchanged at 1740 (fixes and deleted overrides, no new surface). Full record: ADR
0123's own addendum section.

**2026-08-26 — A11Y-HARDENING UNIT 2 SHIPPED: THE SHARED FOCUS TRAP (ADR 0124), gate
green.** Second of the four units (ADR 0122). Live-browser recon (chromium, the built
bundle) had already reproduced the gap the grounding spec found by reading code: with
the command palette open, two Tabs walked focus `input → the listbox's own
browser-assigned scrollable-region stop → <body>`, clean out of the open
`aria-modal="true"` dialog; MobileMenu's Escape closed its sheet but left focus on
`<body>` instead of the "Menu" trigger. `StudioWindow`'s own Tab/Shift+Tab wrap
(correct since N6) is now `shared/useFocusTrap.ts`, a small extracted hook —
`StudioWindow` adopts it as a pure refactor (its own tests unchanged, still green);
`CommandPalette` adopts it on its panel div; `MobileMenu` adopts it on its sheet AND
gained focus-return-on-close for the first time (Escape, Close button, and running a
command all now restore focus to the trigger). `patterns.test.ts` gained a
`keyComparisons` node shape and a `'a focus trap'` row (`event.key === 'Tab'` is the
signature, matching the style row's `visibility:'hidden'` precedent) — proved by
breaking it: a probe file hand-writing the same comparison failed the build naming the
exact file/line/home, then was removed. `inert` stays a named, NOT-taken stronger
option (blocks mouse/AT navigation too, not just Tab), open to owner override. Studio
tests 1734 → 1740. Full record: ADR 0124.

**2026-08-26 — A11Y-HARDENING UNIT 1 SHIPPED: RUNTIME AXE IN THE PER-COMMIT GATE
(ADR 0123), gate green.** First of the four units (ADR 0122). A shared
`apps/studio/src/testA11y.ts` calls `axe-core` directly (no `jest-axe`/`vitest-axe`
wrapper — the researched call, `runtime-a11y-testing.md`), with a readable per-violation
failure message and calls serialized against axe's own "already running" constraint.
Four jsdom-appropriate rules disabled by default, each cited to its source
(`color-contrast`, `region`, `landmark-one-main`, `page-has-heading-one`). Wired into
`StudioWindow`, `CommandPalette` (renamed `.test.ts` → `.test.tsx`, its first real
render), `MobileMenu`, `MenuBar` (bar + drop + flyout), a **new**
`pages/editor/ContextMenu.test.tsx` (the one dialog/menu surface with no test file at
all before this), the full editor page and library page via existing integration tests,
and the Deliverables/Preview/Hand-off surfaces. One real, new finding —
`LibraryPage.tsx`'s `<h1>` to `ProjectRow.tsx`'s `<h3>`, a heading skip — left for the
phase's look-pass behind a named, dated override rather than fixed blind. Teleprompter
deferred to unit 4 (no component-render test file exists to extend). Studio tests
1720 → 1734. Full record: ADR 0123.

**2026-08-26 — A11Y-HARDENING PHASE ADOPTED + GROUNDED (ADR 0122), docs-only, gate
green.** Owner directive (session goal): close ADR 0046's three named runtime gaps
(OPEN-QUESTIONS §B6) and run the first REAL cross-browser acceptance — the studio's own
harness is blind ~20 ways (HANDOFF constraint 7). ONE batched grounding pass produced
three corpus entries + one extension (runtime axe testing · cross-browser E2E drivers ·
RTL-chrome hardening/logical CSS · the APG dialog contract) and the binding spec
`reference/a11y-hardening-grounding-2026-08-26.md`. Four units follow (ADRs 0123–0126):
runtime axe in the gate, the shared focus trap (CommandPalette and MobileMenu claim
`aria-modal` without one — the spec's confirmed inconsistency), the logical-CSS stylelint
rule (built into the pinned stylelint — config-only), and the Playwright three-engine
acceptance (closes B3's real-Enter question). An orchestrator dry run already sized the
violation landscape (small: one contrast token, landmark structure, one
scrollable-menu question). Full record: ADR 0122.

**2026-08-26 — LAUNCH-HYGIENE PHASE COMPLETE (ADRs 0116–0121), docs-only, gate green.**
The orchestrator's closing pass over the five shipped units. What an evaluator now sees
first: an explicit LICENSE (all rights reserved, fonts' OFL carve-out named), the four
font families' verbatim license texts shipping in the bundle, a tracked set without the
~98 MB of Playwright junk, a root README that describes THIS product (legacy README
preserved verbatim at `app/README.md`), a deploy config a static host applies as-is
(live-verified: built bundle renders, SW activated and controlling), and Dependabot
ready for the day the repo is hosted, with a clean audit. Guards added: `licensing.test.ts`
(+11) and `deployConfig.test.ts` (+2). The assessment's §11 item 2 marked done in place
(repo split excepted, out of scope by ADR 0116). Owner-only residuals: §A15 (license
override + copyright name) and the NAME (assessment §11 item 3). Records: this entry, the
roadmap flip (section archived verbatim), and the six ADRs.

**2026-08-26 — LAUNCH-HYGIENE UNIT 5 SHIPPED: DEPENDENCY-UPDATE HYGIENE (ADR 0121), gate
green.** Fifth and last of the five units (ADR 0116); the orchestrator's closing pass
follows. `.github/dependabot.yml` — npm ecosystem over `/`, `/apps/*`, `/packages/*`
(Dependabot reads `pnpm-lock.yaml`; `directories` globs hand-mirror the workspace),
weekly, `@katib/*` grouped into one PR, plus the `github-actions` ecosystem. No Renovate
(corpus comparison: higher setup cost at this scale). Fresh `pnpm audit` AND
`pnpm audit --prod`: **"No known vulnerabilities found"** — nothing accepted or ignored.
Honest caveat in the ADR: the repo is local-only, so the config is DORMANT-BUT-READY —
it starts working the moment the repo is pushed, and claims nothing before that. No
guard (a dormant YAML has nothing to verify). Full record: ADR 0121.

**2026-08-26 — LAUNCH-HYGIENE UNIT 4 SHIPPED: THE STATIC-HOST DEPLOY CONFIG
(ADR 0120), gate green + live-verified.** Fourth of the five units (ADR 0116).
`apps/studio/public/_headers` + `_redirects` — the host-agnostic pair Netlify and
Cloudflare Pages both read, transcribed comment-free from vite-plugin-pwa's own deploy
docs: `sw.js`/`index.html` never long-cached (a stale SW wedges updates), hashed
`assets/*` immutable, the manifest's content type, and the one-line SPA fallback (shipped
unconditionally by every official example, router or not). No `vercel.json` (no host
chosen), no `vite.config.ts` change (ADRs 0113/0115 own it). Verified live from the BUILT
output: app renders, SW registered → activated → CONTROLLING the page, both files served
beside the bundle. Guard: `deployConfig.test.ts` (+2). Studio tests 1718 → 1720. Full
record: ADR 0120.

**2026-08-26 — LAUNCH-HYGIENE UNIT 3 SHIPPED: THE ROOT README DESCRIBES THE PRODUCT THAT
LIVES HERE (ADR 0119), gate green.** Third of the five units (ADR 0116). The legacy Deewan
Web README moved VERBATIM to `app/README.md` (`git mv`, history follows); the root
`README.md` is now the studio's own — transcribed from the five-repo survey's common core
(one-line what-it-is, run/build, the full gate stated honestly, a layout table naming the
legacy tree for what it is, the records map, tldraw's "contributions not currently
accepted", and an explicit License section — the survey found exactly the
non-default-license repos give License its own section). No screenshot (owner's to stage);
no second `apps/studio` README (root IS the studio's — drift risk, open to override on a
repo split). Full record: ADR 0119.

**2026-08-26 — LAUNCH-HYGIENE UNIT 2 SHIPPED: THE COMMITTED PLAYWRIGHT JUNK UNTRACKED
(ADR 0118), gate green.** Second of the five units (ADR 0116). `git rm -r --cached` on
`app/e2e/.report` + `app/e2e/.results` (~98 MB, 64 files — the legacy app's Playwright
report/traces, tracked by accident; the sibling `test-results`/`playwright-report` pair
was already ignored) plus the two matching `.gitignore` lines, one commit so a test run
cannot re-add them. Files stay on disk; the root recovery zips were already untracked.
Honest caveat, recorded in the ADR: history still holds the old blobs — a rewrite
(`git filter-repo`) is out of scope with the repo split. Full record: ADR 0118.

**2026-08-26 — LAUNCH-HYGIENE UNIT 1 SHIPPED: THE LICENSE, STATED, AND THE FONTS' OWN
LICENSES SHIPPED (ADR 0117), gate green.** First of the five units (ADR 0116). An explicit
"All Rights Reserved" `LICENSE` at root (the choosealicense.com-recommended upgrade from
silent default copyright; copyright line open to owner override) with a carve-out naming
the fonts' own licensing; `"license": "UNLICENSED"` (npm's own no-rights value) in the
five workspace manifests; and `apps/studio/public/fonts/LICENSES/` — the four families'
verbatim upstream OFL texts (md5-verified against the fetched sources), shipping into
`dist/` beside the woff2 files so the deployed bundle is compliant too. The
source-available group (BUSL/SSPL/Elastic) was surveyed and refuted as the fit — it
grants rights the studio doesn't. Guard: `licensing.test.ts` (+11) — including "no woff2
outside a licensed family", the seam a fifth font must pass through. Studio tests
1707 → 1718; core unchanged. Full record: ADR 0117.

**2026-08-26 — LAUNCH-HYGIENE PHASE ADOPTED + GROUNDED (ADR 0116), docs-only, gate
green.** Owner directive (session goal): make the repository survive a first diligence
glance — the assessment's §11 item 2, answering §8 items 5 and 6. ONE batched grounding
pass (per CLAUDE.md) produced five corpus entries (source-available licensing · OFL font
compliance · static hosting for a Vite PWA · repo hygiene and README shape ·
dependency-update hygiene) and the binding build spec
`reference/launch-hygiene-grounding-2026-08-26.md`. Five units follow, each gated and
committed with its own ADR (0117–0121): license + font-license texts, untracking the
~98 MB of Playwright junk in `app/e2e/.report`/`.results`, the root README (corrected in
scope by ADR 0116 — the grounding spec's "root README out of scope" line was a
misreading), `_headers`/`_redirects` deploy config, and Dependabot. Repo metadata only;
no product behavior changes; the PWA build config stays untouched (ADRs 0113/0115 own
it). Full record: ADR 0116.

**Before this window:** DATA-SAFETY PHASE COMPLETE + LIVE-VERIFIED (ADRs 0111–0115) ·
DATA-SAFETY UNITS 1–4 (ADRs 0112–0115) · MOBILE EDITING PHASE 6a (ADR 0110) ·
MOBILE SHELL PHASES 4a · 5 · 7 (ADR 0110) · MOBILE SHELL PHASES 1–3 (ADR 0110) ·
NATIVE MOBILE SHELL ADOPTED + GROUNDED (ADR 0110) ·
DATA-SAFETY PHASE ADOPTED + GROUNDED (ADR 0111) ·
.KTB EXPORT/IMPORT FIXED AT THE RULE (ADR 0012 addendum) ·
PREVIEW SHOT CUTS ARE PER-PASSAGE (ADR 0076 addendum) · THE `▸` → `>` PATH-SEPARATOR
SWEEP (ADR 0108) · BILINGUAL ARABIC HAND-OFF FILENAMES (ADR 0107) — and everything
older, in
[`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) verbatim.

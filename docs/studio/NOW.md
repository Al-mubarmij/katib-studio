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
  (assessment §11 item 3). **The accessibility & real-browser hardening phase is
  COMPLETE (2026-08-26, ADRs 0122–0126)** — all four units shipped and gated, the
  three-engine suite green (60 passing), OPEN-QUESTIONS §B6 and B3 closed; its honest
  residuals: B12 (Firefox Arabic-typing scatter, upstream-suspected), the deliberately
  open tree/menu/dialog/live-region canonicalization rows (ADR 0046's own reasoning),
  and the standing human look-pass (a real VoiceOver/NVDA session, a real visual RTL
  read) that no automated layer replaces. **One initiative remains authorized and in
  build: the native mobile shell** (owner directive 2026-08-25, ADR 0110) — grounded, acceptance criteria in
  `reference/mobile-ux-acceptance-criteria-2026-08-25.md`, each phase a committed, gated,
  desktop-safe unit; the hard rule for every mobile unit: **desktop is untouched** (touch
  behind `pointer: coarse`, layout behind a width breakpoint), and every new mobile surface
  cites a precedent. **A second initiative is adopted and in build: the performance &
  resilience phase** (owner directive 2026-08-26, ADR 0127) — grounded, binding spec
  `reference/perf-resilience-grounding-2026-08-26.md`, four units (error resilience ·
  bundle budget · code-splitting + loading · large-project measurement), each a
  committed, gated unit. **Unit 1, error resilience, is SHIPPED (ADR 0128)** — the
  top-level boundary, the project-save quota gap, and the Hand-off export gap; three
  more units remain. Everything ELSE below is shipped history — Phases 0–5, N1–N8, N9,
  N10, the de-personalization pass and the finishing batches through P13 — and a NEW
  phase beyond these two still needs the owner to adopt it first (ADR 0006).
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

**2026-08-26 — PERFORMANCE & RESILIENCE UNIT 2 SHIPPED: THE BUNDLE BUDGET IN THE GATE
(ADR 0129), gate green.** Second of the four units (ADR 0127), built by the
orchestrator. `size-limit` + `@size-limit/file` (v13, the corpus entry's
registry-checked winner over bundlewatch) as its own gate step — `pnpm --filter
@katib/studio run size`, wired into CLAUDE.md's gate sequence right after `build`
(vitest never builds, so a budget can never live inside `test`; spec §1.4). Three
gzip budgets in `apps/studio/.size-limit.json`, measure-then-gate at ~10% over the
at-adoption sizes: entry JS 380 kB (measured 346.31), all JS summed 400 kB (348.66),
CSS 30 kB (27.06). Proved by breaking: a 300 kB entry limit exits 1, restored exits 0
(ADR 0046's practice). Landed BEFORE the split (ADR 0130) so the split's effect is
provable by the gate; that unit re-tightens the entry limit from its own measured
after. No writer-facing change; studio tests unchanged at 1751. Full record: ADR 0129.

**2026-08-26 — PERFORMANCE & RESILIENCE UNIT 1 SHIPPED: ERROR RESILIENCE (ADR 0128),
gate green.** First of the phase's four units (ADR 0127). `StudioErrorBoundary.tsx` —
the hand-rolled Excalidraw/tldraw-convergent class boundary, wrapping `main.tsx`
OUTSIDE every provider (the fallback must not depend on the thing that may have
crashed); its own honest fallback (reload + "your last save is safe, and the studio
will offer to restore anything typed since" — true under ADR 0011 + `crashBackup.ts`)
deliberately does NOT copy Excalidraw's "clear local data" hatch (OPEN-QUESTIONS §A16,
owner question). The audit re-verified the spec's own async-save diagnosis rather than
building blind: `indexeddbRepo.ts`'s `save()` propagates fine to its callers, which
already catch — the REAL gap was `writeProject` (the project-save path) being
quota-blind while the document-save path already wasn't; fixed by sharing one
`isQuotaExceededError`/`QUOTA_EXCEEDED_MESSAGE` between both. Tracing the same call
sites surfaced a second, genuinely uncaught path the spec did not name: the Move
action's own "Undo" button had no catch anywhere downstream of it — closed with the
same message the move itself already uses. The export/hand-off audit found Hand-off's
`run()` had no catch at all (closed, reusing the engine's own `'refused'`-outcome
shape) while `.ktb` export (ADR 0107) and the automatic backup engine (ADR 0115) were
both already correctly handled — confirmed, not redone. Studio tests 1740 → 1751
(+11). Full record: ADR 0128.

**2026-08-26 — PERFORMANCE & RESILIENCE PHASE ADOPTED + GROUNDED (ADR 0127), docs-only,
gate green.** Owner directive (session goal): lift the assessment's §8.13 ceiling (one
1,150.54 kB JS chunk, no code-splitting, no error boundary anywhere) and make the studio
degrade honestly under a big project, a failed export, or storage pressure. ONE batched
grounding pass produced three corpus entries (code-splitting/bundle budgets · editor
large-document performance · error boundaries/recovery UI) and the binding spec
`reference/perf-resilience-grounding-2026-08-26.md`. The orchestrator's own baseline is
in the ADR: bundle composition attributed by sourcemap (editor+ProseMirror+editor-only
core ≈ half the bundle; the first screen is always the library), first-load usable
810 ms plain / 2,489 ms Fast-3G-class throttled. Four units follow (ADRs 0128–0131):
the top-level error boundary (Excalidraw/tldraw's convergent hand-rolled pattern) +
the `indexeddbRepo.save()` gap; `size-limit` as its own gate step BEFORE the split so
the split is provable; `React.lazy` at the `studio.view` seam + lazy `HelpWindow` +
`vite:preloadError` recovery through the existing notice; then measure-first
large-project performance (fix only measured costs). Full record: ADR 0127.

**2026-08-26 — A11Y-HARDENING PHASE COMPLETE (ADRs 0122–0126), closing pass, gate
green.** The orchestrator's closing pass over the four shipped units. What holds now:
runtime axe INSIDE the per-commit gate (jsdom, every surface family) with the
real-browser AxeBuilder scans in the per-phase suite; ONE focus trap (`useFocusTrap`,
guarded by its patterns row) plus the `inert` shell taken on WebKit evidence; the
logical-CSS law in the per-commit lint; and the Playwright three-engine acceptance —
60 passing — that closed B3 with a real Enter in three engines and extracted the
Hand-off ZIP with `ditto`. This pass also lifted the one parked contrast residual: Ink's
`--w-ink-faint` → `#99958E` (was 4.48:1 on the warn tint; the guard's own computed-tint
extension now proves every pair, and `KNOWN_UNFIXED_TEXT_FAILURES` is empty — the
healthy state), and added the two lens scans unit 1 had deferred. Residuals live in the
stop boundary above. Records: this entry, the roadmap flip (section archived verbatim),
ADR 0122's closing addendum.

**2026-08-26 — A11Y-HARDENING UNIT 4 SHIPPED: THE REAL-BROWSER ACCEPTANCE (ADR 0126),
gate green + the suite itself green.** Last of the four units; built by the
orchestrator. `apps/studio/e2e/` + `playwright.config.ts` — Chromium/Firefox/WebKit +
a Pixel-7 profile, `pnpm run studio:e2e`, per-phase not per-commit (ADR 0122's split).
**54 passing**: the core flow with the Hand-off ZIP really extracted by `ditto`,
full-page axe (WCAG tags, the wp0 precedent), the real keyboard walk — **OPEN-QUESTIONS
B3 CLOSED in three engines** (Enter really submits Lock draft) — PWA/SW (registers and
activates in ALL three engines) and ADR 0114's storage-honesty contract, and the Arabic
fixtures. Four real engine findings fixed: WebKit's text-fields-only Tab policy walked
straight past ADR 0124's keydown trap and out of the modal → **the `inert` shell**
(0124's recorded alternative, now taken); the close-restore then raced the un-inert
(Chromium forgives focusing inert, Firefox/WebKit refuse) → rAF-deferred; two
`<summary>` disclosures wore the browser's 1px default ring → the house 2px ring. One
finding recorded, not patched blind: **Firefox scatters per-key Arabic-with-spaces in
the canvas** (isolated with positive controls; plain inputs/Chromium/WebKit clean) —
NEW row B12, `test.fixme` self-flags. Studio tests stay 1740 (two focus-return tests now flush the deferred frame; the new coverage lives in the e2e suite). Full record: ADR 0126.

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

**Before this window:** A11Y-HARDENING PHASE ADOPTED + GROUNDED (ADR 0122) ·
LAUNCH-HYGIENE PHASE COMPLETE (ADRs 0116–0121) ·
LAUNCH-HYGIENE UNITS 1–5 (ADRs 0117–0121) · DATA-SAFETY PHASE COMPLETE + LIVE-VERIFIED (ADRs 0111–0115) ·
DATA-SAFETY UNITS 1–4 (ADRs 0112–0115) · MOBILE EDITING PHASE 6a (ADR 0110) ·
MOBILE SHELL PHASES 4a · 5 · 7 (ADR 0110) · MOBILE SHELL PHASES 1–3 (ADR 0110) ·
NATIVE MOBILE SHELL ADOPTED + GROUNDED (ADR 0110) ·
DATA-SAFETY PHASE ADOPTED + GROUNDED (ADR 0111) ·
.KTB EXPORT/IMPORT FIXED AT THE RULE (ADR 0012 addendum) ·
PREVIEW SHOT CUTS ARE PER-PASSAGE (ADR 0076 addendum) · THE `▸` → `>` PATH-SEPARATOR
SWEEP (ADR 0108) · BILINGUAL ARABIC HAND-OFF FILENAMES (ADR 0107) — and everything
older, in
[`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) verbatim.

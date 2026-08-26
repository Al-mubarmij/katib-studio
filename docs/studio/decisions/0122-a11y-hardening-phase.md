# ADR 0122 — The accessibility & real-browser hardening phase, adopted and grounded

- **Status:** Accepted
- **Date:** 2026-08-26
- **Authority:** owner directive (session goal, 2026-08-26): close the runtime-accessibility
  gap OPEN-QUESTIONS §B6 names and do a real cross-browser pass — one phase, no drift into
  performance or product work. Decisions in this phase are taken from research and recorded
  with "open to owner override," per the directive itself.
- **Grounding:** ONE batched research pass (per CLAUDE.md's ground-a-whole-phase rule),
  persisted as the binding build spec
  [`reference/a11y-hardening-grounding-2026-08-26.md`](../reference/a11y-hardening-grounding-2026-08-26.md)
  and four corpus entries/extensions (all checked 2026-08-26):
  [`research/runtime-a11y-testing.md`](../research/runtime-a11y-testing.md),
  [`research/cross-browser-e2e-drivers.md`](../research/cross-browser-e2e-drivers.md),
  [`research/rtl-chrome-hardening-and-logical-css.md`](../research/rtl-chrome-hardening-and-logical-css.md),
  and the dated 2026-08-26 extension of
  [`research/keyboard-and-popover-contracts.md`](../research/keyboard-and-popover-contracts.md).

## Why this phase

ADR 0046 gave the studio source-level accessibility guards (jsx-a11y at `strict`, the
pattern table) and named its own three gaps honestly: **no runtime accessibility testing**
(nothing can see a computed contrast, a real focus order, or a live region firing), **no
CSS accessibility linting**, and no guard rows for the dialog/menu/live-region patterns.
Those gaps sat recorded in OPEN-QUESTIONS §B6. Separately, the studio's own browser
harness is blind ~20 ways (HANDOFF constraint 7) — real Enter keys, timing, focus landing
— so several behaviors have never been verified anywhere but jsdom or the blind pane;
OPEN-QUESTIONS B3 ("press Enter in Lock draft on a real keyboard, once") is the smallest
named example. This phase closes the runtime gap and does the first real-driver
cross-browser acceptance.

## The four units, in build order

Each is self-contained, gated, and committed with its own ADR:

1. **Runtime axe in the per-commit gate (ADR 0123).** Direct `axe.run()` (no wrapper —
   the researched call: vitest-axe has had no release in 12 months; jest-axe's matcher is
   a convenience over the same call) via a shared `testA11y.ts` helper with the
   jsdom-appropriate rule exceptions in ONE place, applied across the dialog/menu/surface
   inventory the spec carries; every real violation fixed. Runs inside the existing
   `studio test` gate step.
2. **Keyboard & focus (ADR 0124).** Extract `StudioWindow`'s already-correct Tab trap
   into a shared `useFocusTrap`, apply it to the two surfaces that claim
   `aria-modal="true"` without it (`CommandPalette`, `MobileMenu` — the spec's confirmed
   inconsistency), guard the pattern with a `patterns.test.ts` row. The stronger `inert`
   alternative is recorded in the spec as a named option, not taken here (smallest
   correct change first; open to owner override).
3. **RTL/bidi hardening (ADR 0125).** Stylelint's own built-in `property-layout-mappings`
   rule (in the already-pinned stylelint 17.14.1 — verified in `node_modules`, config-only)
   joins the CSS law; the bidi-isolation audit found chrome coverage already broad
   (a genuine no-gap result); the residual risk class (ellipsis truncation with a long
   Arabic title) is spot-checked for real.
4. **Cross-browser real-driver acceptance (ADR 0126).** A Playwright three-engine harness
   for the studio (`chromium`/`firefox`/`webkit`; the honesty caveat stands — Playwright's
   WebKit is Apple's engine, not the Safari app), running: the core flow (new project →
   script → Hand off packet, with the real ZIP opened and an Arabic filename decoded),
   full-page `AxeBuilder` scans, a real keyboard walk (closing B3's implicit-submit
   question), the PWA/service-worker assertions (Chromium-only, per Playwright's own
   documented limit), and `navigator.storage.persist()` per-engine with the Firefox
   prompt gap stated, never faked.

## The gate split, decided from research

The per-commit gate stays fast and browser-free: jsdom axe calls run inside `studio test`,
the logical-CSS rule inside `lint`. The full Playwright suite is a **per-phase /
pre-release pass** behind its own script, never added to the per-commit chain — the
researched precedent (Excalidraw's PR-triggered Playwright+axe run, adapted to this
local-only repo the same "dormant-but-ready" way ADR 0121 adapted Dependabot) and this
repo's own rule ("a guard slow enough to resent is a guard someone eventually switches
off"). Open to owner override.

## The orchestrator's own real-browser dry run (2026-08-26, evidence for unit 1)

Before adoption, a read-only `@axe-core/playwright` scan of the BUILT bundle (chromium,
served from `dist/`) walked library → editor → File menu → command palette → Preferences
→ Hand off. The complete found set — small, consistent with the source-level discipline
holding:

- `color-contrast` (serious): `.new-start__caption` on the library's new-project card.
- `region` (moderate): `.ed-menubar` and the portalled menu drops sit outside any landmark.
- `scrollable-region-focusable` (serious): the scrollable File-menu drop (ADR 0096's
  `overflow-y: auto`) — needs adversarial verification against the APG menu pattern
  (arrow-key roving focus scrolls it) before it is called a defect.
- `landmark-no-duplicate-banner` / `landmark-unique` (moderate): Preferences' window
  header computes as a second top-level banner.
- `landmark-banner-is-top-level` + `page-has-heading-one` (moderate): the Hand off
  surface's `header.pb-head`, and no `h1` on that surface.

Unit 1 fixes what survives verification; each fix transcribes a precedent, none invents.

## Honest limits

Deque's own coverage figures: axe automates ~57% of issues by volume, and **0%** of Focus
Order, Focus Visible, and Non-text Contrast — which is exactly why units 2 and 4 exist.
A green gate plus a green E2E pass still does not prove WCAG conformance; a real
VoiceOver/NVDA session and a real visual RTL read remain load-bearing and owner-scheduled.
And the WebKit engine is not the Safari app: a `safaridriver` pass needs sudo enablement
and stays out of scope, stated rather than implied covered.

## Consequences

- OPEN-QUESTIONS §B6 will be closed by units 1–3; B3 by unit 4's real-keyboard walk.
- No `FR-U###` row moves: guards and verification are not capabilities (ADR 0046's own
  reasoning).
- No product behavior changes except where a verified violation requires one; each such
  change is recorded in its unit's ADR.

## Addendum — 2026-08-26: phase complete

All four units shipped the same day, each its own gated commit: ADR 0123 (+ its
verified-violations addendum), ADR 0124 (+ its `inert` addendum), ADR 0125, ADR 0126.
The closing pass lifted the last parked residual — Ink's `--w-ink-faint` failed 4.5:1 by
two hundredths on the warn tint once the guard learned to compute tints; `#99958E` clears
every Ink surface and tint, and the known-unfixed set is empty again — and added the two
lens scans unit 1 deferred (Preview and Teleprompter, axe-clean in all three engines).
Final suite state: 60 passed, 1 deliberate skip (B12's self-flagging fixme).

What this phase deliberately did NOT claim: WCAG conformance (axe automates ~57% of
issues by volume and 0% of focus order/visibility — units 2/4 covered those by hand once,
not continuously); Safari-the-app coverage (WebKit engine only); a screen-reader
session (VoiceOver/NVDA remain the owner-scheduled human pass); and B12's fix (upstream-
suspected, recorded with its isolation matrix rather than patched by invention).

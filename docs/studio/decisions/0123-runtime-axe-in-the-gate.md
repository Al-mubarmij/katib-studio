# 0123 — Runtime axe joins the per-commit gate

**Status:** Accepted (2026-08-26). Unit 1 of the accessibility & real-browser hardening
phase (ADR 0122). Grounded by
[`../research/runtime-a11y-testing.md`](../research/runtime-a11y-testing.md); build spec
[`../reference/a11y-hardening-grounding-2026-08-26.md`](../reference/a11y-hardening-grounding-2026-08-26.md)
§"Work item 1".

## Context

ADR 0046 gave the studio source-level accessibility linting (jsx-a11y at `strict`) and
named its own gap honestly: nothing could see a computed contrast, a real focus order,
or whether a rendered dialog/menu/listbox actually carries the ARIA shape it claims.
`jest-axe`/`vitest-axe` were both ruled out by the research: `vitest-axe` has had no npm
release in the twelve months before the 2026-08-26 check, and `jest-axe`'s own matcher is
a thin `expect.extend` over the exact call `axe-core` already exposes — so this unit
depends on nothing beyond `axe-core` itself, already resolved at `4.13.0` in the
workspace lockfile (pulled in transitively by `eslint-plugin-jsx-a11y`, confirmed by
`pnpm-lock.yaml` before this unit added it directly). Adding it to `apps/studio`'s own
devDependencies deduped against that same resolution — no second copy.

## Decision

1. **One shared helper, `apps/studio/src/testA11y.ts`** (sibling to `testBrowserGaps.ts`,
   same "what the test environment needs filled in" role). It exports
   `expectAxeClean(container, overrides?)`, which calls `axe.run(container, options)`
   directly — no wrapper — and throws a message naming, per violation, the impact, the
   rule id, the help text, and every flagged node's HTML, so a failure alone tells the
   builder what to fix without re-running the suite.
2. **Four rules disabled by default, in ONE place, each cited to its source:**
   - `color-contrast` — jest-axe's own README, quoted: "Color contrast checks do not
     work in JSDOM so are turned off in jest-axe." jsdom has no layout engine.
   - `region` — axe-core issue #3416: a rendered fragment (not a full document) is
     flagged for lacking a landmark it was never meant to have.
   - `landmark-one-main` / `page-has-heading-one` — axe-core issue #3359: a portalled
     dialog scanned alone reads as if it were the whole page.
   A call site needing one more rule off passes `overrides`, merged onto the default four
   — never a second copy of the list. `CommandPalette.test.tsx`'s empty-listbox case is
   the one caller that does, today (see §4).
3. **`axe.run` is serialized.** axe-core throws "Axe is already running" if a second call
   starts before the first resolves, and Vitest can interleave async `it()` bodies within
   one file. `testA11y.ts` keeps a module-level promise chain — every call queues behind
   the one before it, win or lose, so two tests can never collide.
4. **Call sites added**, each rendering the real component the way its file already
   does, scanned at a settled point:
   - `shared/StudioWindow.test.tsx` — open state.
   - `app/CommandPalette.test.tsx` (renamed from `.test.ts`, since it had never rendered
     the component before — only its pure helpers) — open with results showing, and
     open with a query matching nothing. The empty state carries an override disabling
     `aria-required-children`: the `cmdk-list` keeps `role="listbox"` with no
     `role="option"` child while it shows "No matching commands" instead — a real,
     verified finding, left for the phase's own look-pass rather than fixed here.
   - `pages/editor/MobileMenu.test.tsx` — sheet open.
   - `pages/editor/MenuBar.reachability.test.tsx` — the bar closed, a top-level drop
     open, and a submenu flyout open (scanned via `document.body`, since
     `MenuDropPortal` renders there, which is this file's whole subject).
   - `pages/editor/ContextMenu.test.tsx` — **new file**. The one dialog/menu surface the
     grounding spec confirmed had no test file at all (`contextMenus.test.ts` tests the
     registry in `app/contextMenus.ts`, a different file). A representative menu
     (action, checkable action, separator, disabled action — the same row kinds every
     real spec in `app/contextMenus.ts` mixes) is hand-written rather than imported,
     because `pages/` may not import from `app/` (ADR 0002); `MobileMenu.test.tsx` and
     `MenuBar.reachability.test.tsx` build their own fixtures for the same reason.
   - Two "big surface" integration tests, extended rather than given a second harness:
     `pages/editor/OneJobManyDocuments.integration.test.tsx` (the real `EditorPage`,
     memory repositories, scanned once a project is open) and
     `pages/library/LibraryFrontDoor.test.tsx` (the real `LibraryPage`, scanned with
     seeded project rows on screen — this file already mounted `LibraryPage` despite its
     own name).
   - Three deliverable/hand-off/preview surfaces already had a component-render test
     file, so each got one line rather than a new harness:
     `pages/editor/deliverables/DeliverablesView.test.tsx`,
     `pages/editor/PreviewLens.test.tsx`, `pages/editor/publish/PublishView.test.tsx`.
   - **Deferred to unit 4 (real-browser, ADR 0126):** `TeleprompterLens.tsx` has no
     component-render test file today (only logic tests over `teleprompterView.ts` and
     `breathMarks`) — this unit's brief is explicit that a new heavy harness is not
     built for that alone; the full-page Playwright/axe pass covers it instead.

## One real violation found, and what happened to it

Extending `LibraryFrontDoor.test.tsx` surfaced a genuine, new finding: `LibraryPage.tsx`
prints an `<h1>` ("Your projects"), and `ProjectRow.tsx` prints each project's name as an
`<h3>` — a heading skip, axe's `heading-order` rule (moderate). This is a real document-
structure question (does a project row want an intervening `<h2>` section heading, or a
plain `<h2>`?), not a one-line ARIA fix, so per this unit's own instructions it is **not**
fixed here: the call site carries a named, dated override
(`'heading-order': { enabled: false }`) with the finding written beside it, left for the
phase's verification/look pass. No other new violation fired across any call site.

## Honest limits

Deque's own **Automated Accessibility Coverage Report** (13,000+ pages, ~300,000 real
issues, cited in `runtime-a11y-testing.md` §5): axe-core catches **57.38% of issues by
volume**, but **0%** of Focus Order (2.4.3), Focus Visible (2.4.7), and Non-text Contrast
(1.4.11), and only **2.49%** of Keyboard (2.1.1). An axe-clean gate is real and worth
having — it is now permanent, inside `pnpm --filter @katib/studio test`, which the
per-commit gate already runs — but it does not touch the exact defect class unit 2 exists
to fix (dialogs claiming `aria-modal` without a real Tab trap): axe has no rule for that,
confirmed in the grounding spec. A genuine human look-pass (VoiceOver/NVDA, a real
keyboard walk) remains load-bearing after this unit, not superseded by it.

## Addendum — the verified violations, fixed (2026-08-26)

A dedicated max-effort verification pass adversarially re-checked every named override
this unit shipped and every finding its own dry run had sized (hand-computed WCAG
relative luminance, `axe-core@4.13.0` source reading, jsdom reproductions, real upstream
issues) before anything was changed — this addendum is the fix half. Each verdict below,
REAL findings fixed, everything else declined and cited rather than silently gated or
silently ignored:

**REAL, fixed:**

1. **Paper's `--w-ink-faint` contrast (WCAG 1.4.3).** `#6D685F` read as low as 4.45:1
   against `--w-status-block-tint` — a real background the token is painted on
   (`.new-start__primary`'s `.w-note` caption) that ADR 0043's own audit never checked
   (it covered the four flat surfaces only). `packages/ui/src/base.css` gains a Paper
   override, `#6B665D`, verified at a minimum 4.59:1 across all seven real backgrounds
   (page 5.14 / card 5.51 / sunken 4.75 / overlay 5.51 / accent-tint 4.61 / block-tint
   4.59 / warn-tint 4.65). `colorContrast.test.ts` now computes the three `color-mix(in
   oklab, …)` tint backgrounds itself (an Oklab implementation verified against Björn
   Ottosson's own published worked example to 6 decimal places) rather than skipping
   them — the gap that let this ship in the first place, closed at the guard, not just
   the value. **One new REAL failure this extension surfaced, left NOT fixed, on
   purpose**: Ink's own `--w-ink-faint` (`#97938C`, ADR 0043, untouched — this pass's
   brief authorised the Paper value only) reads 4.48:1 against Ink's own
   `--w-status-warn-tint` — under 4.5:1, and not one of ADR 0043's own eight fixed
   failures. Named as a dated, cited exception in `colorContrast.test.ts`
   (`KNOWN_UNFIXED_TEXT_FAILURES`) rather than dropped silently; left for the phase's
   own look-pass.
2. **The `.new-start__primary:hover` wash (found by this pass; axe cannot see a
   contrast ratio in jsdom or otherwise).** The resting background is an OPAQUE
   `color-mix(in oklab, var(--w-accent-nile) 12%, var(--w-surface-card))`
   (`--w-accent-nile-tint`); hover swapped to a TRANSLUCENT
   `color-mix(in srgb, var(--w-accent-nile) 18%, transparent)`, which composites over
   whatever sits BEHIND the button — the page, `--w-surface-page` — not over the
   button's own tint. Measured: that composites to `#E7D2C8`, where even the fixed
   `--w-ink-faint` reads only ~3.9:1. Fixed with the same mechanism the resting
   background already uses (an opaque oklab mix over `--w-surface-card`), computed
   (not guessed) to the strongest step that still clears 4.5:1: the crossover is
   ~13.3%, so 13% was chosen for headroom, verified at 4.53:1 (`#F3E2DA`) — a real
   step up from the resting 12% (`#F4E4DC`).
3. **The empty command palette listbox (`aria-required-children`, critical).** A truly
   empty `role="listbox"` is exempted by axe's own `reviewEmpty` config
   (`needsReview`, not a violation) — but `CommandPalette.tsx`'s old "No matching
   commands" text sat INSIDE the listbox, defeating that exemption outright (a text
   child with no `role="option"` is a real violation, not a reviewable maybe).
   Transcribed the APG combobox-autocomplete pattern's own collapse, corroborated by
   VS Code's Quick Open (checked directly): `aria-expanded` is now `rows.length > 0`;
   the empty note moved OUTSIDE the listbox; the listbox itself is `hidden` while
   empty (mirroring `EditorPage`'s own `.ed-centre` idiom) but stays in the DOM so
   `aria-controls` keeps resolving. The pending-verification override in
   `CommandPalette.test.tsx` is deleted; the axe call now proves the fix with axe's
   real defaults.
4. **Dialog headers computing the `banner` landmark (real by spec).** ARIA-in-HTML says
   a `<header>` computes `banner` regardless of an ancestor's `role="dialog"` — that
   suppression only applies inside `<article>`/`<aside>`/`<main>`/`<nav>`/`<section>`.
   The APG's own dialog examples use a plain div for the title bar for the same
   reason. `StudioWindow.tsx` and `MobileMenu.tsx`'s matching `<header>` are now plain
   `<div>`s, classes unchanged, zero CSS movement.
5. **The H1 convention.** Exactly one `<h1>` existed in the whole app
   (`LibraryPage`'s "Your projects"); every editor-area project view topped out at
   `h2`. Promoted each view's own `.w-page-title` to `h1`
   (`PublishView`/`PackagingView`/`BriefView`/`DeliverablesView` (both its alternate
   headers, mutually exclusive)/`ScreenNotesView`/`HandoffView`/`ProjectNodeView`),
   then promoted each view's own internal heading tree one level to match, so no level
   skips anywhere. The manuscript (`ProseCanvas.tsx`'s `<main class="ed-manuscript">`)
   had no title element at all; it now carries a screen-reader-only `<h1>` (the open
   document's title) using the shared `.w-visually-hidden` technique
   (`CharacterCount.tsx`'s own live region uses the identical mechanism, `packages/
   ui/src/base.css`), mounted as a sibling of the ProseMirror-owned `.pc-mount` host,
   never inside it. axe's own `page-has-heading-one` explicitly accepts a
   screen-reader-only heading (its CHANGELOG names this, #2065) — this is that.
   `StudioWindow`'s `h2` and `HelpWindow`'s `h3` stay: a dialog title is not a page
   h1, per the APG.
6. **`ProjectRow.tsx`'s heading-order skip (unit 1's own parked finding).** `h3` → `h2`
   (`w-subject` class unchanged, no visual change). The named override in
   `LibraryFrontDoor.test.tsx` is deleted; the axe call now proves the fix.
7. **`ContextMenu.tsx`'s missing scroll reveal (ADR 0096 parity).** `MenuBar.tsx`'s own
   `focusMenuItem` reveals a newly focused row inside its scrolling `.ed-menu-drop`
   (`max-block-size` + `overflow-y: auto`) with `scrollIntoView({ block: 'nearest' })`;
   `ContextMenu.tsx` reuses the identical CSS idiom on its five focus sites but never
   the reveal. One small local helper, `focusAndReveal`, mirrors `focusMenuItem`'s
   shape rather than five inline copies.
8. **`testA11y.ts`'s own header comment overstated its exceptions.** It read as if all
   four disabled rules were load-bearing jsdom exceptions. Verified: `region` and
   `color-contrast` are; `landmark-one-main`/`page-has-heading-one` are NOT — both
   rules' selectors resolve to `html:not(html *)` (the document root), which cannot
   match at container scope OR at `document.body` scope (this file's two real usage
   patterns), so disabling them changes nothing in practice — they stay off, kept only
   as cheap intent-documentation, and the comment now says so.

**FALSE-POSITIVE / best-practice, declined, cited rather than gated:**

- **`scrollable-region-focusable`** — real and upstream-acknowledged
  (dequelabs/axe-core#4914 reproduces the identical failure against the APG's own
  reference menu-button example — a scrolling menu whose items are roving-`tabindex`,
  not native tab stops, exactly `.ed-menu-drop`'s shape; #4830 is the maintainers' own
  "needs review" acknowledgment plus a posted `disableRules` snippet). The rule's own
  `isComboboxPopup` exemption covers the command palette (a real `role="combobox"`
  input owns it), but a `role="menu"` drop (`MenuBar.tsx`, `ContextMenu.tsx`) can never
  qualify — different APG patterns. No jsdom-side fix exists; this is recorded as the
  per-scan `disableRules(['scrollable-region-focusable'])` unit 4's real-browser e2e
  config carries, cited to #4914/#4830, rather than invented away here.
- **The menu bar's own landmark role.** `MenuBar.tsx` carries no landmark, and `region`
  (best-practice-tagged) can flag that at document/body scope. Declined: the APG's own
  Application Menubar example is a plain unlandmarked div (its separate Navigation
  Menubar example IS `<nav>`, because it is site navigation — the difference is the
  whole answer), and VS Code's title bar sets `role="none"` with its own "less chatty"
  landmark-list comment (`workbench.ts:347-354`) for the identical reason. Full
  citations: `research/keyboard-and-popover-contracts.md`'s 2026-08-26 menu-bar-
  landmark section.
- **`landmark-banner-is-top-level`'s own internal inconsistency.** Moot for this
  studio now that `StudioWindow`/`MobileMenu` no longer render a `<header>` at all
  (item 4 above), but worth recording since the verification pass found it while
  checking the rule: axe's own `getRole()` for a `<header>` nested under `role="dialog"`
  correctly returns `null` (no implicit banner role there per the ARIA-in-HTML spec
  this fix already cites) — yet the rule's own matcher still fired, because its
  `nativeScopeFilter` selects on the ELEMENT NAME (`header`) directly rather than on
  the resolved role `getRole()` already computed. Two different parts of the same rule
  disagreeing with each other is an axe-core internal inconsistency, not a real
  finding about this app — named here so a future reader does not re-litigate it.

**The e2e tag decision, recorded for unit 4 (ADR 0126).** Its gate assertion scopes to
this repo's own `AXE_TAGS` (`wcag2a`/`wcag2aa`/`wcag21a`/`wcag21aa`/`wcag22aa`) — the
exact set `app/e2e/wp0-a11y.spec.ts` already uses — which excludes the `best-practice`
tag the landmark/region family carries. The best-practice findings above were triaged
ONCE, here, with a real citation each, rather than left to fail (or be silently
disabled) in every future real-browser run.

## Consequences

- `apps/studio/src/testA11y.ts` is the one place a component test asks axe "is this
  clean?" — a future surface reuses it rather than writing a second `axe.run` call.
- 14 new test cases across 9 existing files plus one new file
  (`pages/editor/ContextMenu.test.tsx`); the full studio suite (136 files, 1734 tests)
  stayed green.
- No `FR-U###` row moves — a guard is not a capability (ADR 0046's own reasoning,
  restated in ADR 0122).
- `tools/studio-a11y-check.mjs` is untouched: it stays fast and source-only, per ADR
  0122's own gate-split decision; the new axe calls run inside `studio test`, not inside
  the PostToolUse hook.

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

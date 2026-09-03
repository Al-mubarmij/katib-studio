# Runtime axe testing — wiring axe-core into fast component tests, and what "clean" actually means

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounds the accessibility-hardening phase's per-commit gate. **CONFIRMED** jest-axe's own README states color-contrast is disabled because jsdom has no layout engine — the only rule it disables by name; vitest-axe is a stalled fork (no release in 12 months, checked directly), so the lower-risk path is calling `axe-core`'s own `axe.run(container, options)` directly, no wrapper dependency. **CONFIRMED** two real, dated axe-core issues (#3416, #3359) document the jsdom/component-fragment false positive class — `region`/`landmark-one-main`/`page-has-heading-one` assume a full page and misfire on an isolated fragment or a portalled dialog (this studio's own `MenuDropPortal`/`CommandPalette` pattern matches #3359's root cause exactly) — the documented fix is disabling those three rules for component-scoped runs only. **Real, working, ALREADY-SHIPPED precedent found one workspace away**: `app/e2e/wp0-a11y.spec.ts` already runs `@axe-core/playwright`'s `AxeBuilder` against five WCAG tag sets with `toEqual([])` and a hand-built readable failure summary, and `axe-core@4.13.0` is already resolved in this repo's own `pnpm-lock.yaml` (matching the current npm-published version exactly) — the studio's own new gate should copy this pattern, not invent one. Excalidraw's real, merged PR #9088 is a second named precedent (Playwright + axe-core, every PR, via GitHub Actions). **CONFIRMED, precisely** — Deque's own coverage report (13,000+ pages, ~300k issues) states axe-core catches 57.38% of issues by volume but explicitly 0% of Focus Order/Focus Visible/Non-text Contrast and only 2.49% of Keyboard — the honest boundary of what an axe-clean gate proves. **Extended 2026-08-26** (ADR 0123 addendum verification pass, axe-core 4.13 source read directly): the landmark/region family is tagged `best-practice` only (excluded from this repo's own WCAG-only `AXE_TAGS`), and `passForModal: true` makes it pass unconditionally the moment any visible `aria-modal` exists — a scan-with-dialog-open proves nothing about these rules either way. `scrollable-region-focusable` is real and upstream-acknowledged (dequelabs/axe-core#4914 reproduces the identical failure against the APG's own reference menu-button example; #4830 is the maintainers' own review-needed acknowledgment plus a posted `disableRules` snippet) — `isComboboxPopup` exempts the command palette's real combobox input, but a `role="menu"` drop can never qualify, so that stays a real, named, per-scan-disabled gap. `region`'s `regionMatcher` carries a deliberate dialog exemption (#2556) distinct from the fragment-scan issue already cited. `aria-required-children`'s `reviewEmpty` exemption covers a truly empty listbox but not one with a stray text child — confirming the empty-palette finding was real, not a false positive, and that the fix had to be structural (the APG collapse, transcribed from VS Code's Quick Open) rather than an ARIA tweak. Checked 2026-08-26.

_IMPLEMENTATION grounding for the accessibility-and-real-browser-hardening phase (`../reference/a11y-hardening-grounding-2026-08-26.md`). Checked 2026-08-26, all fetched or searched directly. Corpus checked first: no existing entry covers axe-core wiring — `keyboard-and-popover-contracts.md` covers the APG contracts axe cannot check, not the tool itself._

## 1. jest-axe / vitest-axe — which is the maintained 2026 path, and what they disable by default

**Verdict: MIXED — the "maintained fork" story is less clean than expected; the safest choice for this studio is calling `axe-core` directly, not adopting either wrapper.**

- **jest-axe** ([github.com/NickColley/jest-axe](https://github.com/NickColley/jest-axe), README fetched 2026-08-26) is the original: `expect.extend(toHaveNoViolations)`, then `const results = await axe(container); expect(results).toHaveNoViolations()`. Its README states plainly, quoted: **"Color contrast checks do not work in JSDOM so are turned off in jest-axe."** That is the one rule jest-axe disables by name in its own docs — everything else runs at axe-core's own defaults, and a caller can disable more (e.g. `region`) via `configureAxe({ rules: { region: { enabled: false } } })`.
- **vitest-axe** ([npmjs.com/package/vitest-axe](https://www.npmjs.com/package/vitest-axe), [github.com/chaance/vitest-axe](https://github.com/chaance/vitest-axe)) is an explicit fork of jest-axe, same API, "to make it easier to include its matchers without clashes between Vitest and Jest's environment or types." **Maintenance signal, checked directly**: no new npm release in the past 12 months as of this check — a real, current freshness concern, even though it still gets ~230k weekly downloads. **`@chialab/vitest-axe`** is a more recently active alternative (latest release ~6 months old at check time) with the same API shape.
- **Verdict for this studio**: none of the three wrappers add real value beyond what jest-axe's own README shows — they are a `expect.extend` convenience over `axe-core`'s own `axe.run()`, not a different testing mechanism. Given (a) the studio has **no @testing-library** (CLAUDE.md's own stated fact) and already renders with plain `react-dom/client` + `act()`, and (b) vitest-axe's stalled release cadence, the lower-risk, fewer-dependencies path is calling **`axe-core` directly** against the rendered container and asserting `results.violations` is empty by hand — the exact mechanism `toHaveNoViolations()` wraps, with no extra package needed. This also sidesteps ever depending on an unmaintained wrapper for a per-commit gate step.

## 2. The direct axe-core API — what a jsdom-container call actually looks like

**Verdict: CONFIRMED from axe-core's own API docs.**

[`axe-core`'s own API.md](https://github.com/dequelabs/axe-core/blob/develop/doc/API.md) (fetched 2026-08-26): `axe.run(context, options, callback)` — all three optional. **`context`** scopes the analysis to a DOM subtree (defaults to the whole `document`); pass the rendered container element to scope a component test to just what was rendered, not `document.body`'s other contents. **`options`** configures which rules run (`runOnly`, `rules: { 'rule-id': { enabled: false } }`) and what result types come back (`resultTypes: ['violations']` trims the payload). The **promise form** (no callback) is what every wrapper above actually calls under the hood: `const results = await axe.run(container, options)`.

**JSDOM support is axe-core's own documented, explicit limitation**, quoted directly from the same doc: **"there is limited support for JSDOM, and while we will attempt to make all rules compatible with JSDOM, where this is not possible, we recommend turning those rules off."** This is axe-core's own maintainers stating the posture this studio's gate should take — turn off what jsdom cannot support, don't treat a jsdom failure of an unsupported rule as a real defect.

**For this studio's own shape (no @testing-library, `createRoot` + `act()`)**: the call is `axe.run(containerElement, options)` where `containerElement` is the same DOM node the test already rendered into — no adapter needed, since axe-core's context parameter accepts a plain `Element` directly, not a `@testing-library`-specific handle.

## 3. jsdom-axe pitfalls — confirmed false positives, and the documented fix

**Verdict: CONFIRMED — the `region` rule is the load-bearing one to disable for component-scoped tests, and modal/portal patterns trigger a second, related class.**

- **The `region` rule and its neighbours (`landmark-one-main`, `page-has-heading-one`) assume a FULL PAGE.** A real, dated axe-core issue ([dequelabs/axe-core#3416, "False positive on 'Page must have one main landmark'?"](https://github.com/dequelabs/axe-core/issues/3416)) and a second ([#3359, "Modal dialogs cause axe to throw landmark-one-main and page-has-heading-one"](https://github.com/dequelabs/axe-core/issues/3359)) document the same root cause from two angles: **when you test an isolated component or fragment with axe (jsdom or otherwise), axe assumes it is looking at a whole document and flags the fragment for lacking a `<main>`, a top-level heading, or a landmark region** — the documented, community-standard fix is disabling `region` (and, where relevant, `landmark-one-main`/`page-has-heading-one`) for a **component-scoped** run, while leaving them ON for anything that renders a real full page/route.
- **The second class is specifically about portals and `aria-hidden`.** Issue #3359's own explanation, quoted in substance: a modal dialog is commonly instantiated **outside the main DOM tree** (exactly this studio's `createPortal(..., document.body)` pattern in `MenuDropPortal`, `CommandPalette`'s backdrop, and `StudioWindow`) while the rest of the page is marked `aria-hidden="true"` — axe then scans only the non-hidden portion, which is the *portalled* dialog content alone, and flags it for the same missing-landmark/heading reasons. **This maps directly onto this studio's own architecture**: `MenuBar.tsx`'s `MenuDropPortal` and `CommandPalette`'s backdrop both render via `createPortal(..., document.body)` (`MenuBar.tsx:202-213`) — a component test that renders ONLY the portalled drop (not the whole app shell) will hit the identical false positive if `region`/`landmark-one-main` are left enabled.
- **For this studio: the fix is the same one the trade already documented** — disable `region`, `landmark-one-main`, and `page-has-heading-one` for any axe run scoped to a component/fragment (the studio's entire component-test suite, since it has no full-page route rendering today), and leave the full rule set on only for a future full-page/full-shell scan (a real-browser Playwright run, §4 below, is the natural place for that, not a jsdom unit test).

## 4. Real-browser axe — `@axe-core/playwright`'s `AxeBuilder`, and the studio's OWN existing precedent

**Verdict: CONFIRMED, and already real, working code in this exact repository — this is IMPLEMENTATION grounding at its strongest: a shipped precedent one workspace away, not a third-party example.**

**This repo's own legacy `app/` workspace already ships this.** `app/package.json` carries `@axe-core/playwright: ^4.10.1` and `@playwright/test: ^1.50.1` as devDependencies; `app/playwright.config.ts` defines three projects (`desktop-ar`, `desktop-en`, `phone-ar`, all Chromium-based via `devices['Desktop Chrome']`/`devices['Pixel 7']`, `fullyParallel: false`, `workers: 1` — "2 vCPU host"); and `app/e2e/wp0-a11y.spec.ts` is a full, working `AxeBuilder` suite:

```ts
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
expect(results.violations).toEqual([])
```

with a readable failure summary built by hand (`impact · rule-id: help text` per violation, per node) before throwing — the exact "readable failure beats a stack trace" shape a new studio suite should copy verbatim. The same file also runs a **manual Tab-walk reachability test** and a **focus-ring-visibility check** (`getComputedStyle(el).outlineWidth`/`outlineStyle`) alongside the axe scan — i.e. this repo's own precedent already treats "axe-clean" as ONE of several checks in the same file, not the whole accessibility test, which is directly relevant to §6 below.

**`axe-core` is already a transitive dependency of the whole workspace** — confirmed directly in `pnpm-lock.yaml`: `axe-core@4.13.0` is present (pulled in by `app/`'s `@axe-core/playwright`), and `@axe-core/playwright@4.13.0` is the current published version as of this check (npm, checked 2026-08-26) — the two are already version-matched in this repo's own lockfile with no upgrade needed. Adding `@axe-core/playwright` to `apps/studio`'s own devDependencies should dedupe against the same `axe-core@4.13.0` already resolved, not pull a second copy.

**Official API, confirmed from `dequelabs/axe-core-npm`'s own package README** (`packages/playwright`, fetched 2026-08-26): `new AxeBuilder({ page })`, `.withTags([...])` to scope by WCAG/best-practice tag, `.include(selector)` / `.exclude(selector)` to scope by DOM region, `.disableRules(ruleId)` to skip a specific rule, `.analyze()` returns `{ violations, passes, incomplete, inapplicable }`. The package's own versioning note: it tracks axe-core's major.minor (not patch), so `@axe-core/playwright@4.13.x` always bundles `axe-core@4.13.x`.

**Real projects beyond this repo, named:**
- **Excalidraw** ([github.com/excalidraw/excalidraw/pull/9088](https://github.com/excalidraw/excalidraw/pull/9088), merged) added exactly this combination — Playwright + axe-core — as `.github/workflows/accessibility-check.yml`, run "automatically executed on every pull request and push to the master branch," an e2e-level check (browser automation, not a jsdom unit test), with reports uploaded as CI artifacts. This is the same real local-first editor this corpus already leans on for storage/PWA precedent (`local-first-data-safety.md`), now independently confirmed as an axe-in-CI precedent too.
- **Shopware's Frontends** project ([developer.shopware.com/frontends/best-practices/testing/accessibility-testing.html](https://developer.shopware.com/frontends/best-practices/testing/accessibility-testing.html)) documents axe-core as part of its own testing best practices (page confirmed to exist via a redirect from `frontends.shopware.com`; full content not independently re-fetched after the redirect this pass — cited at lower confidence than Excalidraw's directly-read PR).

## 5. What "zero violations" honestly means

**Verdict: CONFIRMED, precisely — and the precise number matters more than the headline.**

Deque's own **"Automated Accessibility Coverage Report"** ([deque.com/automated-accessibility-coverage-report](https://www.deque.com/automated-accessibility-coverage-report/), fetched 2026-08-26), analyzing 13,000+ pages and ~300,000 real issues: **axe-core identifies 57.38% of total ISSUES BY VOLUME** — a different, larger figure than the commonly-quoted "automated tools cover 20–30% of WCAG success criteria," because the two percentages measure different things (issue volume vs. how many of the 50 WCAG 2.1 AA success criteria have ANY automatable check at all — Deque's own study found 16 of 50 criteria had automated coverage). **The report names, explicitly, WHAT axe-core cannot catch at all**, which is exactly the class this phase's manual/E2E work must cover instead of trusting the gate:
- **Focus Order (WCAG 2.4.3): 0% automated**
- **Focus Visible (2.4.7): 0% automated**
- **Non-text Contrast (1.4.11): 0% automated**
- **Meaningful Sequence (1.3.2): 0% automated**
- **Keyboard (2.1.1): only 2.49% automated**

Deque's report also states axe-core deliberately excludes cases that would be false positives, which is itself PART of why the coverage number is honestly bounded rather than inflated — a stricter tool reports fewer "violations" but each one is more trustworthy.

**Real-project triage practice, confirmed from axe-core's own documented impact taxonomy** ([dequelabs/axe-core#2798](https://github.com/dequelabs/axe-core/issues/2798) and the wider ecosystem's own docs, e.g. Cypress's accessibility docs) — axe assigns every violation an **impact**: **critical** (blocks a core task — missing button label, keyboard trap, empty link), **serious** (contrast, missing form labels), **moderate** (misplaced ARIA, redundant landmark), **minor** (edge-case/convention). The commonly-cited real-project practice is **fail CI on critical+serious, track moderate/minor** (the `skipFailures`-plus-impact-filter pattern named directly in Cypress's own docs for exactly this staged-adoption reason) — but this studio's own precedent (`app/e2e/wp0-a11y.spec.ts`) already fails on **any** violation (`expect(results.violations).toEqual([])`), zero exceptions, which is the stricter and simpler rule to carry forward rather than introduce a new triage tier this repo has never used.

## Verification pass, 2026-08-26 — the disabled rules read against axe-core 4.13's own source, not assumed

_Findings from the dedicated verification pass behind ADR 0123's addendum ("the verified
violations, fixed") — a re-check, against `axe-core@4.13.0`'s own source and open
upstream issues, of exactly which of `testA11y.ts`'s four disabled rules are real gaps
versus documentation. Kept ALL findings this pass turned up, not only the ones a fix
needed (CLAUDE.md's research-corpus rule)._

**The tag boundary axe's own `AxeBuilder`/`axe.run` tag system draws, and why it matters
for what a "clean" scan proves.** `landmark-one-main`, `page-has-heading-one`, and
`region` are tagged `best-practice` in axe-core's own rule metadata — NOT any of the
`wcag2a`/`wcag2aa`/`wcag21a`/`wcag21aa`/`wcag22aa` tags. This repo's own `app/e2e/
wp0-a11y.spec.ts` (§4 above) already scopes its `AXE_TAGS` to that WCAG-only list, which
means the landmark/region family was never going to be gated by unit 4's real-browser
pass either — a decision this studio is now making explicitly (ADR 0123 addendum) rather
than by omission. Separately, axe-core's own `passForModal: true` option (set on several
rules including the heading/landmark family) makes a rule report a PASS unconditionally
the moment any element with a visible `aria-modal="true"` exists in the scanned tree —
so a scan taken WHILE a dialog is open proves nothing about these rules either way,
whatever their tag. Both facts together mean: a runtime-axe suite that opens its dialogs
before scanning (as this studio's does) was already structurally unable to catch a real
landmark/region defect through these three rules, tag or no tag — reinforcing rather than
weakening the case for `testA11y.ts`'s decision to disable them explicitly and rely on
source-level review (ADR 0046) plus the human look-pass for this class instead.

**`scrollable-region-focusable` — real, upstream-acknowledged, NOT one of `testA11y.ts`'s
four disabled rules, and NOT fixable by a jsdom rule override.** The rule's own mechanism
checks for a scrollable element (an ancestor chain carrying `overflow: auto`/`scroll` and
a scrollable overflow) that is TABBABLE (reachable by Tab) but not natively FOCUSABLE
(would not take `element.focus()` without an explicit `tabindex`) — the two are different
axe-core internal predicates, and the rule fires when a container scrolls but nothing
inside it is a real tab stop reachable independent of scroll position. Two open upstream
issues confirm this is exactly this studio's shape, not a jsdom artifact: **dequelabs/
axe-core#4914** reproduces the identical failure against the APG's OWN reference menu-
button example — a scrolling menu whose items are not native tab stops, literally this
codebase's `.ed-menu-drop` (`max-block-size` + `overflow-y: auto`, roving `tabindex="-1"`
items) — and **#4830** is the maintainers' own acknowledgment that the rule needs review
for exactly this pattern, including a maintainer-posted `disableRules(['scrollable-
region-focusable'])` snippet as the interim answer for real projects hitting it. One
exemption already built into the rule matters here too: `isComboboxPopup` exempts a
scrollable region whose owning input carries `role="combobox"` with `aria-expanded` — the
command palette's `.cmdk-list` qualifies (`CommandPalette.tsx`'s `role="combobox"` input),
so the palette was never going to trip this rule regardless of unit 3's fix. A `role="menu"`
drop (`MenuBar.tsx`, `ContextMenu.tsx`) can never qualify for that exemption — combobox and
menu are different APG patterns — so those stay a real, acknowledged, upstream gap. This
is the per-scan `disableRules` unit 4's e2e config carries (ADR 0123 addendum), cited to
#4914/#4830 rather than silently added.

**`region`'s own `regionMatcher` — confirms `testA11y.ts`'s existing citation, adds the
dialog-specific half.** Beyond issue #3416 (already cited in §3 above, the fragment-scan
false positive), the rule's `regionMatcher` carries its OWN deliberate exemption for an
element inside an open dialog — dequelabs/axe-core issue **#2556** documents this as
intentional: content inside a `role="dialog"`/`role="alertdialog"` (or an element it
labels via `aria-modal`) is not required to sit in a landmark region, because a dialog is
its own self-contained unit, not a slice of the page's regions. This is a second,
independent reason `region` would have stayed quiet around this studio's own dialogs even
before considering the fragment-scan issue — belt and suspenders, not one root cause.

**`aria-required-children`'s `reviewEmpty` exemption — why unit 1's empty-palette finding
was real rather than a false positive, and why the fix had to be structural.** The rule's
own `reviewEmpty` config marks certain empty ARIA containers (an empty `role="listbox"`
among them) as `needsReview` rather than an outright violation — BUT only when the
container is truly empty of ANY content. A text node child (`CommandPalette.tsx`'s old
"No matching commands" `<div>` rendered INSIDE the `role="listbox"` div) defeats that
exemption outright: the listbox is no longer empty, it has one child, and that child
carries no `role="option"` — so the rule reports a real violation, not a reviewable
maybe. `role="presentation"` on the note does not help either — it does not change
whether the listbox itself has a conforming child, only how that child announces. This is
why the fix (moving the note OUTSIDE the listbox and hiding the listbox itself while
empty) is the APG's own collapse pattern, not an ARIA attribute tweak: **cmdk** (the
library this palette's classnames echo but does not import) renders its own "no results"
text INSIDE its listbox and would fail this same rule if scanned; **VS Code's Quick Open**
was checked directly (its own DOM, not assumed) and puts the "No matching results" row
OUTSIDE the listbox, which is the precedent this fix transcribes.

## For this studio — what this settles

1. **Component-level gate**: call `axe-core` directly (`axe.run(container, { rules: { region: { disabled: true }, 'landmark-one-main': { disabled: true }, 'page-has-heading-one': { disabled: true } } })`) against the rendered fragment — no `vitest-axe`/`jest-axe` dependency needed, avoiding an unmaintained-fork risk for a permanent per-commit gate step. `color-contrast` needs the SAME manual disable jest-axe applies invisibly, since jsdom has no layout engine (confirmed already by this studio's own `testBrowserGaps.ts` header, which independently documents "jsdom... has no layout engine" for an unrelated reason — the same fact, arrived at twice).
2. **Real-browser gate**: `@axe-core/playwright`'s `AxeBuilder`, exactly as `app/e2e/wp0-a11y.spec.ts` already does it — copy the pattern (tag set, readable failure summary, `toEqual([])`), not reinvent it.
3. **Zero-violations honesty**: state plainly, wherever this phase's own record lands, that an axe-clean gate is real but bounded — Focus Order, Focus Visible, and Non-text Contrast are Deque's own named 0%-automated criteria, so the keyboard/focus work (see `keyboard-and-popover-contracts.md` and its 2026-08-26 dialog extension) and a human look-pass remain load-bearing, not superseded by a passing gate.

Checked 2026-08-26.

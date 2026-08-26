/**
 * THE ONE PLACE A COMPONENT TEST ASKS AXE "IS THIS CLEAN?" (ADR 0123).
 *
 * Grounded in `docs/studio/research/runtime-a11y-testing.md`: no `vitest-axe`/`jest-axe`
 * wrapper (vitest-axe has had no release in twelve months as of the 2026-08-26 check;
 * jest-axe's own matcher is a thin `expect.extend` over the exact call this file makes
 * by hand) — just `axe-core`'s own `axe.run(container, options)`, the same call every
 * wrapper delegates to, with one shared, honest set of jsdom exceptions.
 *
 * WHY FOUR RULES ARE OFF BY DEFAULT — only TWO are load-bearing; the other two are kept
 * only as cheap intent-documentation. A dedicated verification pass (2026-08-26, ADR
 * 0123 addendum) found the header used to overstate the other two as load-bearing too:
 *
 * - `color-contrast` — LOAD-BEARING. jest-axe's own README, quoted directly: "Color
 *   contrast checks do not work in JSDOM so are turned off in jest-axe." jsdom has no
 *   layout engine, so a computed contrast here is never a real one.
 * - `region` — LOAD-BEARING for the call sites that scan `document.body` at large (a
 *   portal target, e.g. `MenuBar.reachability.test.tsx`), not the rendered container:
 *   axe-core issue #3416 ("False positive on 'Page must have one main landmark'?") — axe
 *   assumes it is looking at a WHOLE PAGE, so body-scoped content outside any landmark is
 *   flagged for lacking one it was never meant to have.
 * - `landmark-one-main` / `page-has-heading-one` — NOT load-bearing, kept only as cheap
 *   documentation of intent. The verification pass found both rules' own selectors are
 *   scoped to `html:not(html *)` — the document root itself — which cannot match
 *   anything when `axe.run` is scoped to a container element (this file's usual case) or
 *   even to `document.body` (the portal-scan case above): neither one IS `html`. So
 *   disabling them changes nothing in practice at either scope this file ever runs at;
 *   they stay off, and named, so the next reader does not have to re-derive that.
 *
 * A future full-page/full-shell render (unit 4, ADR 0126) is the point at which
 * `landmark-one-main` / `page-has-heading-one` would start doing real work, at document
 * scope, and the honest boundary here would need re-drawing.
 *
 * The default list lives ONLY here. A caller that needs one more rule off for its own
 * surface passes `overrides` — never a second copy of this object, and its own call
 * site names the real, verified reason beside it (no call site needs one today; the
 * one that used to, `CommandPalette.test.tsx`'s empty-listbox case, was a real
 * violation, fixed rather than overridden — ADR 0123 addendum, 2026-08-26).
 *
 * SERIALIZED ON PURPOSE. axe-core throws "Axe is already running" if a second `axe.run`
 * starts before the first resolves — a real, documented constraint of the engine, not a
 * jsdom quirk — and Vitest can run several `it()` blocks inside one file with their
 * async bodies interleaved. Every call here queues behind the one before it, in a
 * module-level promise chain, so two tests in the same file (or, given ESM caches this
 * module once, in different files sharing a worker) can never collide.
 */
import axe from 'axe-core'

/** The shape axe-core's own `RunOptions.rules` takes: one entry per rule id. */
export type RuleOverrides = axe.RuleObject

const DEFAULT_DISABLED_RULES: axe.RuleObject = {
  'color-contrast': { enabled: false },
  region: { enabled: false },
  'landmark-one-main': { enabled: false },
  'page-has-heading-one': { enabled: false },
}

/** Every `axe.run` call anywhere in this file's importers, queued one after another. */
let queue: Promise<void> = Promise.resolve()

function runSerialized(container: Element, options: axe.RunOptions): Promise<axe.AxeResults> {
  const runNow = () => axe.run(container, options)
  // Run after whatever is ahead of us settles, win or lose — a prior test's failure
  // must not jam the queue for every test after it.
  const scheduled = queue.then(runNow, runNow)
  queue = scheduled.then(
    () => undefined,
    () => undefined,
  )
  return scheduled
}

/** One violation, formatted so the failure alone tells the builder what to fix. */
function formatViolation(violation: axe.Result): string {
  const nodes = violation.nodes
    .map((node) => `      ${node.html}`)
    .join('\n')
  return `  [${violation.impact ?? 'unknown'}] ${violation.id} — ${violation.help}\n${nodes}`
}

/**
 * Renders nothing, decides nothing — scans whatever the caller already mounted and
 * throws a readable message if axe found anything. `container` is the same DOM node the
 * test rendered into (never `document.body` at large), so the scan is scoped to what
 * that test actually put on screen.
 */
export async function expectAxeClean(
  container: Element,
  overrides: RuleOverrides = {},
): Promise<void> {
  const results = await runSerialized(container, {
    rules: { ...DEFAULT_DISABLED_RULES, ...overrides },
  })
  if (results.violations.length === 0) return
  const summary = results.violations.map(formatViolation).join('\n\n')
  throw new Error(
    `axe found ${results.violations.length} accessibility violation(s):\n\n${summary}`,
  )
}

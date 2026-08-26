/**
 * THE ONE PLACE A COMPONENT TEST ASKS AXE "IS THIS CLEAN?" (ADR 0123).
 *
 * Grounded in `docs/studio/research/runtime-a11y-testing.md`: no `vitest-axe`/`jest-axe`
 * wrapper (vitest-axe has had no release in twelve months as of the 2026-08-26 check;
 * jest-axe's own matcher is a thin `expect.extend` over the exact call this file makes
 * by hand) — just `axe-core`'s own `axe.run(container, options)`, the same call every
 * wrapper delegates to, with one shared, honest set of jsdom exceptions.
 *
 * WHY THESE FOUR RULES ARE OFF BY DEFAULT, each cited to the source that found it:
 *
 * - `color-contrast` — jest-axe's own README, quoted directly: "Color contrast checks
 *   do not work in JSDOM so are turned off in jest-axe." jsdom has no layout engine (the
 *   same fact this file's sibling, `testBrowserGaps.ts`, documents independently for an
 *   unrelated reason), so a computed contrast here is never a real one.
 * - `region` — axe-core issue #3416 ("False positive on 'Page must have one main
 *   landmark'?"): axe assumes it is looking at a WHOLE PAGE, so a rendered fragment (a
 *   single component, not a full document) is flagged for lacking a landmark it was
 *   never meant to have.
 * - `landmark-one-main` / `page-has-heading-one` — axe-core issue #3359 ("Modal dialogs
 *   cause axe to throw landmark-one-main and page-has-heading-one"): a dialog rendered
 *   through a portal (this studio's `StudioWindow`, `CommandPalette`, `MenuDropPortal`,
 *   `ContextMenu`) is scanned as if IT were the whole page, so the same false positive
 *   fires from the portal side of the same root cause.
 *
 * These four are OFF only because every call site here renders a component or a
 * fragment, never a full route — the honest boundary this project's own research
 * settled on (`runtime-a11y-testing.md` §3, §5). A future full-page/full-shell render
 * would want the complete rule set back on.
 *
 * The default list lives ONLY here. A caller that needs one more rule off for its own
 * surface passes `overrides` — never a second copy of this object; see
 * `CommandPalette.test.ts`'s empty-listbox call site for the one place that happens
 * today, with its own reason written beside it.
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

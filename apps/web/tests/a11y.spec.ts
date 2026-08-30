/**
 * Full-page axe-core scans, over every page the site actually builds — the
 * completeness spec's §2 accessibility requirement: "axe-core in CI with a
 * SITE-SPECIFIC config: full pages → landmark/heading rules stay ON."
 *
 * WHY THE PAGE LIST IS DISCOVERED, NOT WRITTEN DOWN. A hardcoded list of pages goes
 * stale in both directions: a new page silently ships unscanned, and a page that stops
 * building keeps "passing" a test that no longer runs. This walks the BUILT `dist/`
 * (the same directory `scripts/parity-gate.mjs` and `scripts/link-check.mjs` already
 * read, for the same reason both state in their own headers: what ships is what
 * matters). The page list is asserted non-empty below — a scan of zero pages must
 * fail, not pass by omission.
 *
 * WHY LANDMARK/HEADING RULES STAY ON HERE. The app's own component-level scanner,
 * apps/studio/src/testA11y.ts, disables `landmark-one-main`/`page-has-heading-one`
 * because it scans RENDERED FRAGMENTS (a dialog, a menu) out of jsdom, where those
 * rules' own selectors can never match anything (documented in that file's own
 * header, verified there 2026-08-26). This file scans real, complete, full documents
 * in a real browser — exactly the scope those rules exist for — so nothing is
 * disabled by default. The tag set below is transcribed from this repo's own shipped
 * full-page precedent, apps/studio/e2e/a11y.spec.ts (ADR 0123 addendum: WCAG tags
 * only, the best-practice family triaged once rather than gated forever).
 *
 * WHAT A GREEN RUN HERE DOES NOT PROVE. Deque's own coverage figures (cited
 * throughout this repo's a11y decisions, most recently ADR 0122's "Honest limits":
 * axe automates roughly 57% of WCAG issues by volume and 0% of Focus Order, Focus
 * Visible, and Non-text Contrast. Those three live in tests/keyboard.spec.ts instead,
 * because axe cannot see them. Neither file is a substitute for the real screen-reader
 * pass the claim ledger says is still owed (website-build-plan-2026-08-30.md Part 1).
 */
import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, relative, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const DIST = resolve(HERE, '..', 'dist')

/** WCAG 2.2 AA, cumulative through the 2.0/2.1/2.2 tag families — the exact array
 * apps/studio/e2e/a11y.spec.ts already ships and runs clean across three engines. */
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/** Every built HTML file, as paths relative to dist/ — same walk as
 * scripts/parity-gate.mjs's htmlFiles(), duplicated rather than imported: this task's
 * brief scopes new files to exactly playwright.config.ts, tests/a11y.spec.ts,
 * tests/keyboard.spec.ts and scripts/cwv-budget.mjs, so a shared helpers module is not
 * an option here. */
function htmlFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) htmlFiles(full, acc)
    else if (entry.endsWith('.html')) acc.push(relative(DIST, full))
  }
  return acc
}

/** `en/product/index.html` -> `/en/product/` (Astro's format:'directory' +
 * trailingSlash:'always', astro.config.ts). A flat file keeps its own name:
 * `404.html` -> `/404.html`. */
function urlFor(file: string): string {
  const parts = file.split(/[/\\]/)
  if (parts[parts.length - 1] === 'index.html') {
    const dir = parts.slice(0, -1).join('/')
    return dir ? `/${dir}/` : '/'
  }
  return `/${parts.join('/')}`
}

/*
 * Read defensively: Playwright's own docs do not state whether spec files are loaded
 * before or after `webServer` finishes (checked 2026-08-30, unresolved either way), so
 * this must not crash test COLLECTION if `dist/` happens not to exist yet at import
 * time. An empty list here still fails loudly, below — it just fails as a normal
 * assertion instead of an uncaught ENOENT.
 */
const files = existsSync(DIST) ? htmlFiles(DIST) : []
/*
 * sample/ is the app's OWN hand-off packet, hosted as a browsable artifact
 * (scripts/build-sample.mjs) — not a site page, and not this suite's to gate:
 * editing the artifact to pass would break "whatever the app writes is what
 * ships", and holding it here would let an app-side defect block site work.
 * Running axe over it once DID find a real app-side defect — the packet's
 * editor-handoff section numbers fail AA contrast — recorded in the launcher as
 * a located finding for an app unit, where the fix belongs (then rebuild the
 * sample). Same reasoning as parity-gate.mjs's own sample/ exemption.
 */
const pages = files.filter((file) => !file.startsWith('sample/')).map((file) => ({ file, url: urlFor(file) }))

test.describe('page discovery', () => {
  test('the build produced at least one page to scan', () => {
    expect(
      existsSync(DIST),
      `dist/ not found at ${DIST}. This suite's own webServer runs \`pnpm run build\` first — if it is missing here, the build failed upstream.`,
    ).toBe(true)
    expect(
      pages.length,
      'dist/ contains zero HTML pages. A scan of zero pages must fail, not pass by omission: either the build is broken or routing stopped emitting pages.',
    ).toBeGreaterThan(0)
  })
})

/** A readable failure: the rule, its impact, and the real node(s) it fired on — the
 * exact format apps/studio/e2e/a11y.spec.ts already uses, worth reusing rather than
 * reinventing a worse one. */
async function expectClean(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  if (results.violations.length) {
    const summary = results.violations
      .map(
        (v) =>
          `${v.impact ?? '?'} · ${v.id}: ${v.help}\n    ${v.nodes.map((n) => n.target.join(' ')).join('\n    ')}`,
      )
      .join('\n\n')
    throw new Error(`axe found ${results.violations.length} violation(s) on ${label}:\n\n${summary}`)
  }
  expect(results.violations).toEqual([])
}

for (const { file, url } of pages) {
  /*
   * The x-default root forwards while a single locale is live (ADR 0151
   * addendum 11b): its built HTML carries an instant meta refresh, so a real
   * browser leaves it before axe can finish — "Execution context was destroyed"
   * is that navigation, not a finding. The meaningful browser assertion for a
   * forwarding page IS the forward, so that is what gets tested; the moment the
   * Arabic flip removes the refresh and the chooser returns, this branch stops
   * matching and the full axe pair below applies again, mechanically. The landed
   * page is scanned by its own entry in this same loop.
   */
  const forwards = readFileSync(join(DIST, file), 'utf8').includes('http-equiv="refresh"')
  if (forwards) {
    test(`${url} forwards to the single live locale`, async ({ page }) => {
      await page.goto(url)
      await page.waitForURL('**/en/')
      expect(new URL(page.url()).pathname).toBe('/en/')
    })
    continue
  }

  test(`${url} is axe-clean (WCAG 2.2 AA, light)`, async ({ page }) => {
    // Deterministic scheme rather than trusting the runner's own OS/CI theme —
    // the site follows prefers-color-scheme alone (no manual control), and
    // "light" is what most crawlers and most first-time visitors actually see.
    await page.emulateMedia({ colorScheme: 'light' })
    const response = await page.goto(url)
    expect(response?.status(), `${url} did not resolve (build/server problem, not an a11y one)`).toBe(200)
    await expectClean(page, url)
  })

  test(`${url} is axe-clean (WCAG 2.2 AA, dark — real computed contrast)`, async ({ page }) => {
    // Not a formality: this exact codebase has shipped a real dark-mode contrast
    // failure before (ADR 0122's closing addendum — Ink's --w-ink-faint missed 4.5:1
    // by two hundredths on a tint the light-mode scan never exercised). axe's
    // color-contrast rule only catches this if a scan actually runs under the scheme
    // that produces the failing computed color.
    await page.emulateMedia({ colorScheme: 'dark' })
    const response = await page.goto(url)
    expect(response?.status(), `${url} did not resolve (build/server problem, not an a11y one)`).toBe(200)
    await expectClean(page, `${url} (dark)`)
  })
}

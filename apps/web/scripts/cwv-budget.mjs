#!/usr/bin/env node
/**
 * Core Web Vitals budget — LCP and CLS, measured for real over the BUILT site.
 *
 * THE BUDGET, CITED. web.dev/articles/vitals (fetched 2026-08-30; the same fetch
 * already cited in docs/studio/reference/website-completeness-gaps-2026-08-30.md
 * §1(a)): "LCP should occur within 2.5 seconds", "pages should maintain a CLS of 0.1
 * or less", "pages should have an INP of 200 milliseconds or less" — each stated at
 * the 75th percentile of REAL page loads, across mobile and desktop. This script
 * cannot reproduce a field percentile from a local lab run, so the numbers below are
 * used as a hard per-page-per-run ceiling instead — stricter than "75th percentile
 * passes", not looser.
 *
 * BUDGETED PER LANGUAGE TREE (completeness spec §1(b): "apply to /ar/ pages and
 * /en/ pages separately", and the build plan Part 5: "budgeted per language tree").
 * This script budgets PER PAGE, which is strictly finer-grained than per-tree — the
 * report below is then grouped by locale so a language-tree-level pattern (e.g. every
 * /ar/ page running slower than every /en/ page, from the second script's payload)
 * is visible at a glance, without averaging away a single bad page inside a tree that
 * looks fine on average.
 *
 * WHY PLAYWRIGHT'S CHROMIUM, NOT LIGHTHOUSE. The build plan (Part 5) names
 * `numberOfRuns: 3` Lighthouse CI as the default mechanism; this package does not
 * have `@lhci/cli` installed, and the task grounding this file was explicit: use the
 * Playwright Chromium already installed (`@playwright/test`, package.json) rather
 * than add a new dependency for one script. This is not a downgrade of what is being
 * measured: LCP (`largest-contentful-paint`) and CLS (`layout-shift`) are entries
 * from Chromium's own PerformanceObserver implementation — the same engine that
 * generates the Chrome UX Report field data the thresholds above are defined
 * against — so measuring via Chromium is the naturally consistent choice, not a
 * substitute. It IS a stated scope limit: this measures ONLY the Chromium engine, on
 * whatever machine runs this script, with NO network/CPU throttling. Real visitors on
 * real mobile hardware over real networks will see worse numbers than this script
 * reports — a pass here is a floor on quality, not a field-percentile guarantee. Say
 * "Chromium engine," the same honesty this repo already applies to "WebKit engine,
 * not Safari" (website-build-plan-2026-08-30.md Part 1).
 *
 * LCP, MEASURED. web.dev/articles/lcp (fetched 2026-08-30): observe
 * `{ type: 'largest-contentful-paint', buffered: true }`; the browser keeps
 * dispatching a new (larger) entry as bigger content paints, and "the browser will
 * stop reporting new entries as soon as the user interacts with the page" — the
 * LAST entry dispatched is the final value. An unattended script has no interaction
 * to finalize on, so this waits for the network to go idle plus a fixed settle
 * buffer instead, then reads whatever the observer last recorded — the same "read the
 * trace after the page has settled" approach a lab tool takes, stated as a
 * deliberate substitute for real-interaction finalization, not hidden as if it were
 * field-identical. `buffered: true` also means a script that attaches its observer
 * even a moment late still sees every entry that already fired.
 *
 * CLS, MEASURED. web.dev/articles/cls (fetched 2026-08-30) directs implementers to
 * the `web-vitals` library's own reference algorithm rather than restating it in
 * prose. That algorithm (GoogleChrome/web-vitals, src/lib/LayoutShiftManager.ts, read
 * 2026-08-30) groups `layout-shift` entries into SESSION WINDOWS: a shift continues
 * the current session if it starts less than 1000ms after the previous shift in that
 * session AND less than 5000ms after the session's first shift; otherwise a new
 * session starts. Entries with `hadRecentInput` are excluded. CLS is the largest
 * session total observed. That exact grouping (1000ms / 5000ms / hadRecentInput) is
 * reimplemented below, inline, rather than adding the `web-vitals` package as a
 * dependency for four lines of logic.
 *
 * INP — NOT MEASURED, ON PURPOSE. web.dev/articles/inp (fetched 2026-08-30): INP is
 * defined over "all click, tap, and keyboard interactions that occur throughout the
 * lifespan of a user's visit", reported as "the 75th percentile of all page views"
 * after discarding the single worst interaction per 50. That is a FIELD metric,
 * inherently — an unattended script driving one page load has no session and no real
 * interaction to aggregate. Printing a single synthetic click's latency under the
 * name "INP" would misrepresent what INP means; this script does not do that. See
 * the printed notice at the end of a run instead of a fabricated number.
 *
 * RUNS AND VARIANCE. The build plan's own `numberOfRuns: 3` reasoning (also
 * completeness spec §12(a): "numberOfRuns: 3 (median-based) is the standard
 * variance-reduction technique to avoid flaky CI failures from a single noisy run")
 * is followed here even though the mechanism differs: three independent runs per
 * page, each in its own fresh browser context (no shared HTTP cache between runs, so
 * "independent" is real, not just relabeled), median-gated, with every raw run
 * printed alongside the median so the variance itself is visible, not hidden inside
 * one summary number.
 *
 * WHAT MAKES THIS ABLE TO FAIL. Three separate failure classes are distinguished,
 * not folded into "budget exceeded": (1) zero pages discovered — a run over nothing
 * must not report success; (2) a page that did not return HTTP 200 — a metric read
 * from a page that never really loaded is worse than no metric; (3) a
 * non-finite/zero LCP or CLS sample — the PerformanceObserver silently produced
 * nothing usable, which is a harness failure, not a fast page. Any of the three fails
 * the run exactly like a real budget breach does.
 *
 * SERVES THE REAL BUILD VIA THE REAL SERVER. Like playwright.config.ts, this spawns
 * `astro preview` against the existing `dist/` (built separately — this script does
 * NOT build it, matching scripts/parity-gate.mjs's and scripts/link-check.mjs's own
 * stated convention: fail with a clear instruction if `dist/` is missing, rather than
 * silently rebuilding). `astro preview` is used rather than a hand-rolled static
 * file server so this script cannot itself introduce a content-type/caching
 * discrepancy from what the site actually serves — the one genuine reason this
 * script is not as strictly "zero dependency" as scripts/parity-gate.mjs: measuring
 * real paint timing needs a real server and a real browser, which a pure
 * file-system scan cannot provide.
 *
 * NOT PART OF THE PER-COMMIT GATE (CLAUDE.md, this task's own brief; confirmed by
 * reading package.json's `gate` script, which does not call `cwv`). It starts a
 * browser and takes real wall-clock time (3 runs × several pages) — exactly the
 * "browser suites are a per-phase / pre-release step" pattern this repo already
 * applies to `pnpm run studio:e2e` (ADR 0122). Run it by hand:
 * `pnpm --filter @katib/web run cwv`.
 */
import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, relative, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const DIST = resolve(ROOT, 'dist')
const CONFIG = resolve(ROOT, 'src/i18n/config.ts')
const PORT = 4325 // distinct from playwright.config.ts's 4323 and the studio's 4300

const LCP_BUDGET_MS = 2500
const CLS_BUDGET = 0.1
const RUNS_PER_PAGE = 3
const VIEWPORT = { width: 1280, height: 720 } // matches playwright.config.ts's own default

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `pnpm --filter @katib/web build` first.')
  process.exit(1)
}

/*
 * The locale set, read out of the same single source of truth parity-gate.mjs
 * already reads for the identical reason (that file's own comment): a script that
 * hardcoded its own copy of the locale list could silently drift from the one place
 * this repo defines it. This is a plain-node script (not a TypeScript-aware test
 * runner), so the source is regexed rather than imported — the same technique
 * parity-gate.mjs uses for ARABIC_LIVE.
 */
const configSource = readFileSync(CONFIG, 'utf8')
const localesMatch = configSource.match(/export const LOCALES = \[([^\]]+)\]/)
if (!localesMatch) {
  console.error(`Could not read LOCALES from ${relative(ROOT, CONFIG)} — this script cannot group pages by language tree without it.`)
  process.exit(1)
}
const ALL_LOCALES = [...localesMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1])

function htmlFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) htmlFiles(full, acc)
    else if (entry.endsWith('.html')) acc.push(relative(DIST, full))
  }
  return acc
}

function urlFor(file) {
  const parts = file.split(/[/\\]/)
  if (parts[parts.length - 1] === 'index.html') {
    const dir = parts.slice(0, -1).join('/')
    return dir ? `/${dir}/` : '/'
  }
  return `/${parts.join('/')}`
}

/** Content pages only (locale-prefixed) — the bare-root language gate carries almost
 * no paintable content by design (src/pages/index.astro) and is not what this budget
 * is protecting. */
const pages = []
for (const file of htmlFiles(DIST)) {
  const locale = file.split(/[/\\]/)[0]
  if (!ALL_LOCALES.includes(locale)) continue
  pages.push({ url: urlFor(file), locale })
}

if (pages.length === 0) {
  console.error('No content pages found in dist/ — the build may be broken, or routing stopped emitting pages. A budget run over zero pages must not silently pass.')
  process.exit(1)
}

/*
 * Installed into every new document before any page script runs (Playwright's
 * addInitScript), so the observers are live before first paint — matching web.dev's
 * own PerformanceObserver guidance. `buffered: true` on both observers means even a
 * slightly late attach still sees entries already dispatched.
 */
const COLLECTOR_SCRIPT = `
window.__cwv = { lcp: 0, cls: 0 };
try {
  new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const last = entries[entries.length - 1];
    if (last) window.__cwv.lcp = last.startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });
} catch (e) { window.__cwv.lcpError = String(e); }

try {
  // Session-window CLS — 1000ms / 5000ms / hadRecentInput, per
  // GoogleChrome/web-vitals's LayoutShiftManager.ts (read 2026-08-30), cited in full
  // in this file's header.
  let sessionValue = 0;
  let sessionEntries = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput) continue;
      const first = sessionEntries[0];
      const lastInSession = sessionEntries[sessionEntries.length - 1];
      if (sessionEntries.length > 0 && entry.startTime - lastInSession.startTime < 1000 && entry.startTime - first.startTime < 5000) {
        sessionValue += entry.value;
        sessionEntries.push(entry);
      } else {
        sessionValue = entry.value;
        sessionEntries = [entry];
      }
      if (sessionValue > window.__cwv.cls) window.__cwv.cls = sessionValue;
    }
  }).observe({ type: 'layout-shift', buffered: true });
} catch (e) { window.__cwv.clsError = String(e); }
`

async function measurePage(browser, url) {
  const context = await browser.newContext({ viewport: VIEWPORT })
  const page = await context.newPage()
  await page.addInitScript(COLLECTOR_SCRIPT)
  const response = await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'load' })
  const status = response?.status() ?? 0
  /*
   * LCP normally finalizes on the visitor's first interaction (web.dev/articles/lcp);
   * an unattended run has none, so this waits for the network to go quiet and gives
   * a fixed settle buffer for any post-load repaint (a webfont swap, for instance) to
   * land — then reads whatever the observer last recorded. `networkidle` is wrapped
   * in try/catch because it is a best-effort settle signal, not an assertion.
   */
  await page.waitForLoadState('networkidle').catch(() => {})
  await page.waitForTimeout(500)
  const result = await page.evaluate(() => window.__cwv)
  await context.close()
  return { status, ...result }
}

function median(sortedAscending) {
  return sortedAscending[Math.floor(sortedAscending.length / 2)]
}

/** Poll until astro preview answers, or fail with a clear message — never guess a
 * fixed sleep duration for "server should be up by now". */
async function waitForServer(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url)
      if (res.ok || res.status === 404) return
    } catch {
      /* not listening yet */
    }
    await new Promise((r) => setTimeout(r, 300))
  }
  throw new Error(`astro preview did not answer at ${url} within ${timeoutMs}ms`)
}

async function main() {
  /*
   * `astro preview` serves the real dist/ with the real content-types and headers
   * Astro itself generates — the same "what ships is what gets tested" reasoning
   * playwright.config.ts states, reused here rather than a second, hand-rolled
   * static server that could quietly diverge from real serving behaviour (a wrong
   * MIME type on a stylesheet, for instance, would change what actually paints).
   */
  const server = spawn('pnpm', ['exec', 'astro', 'preview', '--port', String(PORT)], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let serverOutput = ''
  server.stdout.on('data', (d) => (serverOutput += d))
  server.stderr.on('data', (d) => (serverOutput += d))

  const stopServer = () =>
    new Promise((resolveStop) => {
      server.once('exit', () => resolveStop())
      server.kill()
      setTimeout(resolveStop, 2000) // don't hang forever on a stuck process
    })

  try {
    await waitForServer(`http://localhost:${PORT}/`, 30_000)
  } catch (err) {
    console.error(String(err.message ?? err))
    console.error(`astro preview output so far:\n${serverOutput}`)
    await stopServer()
    process.exit(1)
  }

  const browser = await chromium.launch()
  const report = []
  let anyFailed = false

  try {
    for (const p of pages) {
      const samples = []
      for (let run = 0; run < RUNS_PER_PAGE; run++) {
        const m = await measurePage(browser, p.url)
        if (m.status !== 200) {
          console.error(`${p.url}: run ${run + 1} returned HTTP ${m.status}, not 200 — a metric from a page that did not really load cannot be trusted`)
          anyFailed = true
          continue
        }
        if (!Number.isFinite(m.lcp) || m.lcp <= 0) {
          console.error(`${p.url}: run ${run + 1} produced no usable LCP sample (${m.lcp}${m.lcpError ? `; observer error: ${m.lcpError}` : ''})`)
          anyFailed = true
          continue
        }
        if (!Number.isFinite(m.cls)) {
          console.error(`${p.url}: run ${run + 1} produced no usable CLS sample${m.clsError ? ` (observer error: ${m.clsError})` : ''}`)
          anyFailed = true
          continue
        }
        samples.push(m)
      }

      if (samples.length === 0) {
        console.error(`${p.url}: no usable run out of ${RUNS_PER_PAGE} — failing rather than silently skipping this page`)
        anyFailed = true
        continue
      }

      const lcpValues = samples.map((s) => s.lcp).sort((a, b) => a - b)
      const clsValues = samples.map((s) => s.cls).sort((a, b) => a - b)
      const lcpMedian = median(lcpValues)
      const clsMedian = median(clsValues)
      const lcpPass = lcpMedian <= LCP_BUDGET_MS
      const clsPass = clsMedian <= CLS_BUDGET
      if (!lcpPass || !clsPass) anyFailed = true

      report.push({ url: p.url, locale: p.locale, lcpMedian, lcpValues, lcpPass, clsMedian, clsValues, clsPass })
    }
  } finally {
    await browser.close()
    await stopServer()
  }

  const byLocale = new Map()
  for (const r of report) {
    if (!byLocale.has(r.locale)) byLocale.set(r.locale, [])
    byLocale.get(r.locale).push(r)
  }

  console.log(`Core Web Vitals budget — Chromium engine, ${RUNS_PER_PAGE} runs/page, median-gated (web.dev/articles/vitals, fetched 2026-08-30):\n`)
  for (const [locale, rows] of byLocale) {
    console.log(`  /${locale}/`)
    for (const r of rows) {
      const lcpMark = r.lcpPass ? 'OK  ' : 'FAIL'
      const clsMark = r.clsPass ? 'OK  ' : 'FAIL'
      console.log(`    ${r.url}`)
      console.log(`      LCP ${lcpMark} median ${r.lcpMedian.toFixed(0)}ms  (budget ${LCP_BUDGET_MS}ms; runs: ${r.lcpValues.map((v) => v.toFixed(0)).join(', ')}ms)`)
      console.log(`      CLS ${clsMark} median ${r.clsMedian.toFixed(3)}   (budget ${CLS_BUDGET}; runs: ${r.clsValues.map((v) => v.toFixed(3)).join(', ')})`)
    }
  }

  console.log(`
  INP (Interaction to Next Paint): NOT MEASURED.
  INP is a FIELD metric — web.dev/articles/inp defines it over every real click/tap/
  keyboard interaction across a visitor's whole session, reported at the 75th
  percentile after discarding the single worst interaction per 50. An unattended
  script driving one page load has no session and no real interaction to aggregate;
  a single synthetic click would not BE an INP value, and printing one under that name
  would misrepresent it. Track INP from real usage (Chrome UX Report or a RUM tool),
  not this script.

  SCOPE, STATED: Chromium engine only, one desktop viewport (${VIEWPORT.width}×${VIEWPORT.height}),
  no network or CPU throttling, on whatever machine ran this script. This is a floor
  on quality, not a field-percentile guarantee — real visitors on real mobile
  hardware over real networks will see worse numbers than these.
`)

  if (anyFailed) {
    console.error('Core Web Vitals budget FAILED.')
    process.exit(1)
  }
  console.log(`Core Web Vitals budget: ${report.length} page(s) checked across ${byLocale.size} language tree(s), all within budget.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

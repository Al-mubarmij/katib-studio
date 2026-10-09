#!/usr/bin/env node
/**
 * A SCREEN AGAINST AN EXPECTATION, IN WORDS (ADR 0253).
 *
 * Jev takes no picture: its input is text. What the fast "computer use" builds on Jev do
 * (Browser Use's jev-ultrafast, Stagehand, the macOS agents) is hand Jev the page as text, the
 * accessibility tree, and ask one typed question a step. This is the thinnest form of that for
 * checking a screen: Playwright opens the page and reads its accessibility tree
 * (`ariaSnapshot`, roles and names as a browser exposes them), and Jev says how likely each
 * plain-words expectation is true of it.
 *
 * It answers "what is on this screen, in words": which controls, which labels, which text,
 * which window is open. It cannot answer anything a picture holds and a tree does not: where a
 * thing sits, whether two things overlap, colour, contrast, size, whether a line is cut. Those
 * stay with a Playwright measurement or a saved picture read once (docs/studio/research/
 * jev-for-the-harness.md, "Computer use", has the numbers).
 *
 *   pnpm run studio:jev-screen -- --url http://localhost:4300/ \
 *        --expect "There is a button to start a new project" --expect "A dialog is open"
 *   --device phone|tablet|desk     the viewport and touch (Pixel 7, iPad Mini, 1280×720)
 *   --json                         the answers as JSON
 *
 * From a spec or a script: `import { screenShows } from '../../tools/studio-jev-screen.mjs'`
 * and `await screenShows(page, ['...'])`. Never throws; "not answered" is never "no".
 */
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ask, config, verdict } from './studio-jev.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))

/** Playwright lives with the studio's own checks (`apps/studio`), not at the root. */
export function playwright() {
  return createRequire(join(HERE, '..', 'apps', 'studio', 'package.json'))('@playwright/test')
}

/** The page as text: the accessibility tree of what is on screen now. */
export async function snapshot(page) {
  return page.locator('body').ariaSnapshot()
}

/**
 * How likely each expectation is true of the page. Returns
 * { ok, reason, snapshotMs, jevMs, chars, answers: [{ expectation, p, verdict }] }.
 */
export async function screenShows(page, expectations, { tree } = {}) {
  const started = Date.now()
  const text = tree ?? (await snapshot(page))
  const snapshotMs = Date.now() - started
  const max = config().sets?.screen?.max_chars || 12000
  const questions = {}
  expectations.forEach((e, i) => {
    questions[`e${i}`] = { instructions: `This is the accessibility tree of a screen. This is true of the screen: ${e}` }
  })
  const result = await ask(text.slice(0, max), questions)
  const threshold = config().sets?.screen?.threshold ?? 0.5
  const answers = expectations.map((expectation, i) => {
    const p = result.p[`e${i}`] ?? null
    return { expectation, p, verdict: p === null ? null : p >= threshold ? 'yes' : verdict(p) === 'no' ? 'no' : 'unsure' }
  })
  return { ok: result.ok, reason: result.reason, snapshotMs, jevMs: result.ms, chars: text.length, answers }
}

async function main(argv) {
  const values = (flag) => argv.flatMap((a, i) => (a === flag && argv[i + 1] ? [argv[i + 1]] : []))
  const url = values('--url')[0]
  const expectations = values('--expect')
  if (!url || expectations.length === 0) {
    process.stderr.write('Usage: studio-jev-screen --url <url> --expect "<what should be true>" [--expect ...] [--device phone|tablet|desk] [--json]\n')
    return 1
  }
  const { chromium, devices } = playwright()
  const device = { phone: devices['Pixel 7'], tablet: devices['iPad Mini'] }[values('--device')[0]] ?? { viewport: { width: 1280, height: 720 } }
  const t0 = Date.now()
  let browser
  try {
    browser = await chromium.launch()
    const page = await (await browser.newContext(device)).newPage()
    await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 })
    const loadMs = Date.now() - t0
    const outcome = await screenShows(page, expectations)
    if (argv.includes('--json')) process.stdout.write(`${JSON.stringify({ url, loadMs, ...outcome }, null, 2)}\n`)
    else {
      for (const a of outcome.answers) {
        process.stdout.write(`jev screen: ${a.p === null ? `not answered (${outcome.reason})` : `${a.verdict} ${a.p.toFixed(2)}`} · ${a.expectation}\n`)
      }
      process.stdout.write(`open and load ${loadMs} ms · read the tree ${outcome.snapshotMs} ms (${outcome.chars} characters) · Jev ${outcome.jevMs} ms\n`)
    }
  } catch (error) {
    process.stdout.write(`jev screen: not answered (the page did not open: ${String(error?.message || error).split('\n')[0]})\n`)
  } finally {
    await browser?.close()
  }
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    () => process.exit(0),
  )
}

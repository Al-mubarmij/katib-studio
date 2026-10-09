#!/usr/bin/env node
/**
 * THE MEASUREMENT behind `tools/studio-jev-screen.mjs` (ADR 0253): how right Jev is about a
 * screen read as text, and how long each way of checking a screen takes.
 *
 *   node tools/studio-jev-screen-bench.mjs --capture http://localhost:4317
 *       walks the studio's screens in Chromium, saves each one's accessibility tree to
 *       tools/studio-jev-data/screens/<name>.txt, and times three ways of checking it:
 *       a Playwright assertion, the tree read by Jev, and a picture taken.
 *   node tools/studio-jev-screen-bench.mjs [--misses] [--write]
 *       asks Jev every labelled expectation in tools/studio-jev-data/screen.jsonl about its
 *       saved tree and prints precision and recall. Needs no browser and no server.
 *
 * The server is the built bundle served by `vite preview` on a port of the caller's own
 * (ADR 0246), never the dev server.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { askEach, config, unsureBand } from './studio-jev.mjs'
import { playwright, screenShows, snapshot } from './studio-jev-screen.mjs'

const DATA = join(dirname(fileURLToPath(import.meta.url)), 'studio-jev-data')
const SCREENS = join(DATA, 'screens')
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0
const timed = async (fn) => {
  const t = performance.now()
  const value = await fn()
  return { ms: Math.round(performance.now() - t), value }
}

/** Each screen: how to reach it, one locator a spec would assert, one expectation in words. */
const WALK = [
  { name: 'library', device: 'desk', go: async () => {}, locator: (p) => p.getByRole('button', { name: 'New project' }), expect: 'There is a button to start a new project.' },
  {
    name: 'new-project',
    device: 'desk',
    go: async (p) => p.getByRole('button', { name: 'New project' }).click(),
    locator: (p) => p.getByRole('dialog', { name: 'New project' }),
    expect: 'A window for making a new project is open.',
  },
  {
    name: 'editor',
    device: 'desk',
    go: async (p) => {
      await p.getByRole('button', { name: 'New project' }).click()
      await p.getByRole('dialog', { name: 'New project' }).getByRole('button', { name: 'Create' }).click()
      await p.locator('.ProseMirror').first().click()
      await p.keyboard.type('The first line of the script.')
    },
    locator: (p) => p.locator('.ProseMirror').first(),
    expect: 'The page holds the words "The first line of the script."',
  },
  {
    name: 'editor-arabic',
    device: 'desk',
    go: async (p) => {
      await p.getByRole('button', { name: 'New project' }).click()
      await p.getByRole('dialog', { name: 'New project' }).getByRole('button', { name: 'Create' }).click()
      await p.locator('.ProseMirror').first().click()
      await p.keyboard.insertText('هذه أول جملة في النص.')
    },
    locator: (p) => p.locator('.ProseMirror').first(),
    expect: 'The page holds a sentence in Arabic.',
  },
  {
    name: 'preferences',
    device: 'desk',
    go: async (p) => {
      await p.getByRole('button', { name: 'New project' }).click()
      await p.getByRole('dialog', { name: 'New project' }).getByRole('button', { name: 'Create' }).click()
      await p.locator('.ProseMirror').first().click()
      await p.keyboard.press('Meta+Comma')
      await p.getByRole('dialog').first().waitFor({ timeout: 5000 })
    },
    locator: (p) => p.getByRole('dialog').first(),
    expect: 'The Preferences window is open.',
  },
  { name: 'phone-library', device: 'phone', go: async () => {}, locator: (p) => p.getByRole('button', { name: /New project/ }).first(), expect: 'There is a way to start a new project.' },
]

async function capture(base) {
  const { chromium, devices, expect } = playwright()
  mkdirSync(SCREENS, { recursive: true })
  const launch = await timed(() => chromium.launch())
  const browser = launch.value
  const rows = []
  for (const step of WALK) {
    const context = await browser.newContext(step.device === 'phone' ? devices['Pixel 7'] : { viewport: { width: 1280, height: 720 } })
    const page = await context.newPage()
    try {
      await page.goto(base, { waitUntil: 'networkidle' })
      await step.go(page)
      await page.waitForTimeout(400)
      const assertion = await timed(() => expect(step.locator(page)).toBeVisible({ timeout: 5000 }))
      const tree = await timed(() => snapshot(page))
      writeFileSync(join(SCREENS, `${step.name}.txt`), tree.value)
      const jev = await screenShows(page, [step.expect], { tree: tree.value })
      const picture = await timed(() => page.screenshot())
      rows.push({ screen: step.name, assertionMs: assertion.ms, treeMs: tree.ms, treeChars: tree.value.length, jevMs: jev.jevMs, jevP: jev.answers[0].p, pictureMs: picture.ms, pictureKB: Math.round(picture.value.length / 1024) })
      process.stdout.write(
        `${step.name.padEnd(18)} assertion ${String(assertion.ms).padStart(4)} ms · tree ${String(tree.ms).padStart(4)} ms (${tree.value.length} chars) + Jev ${String(jev.jevMs).padStart(4)} ms (${jev.answers[0].p?.toFixed(2) ?? 'not answered'}) · picture ${String(picture.ms).padStart(4)} ms (${Math.round(picture.value.length / 1024)} KB)\n`,
      )
    } catch (error) {
      process.stdout.write(`${step.name.padEnd(18)} not reached: ${String(error?.message || error).split('\n')[0]}\n`)
    }
    await context.close()
  }
  await browser.close()
  const summary = {
    launchMs: launch.ms,
    assertionMs: median(rows.map((r) => r.assertionMs)),
    treeMs: median(rows.map((r) => r.treeMs)),
    jevMs: median(rows.map((r) => r.jevMs)),
    pictureMs: median(rows.map((r) => r.pictureMs)),
    pictureKB: median(rows.map((r) => r.pictureKB)),
  }
  process.stdout.write(
    `\nmedian of ${rows.length} screens: assertion ${summary.assertionMs} ms · tree ${summary.treeMs} ms + Jev ${summary.jevMs} ms · picture taken ${summary.pictureMs} ms, ${summary.pictureKB} KB (reading it is a model turn, not timed here) · browser launch ${summary.launchMs} ms once\n`,
  )
  writeFileSync(join(DATA, 'screen-timing.json'), `${JSON.stringify({ base: 'vite preview of the built bundle', summary, rows }, null, 2)}\n`)
}

async function accuracy(flags) {
  const data = readFileSync(join(DATA, 'screen.jsonl'), 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l))
  const max = config().sets?.screen?.max_chars || 12000
  const at = config().sets?.screen?.threshold ?? 0.5
  const trees = {}
  const states = data.map((r) => (trees[r.screen] ??= readFileSync(join(SCREENS, `${r.screen}.txt`), 'utf8').slice(0, max)))
  // One call a row, each with its own question: askEach takes one question set, so ask row by row.
  const answers = await Promise.all(
    data.map(async (r, i) => (await askEach([states[i]], { e: { instructions: `This is the accessibility tree of a screen. This is true of the screen: ${r.text}` } }))[0]),
  )
  let tp = 0
  let fp = 0
  let fn = 0
  let tn = 0
  let inBand = 0
  const [lo, hi] = unsureBand()
  data.forEach((r, i) => {
    const p = answers[i].p.e
    if (p === undefined) return
    if (p >= lo && p <= hi) inBand++
    const yes = p >= at
    if (yes && r.label) tp++
    else if (yes) fp++
    else if (r.label) fn++
    else tn++
    if (flags.has('--misses') && yes !== r.label) process.stdout.write(`  ${r.label ? 'MISSED' : 'FALSE ALARM'} ${p.toFixed(2)} ${r.id} [${r.screen}] ${r.text}\n`)
  })
  const n = tp + fp + fn + tn
  const report = { rows: data.length, answered: n, threshold: at, tp, fp, fn, tn, precision: tp / (tp + fp || 1), recall: tp / (tp + fn || 1), inBand, medianMs: median(answers.map((a) => a.ms)) }
  process.stdout.write(
    `screen: ${n} of ${data.length} answered · at ${at}: right ${tp + tn}/${n} · precision ${Math.round(report.precision * 100)}% · recall ${Math.round(report.recall * 100)}% · false alarms ${fp}/${fp + tn} · in the band ${inBand} · ${report.medianMs} ms a question (median)\n`,
  )
  if (flags.has('--write')) writeFileSync(join(DATA, 'screen-results.json'), `${JSON.stringify(report, null, 2)}\n`)
}

const args = process.argv.slice(2)
const at = args.indexOf('--capture')
if (at >= 0) await capture(args[at + 1] || 'http://localhost:4317')
else await accuracy(new Set(args))

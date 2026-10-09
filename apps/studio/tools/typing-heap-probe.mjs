/**
 * The memory phase's constant-content probe (ADR 0153, grounding spec §2.7), kept on disk
 * so it can be run again: type `x` then Backspace into one section of a production build,
 * so the section's length never changes, and read two numbers.
 *
 *  · Retained: the heap after a forced collection, every 500 keystrokes. Its slope past
 *    the warm-up is what a keystroke keeps for good; it must stay near zero.
 *  · Allocated: every byte a keystroke asks for, kept or not, from the sampling heap
 *    profiler. This is the churn.
 *
 * Run a preview of the built bundle, then:
 *   node tools/typing-heap-probe.mjs http://localhost:4300 [keystrokes] [sections] [marked]
 * `sections` and `marked` seed a longer script: that many sections, the first `marked`
 * of them holding bold words, so the passes that visit every section have work to do.
 */
import { chromium } from '@playwright/test'

const [url = 'http://localhost:4300', keysArg = '2000', sectionsArg = '4', markedArg = '0'] = process.argv.slice(2)
const KEYS = Number(keysArg)
const SECTIONS = Number(sectionsArg)
const MARKED = Number(markedArg)
const mod = process.platform === 'darwin' ? 'Meta' : 'Control'

const browser = await chromium.launch({ args: ['--js-flags=--expose-gc'] })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const cdp = await page.context().newCDPSession(page)

await page.goto(url)
await page.getByRole('button', { name: 'New project' }).click()
const dialog = page.getByRole('dialog', { name: 'New project' })
await dialog.getByRole('radio', { name: 'YouTube video', exact: true }).check()
await dialog.getByRole('button', { name: 'Create' }).click()
const paragraph = page.locator('.ProseMirror p').first()
await paragraph.waitFor()

// Seed: words in each section's first paragraph, bold in the first `MARKED` of them.
const paragraphs = page.locator('.ProseMirror .pc-section')
const count = Math.min(SECTIONS, await paragraphs.count())
for (let index = 0; index < count; index += 1) {
  const first = paragraphs.nth(index).locator('p').first()
  await first.click()
  await page.keyboard.type('Some words to hold a mark here.')
  if (index < MARKED) {
    await page.keyboard.press(`${mod}+a`)
    await page.keyboard.press(`${mod}+b`)
  }
}
await paragraph.click()
await page.keyboard.press('End')

const retained = async () => {
  await cdp.send('HeapProfiler.collectGarbage')
  await cdp.send('HeapProfiler.collectGarbage')
  return (await cdp.send('Runtime.getHeapUsage')).usedSize
}

const total = (node) => node.selfSize + node.children.reduce((sum, child) => sum + total(child), 0)

// Warm up, so one-time caches and lazy chunks are not counted as a keystroke's.
for (let key = 0; key < 200; key += 1) await page.keyboard.press(key % 2 === 0 ? 'x' : 'Backspace')

const samples = [await retained()]
await cdp.send('HeapProfiler.startSampling', {
  samplingInterval: 4096,
  includeObjectsCollectedByMajorGC: true,
  includeObjectsCollectedByMinorGC: true,
})
for (let key = 1; key <= KEYS; key += 1) {
  await page.keyboard.press(key % 2 === 1 ? 'x' : 'Backspace')
  if (key % 500 === 0) samples.push(await retained())
}
const { profile } = await cdp.send('HeapProfiler.stopSampling')
const allocated = total(profile.head)

const kb = (bytes) => (bytes / 1024).toFixed(2)
console.log(`sections seeded: ${count}, with bold: ${Math.min(MARKED, count)}, keystrokes: ${KEYS}`)
console.log(`retained after a forced collection, every 500 keys (kB): ${samples.map(kb).join(' · ')}`)
console.log(`retained slope: ${kb((samples.at(-1) - samples[0]) / KEYS)} kB a keystroke`)
console.log(`allocated: ${kb(allocated / KEYS)} kB a keystroke`)

await browser.close()

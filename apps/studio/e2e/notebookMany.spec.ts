/**
 * A THOUSAND NOTES ARE AS QUICK AS TEN (ADR 0262): opening the Library, the list, a search and typing,
 * timed with ten and with a thousand on the same machine. The numbers are printed.
 */
import { expect, test, type Page } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'
import { pageOf, seedNotes } from './notebookSeed'

/** From a press or a letter to the frame that shows what it asked for, in the page's own time; from the
 *  start of the page where the act is opening it. */
async function until(page: Page, act: () => Promise<unknown>, seen: string): Promise<number> {
  await page.evaluate(() => {
    const at = window as unknown as { from: number }
    for (const kind of ['click', 'input']) window.addEventListener(kind, () => (at.from = performance.now()), { capture: true, once: true })
  })
  await act()
  return page.evaluate((seen) => new Promise<number>((done) => {
    const look = () => {
      if (document.querySelector(seen)?.getClientRects().length) requestAnimationFrame(() => done(Math.round(performance.now() - ((window as unknown as { from?: number }).from ?? 0))))
      else requestAnimationFrame(look)
    }
    look()
  }), seen)
}

/** The longest and the middle time from a key to the picture after it. */
async function typing(page: Page) {
  await page.evaluate(() => {
    const taken: number[] = []
    ;(window as unknown as { taken: number[] }).taken = taken
    window.addEventListener('keydown', () => {
      const from = performance.now()
      requestAnimationFrame(() => setTimeout(() => taken.push(performance.now() - from)))
    }, true)
  })
  await page.keyboard.type(' and a few more words for the end of it', { delay: 60 })
  await page.waitForTimeout(1500)
  await page.keyboard.type(' once it has been saved', { delay: 60 })
  await page.waitForTimeout(300)
  const taken = (await page.evaluate(() => (window as unknown as { taken: number[] }).taken)).sort((a, b) => a - b)
  return { middle: Math.round(taken[Math.floor(taken.length / 2)]!), longest: Math.round(taken.at(-1)!) }
}

async function measured(page: Page, count: number) {
  await openLibrary(page)
  await seedNotes(page, count)
  await reloadInLibrary(page)
  const library = await until(page, () => page.reload(), `button[aria-label="Notebook, ${count.toLocaleString('en')} notes"], button[aria-label="Notebook, ${count} notes"]`)
  const list = await until(page, () => page.getByRole('button', { name: /^Notebook/ }).click(), '.nb-row')
  await expect(pageOf(page)).toContainText('Note 0 about')
  await pageOf(page).click()
  await page.keyboard.press('ControlOrMeta+End')
  const { middle, longest } = await typing(page)
  const search = await until(page, () => page.getByRole('searchbox', { name: 'Search all your writing' }).fill('المدينة'), 'ul[aria-label^="Search results"] .nb-row')
  await page.getByRole('button', { name: 'Clear search' }).click()
  // The search beside the page (NB-3): from its first word typed to its lines, and a letter more.
  await page.getByRole('menubar').getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Search all your writing', exact: true }).click()
  const beside = page.locator('.ol-dock').getByRole('searchbox')
  await expect(beside).toBeFocused()
  const lines = await until(page, () => beside.fill('stree'), '.ol-row')
  const letter = await until(page, () => page.keyboard.type('t'), '.ol-lit')
  // Choosing: one more, and every one.
  const rows = page.locator('.nb-side .nb-row__open')
  await rows.nth(1).click({ modifiers: ['ControlOrMeta'] })
  const one = await until(page, () => rows.nth(3).click({ modifiers: ['ControlOrMeta'] }), '.nb-row:nth-child(1).is-chosen, .nb-row.is-chosen + .nb-row.is-chosen')
  const all = await until(page, () => page.locator('.nb-side').getByRole('button', { name: 'All', exact: true }).click(), '.nb-side__list section:last-child li:last-child.is-chosen')
  return { library, list, search, lines, letter, one, all, key: middle, longest }
}

test('a thousand notes are as quick as ten', async ({ browser }) => {
  test.setTimeout(180_000)
  const times: Awaited<ReturnType<typeof measured>>[] = []
  for (const count of [10, 1000]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    times.push(await measured(await context.newPage(), count))
    console.log(`${test.info().project.name}, ${count} notes, ms: ${JSON.stringify(times.at(-1))}`)
    await context.close()
  }
  const [ten, thousand] = times as [(typeof times)[0], (typeof times)[0]]
  // What a person can feel: a key, 16 ms over; a screen, a fifth of a second over.
  expect(thousand.key).toBeLessThan(ten.key + 16)
  for (const what of ['library', 'list', 'search', 'lines', 'letter', 'one', 'all'] as const) expect(thousand[what], what).toBeLessThan(ten[what] + 200)
})

/**
 * A LONG CAREER IS AS QUICK AS A FIRST MONTH (ADR 0262 SU-3): a page of a hundred jokes with thirty sets and two
 * hundred gigs beside it, against eight jokes, one set and two gigs, on the same machine. The numbers are printed.
 */
import { expect, test, type Page } from '@playwright/test'
import type { Section, StudioDocument } from '@katib/core'
import { gigDocument } from './gigSeed'
import { pageOf } from './notebookSeed'
import { ACT, actDocuments, writeAct } from './setSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const CLUBS = ['The Cellar Door', 'Bar Nour', 'مقهى الركن', 'Open mic, Hamra']
function career(jokes: number, sets: number, gigs: number): StudioDocument[] {
  const [page, set] = actDocuments('en')
  const lines = page!.sections.map(({ body }) => body)
  const all = Array.from({ length: jokes }, (_, at): Section => {
    const id = `joke-${at}`
    const body = Array.from({ length: 6 }, (_one, n) => lines[(at + n) % lines.length]!).join('\n\n')
    return { id, title: `Joke number ${at + 1}`, body, 'line:a': { id: 'a', told: 't1', start: 0, end: 20, quote: body.slice(0, 20), state: 'attached' }, 'take:t1': { of: 'a', words: body.slice(0, 20), at: '1' }, 'take:t2': { of: 'a', words: 'Another ending', at: '2' }, ...(at % 2 === 0 ? { [`also:joke-${at + 1}`]: true } : {}) } as unknown as Section
  })
  const some = (from: number) => Array.from({ length: Math.min(15, jokes) }, (_, n) => (from * 7 + n) % jokes)
  return [
    { ...page!, sections: all },
    ...Array.from({ length: sets }, (_, n) => ({ ...set!, id: `set-${n}`, title: n === 0 ? ACT.en.set : `Set ${n}`, ...(n === 0 ? { place: CLUBS[0]! } : {}), sections: some(n).map((at) => ({ id: `s${n}-${at}`, title: '', body: '', standsFor: `joke-${at}` })) })),
    ...Array.from({ length: gigs }, (_, n) => gigDocument('en', { id: `gig-${n}`, place: CLUBS[n % 4]!, day: `2026-${String((n % 11) + 1).padStart(2, '0')}-${String((n % 27) + 1).padStart(2, '0')}`, told: some(n).map((at) => [at % 8, 'laugh', 'A line that came out new'] as const).filter(([at], i, list) => list.findIndex(([other]) => other === at) === i), made: `2026-12-01T00:00:${String(n % 60).padStart(2, '0')}.000Z` })),
  ]
}

/** From a press to the frame that shows what it asked for, in the page's own time. */
async function until(page: Page, act: () => Promise<unknown>, seen: string): Promise<number> {
  await page.evaluate(() => {
    const at = window as unknown as { from: number }
    for (const kind of ['click', 'keydown']) window.addEventListener(kind, () => (at.from = performance.now()), { capture: true, once: true })
  })
  await act()
  return page.evaluate((seen) => new Promise<number>((done) => {
    const look = () => {
      if (document.querySelector(seen)?.getClientRects().length) requestAnimationFrame(() => done(Math.round(performance.now() - (window as unknown as { from: number }).from)))
      else requestAnimationFrame(look)
    }
    look()
  }), seen)
}
/** The middle and the longest time from a key, or a move of the mouse, to the picture after it. */
async function each(page: Page, kind: 'keydown' | 'mousemove' | 'pointermove', act: () => Promise<unknown>) {
  await page.evaluate((kind) => {
    const taken: number[] = []
    const watch = () => {
      const from = performance.now()
      requestAnimationFrame(() => setTimeout(() => taken.push(performance.now() - from)))
    }
    Object.assign(window, { taken, watched: () => window.removeEventListener(kind, watch, true) })
    window.addEventListener(kind, watch, true)
  }, kind)
  await act()
  await page.waitForTimeout(300)
  const taken = (await page.evaluate(() => {
    const at = window as unknown as { taken: number[]; watched: () => void }
    at.watched()
    return at.taken
  })).sort((a, b) => a - b)
  return { middle: Math.round(taken[Math.floor(taken.length / 2)]!), longest: Math.round(taken.at(-1)!) }
}
const tree = (page: Page, words: RegExp) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: words }) }).first()

async function measured(page: Page, jokes: number, sets: number, gigs: number) {
  await writeAct(page, 'en', career(jokes, sets, gigs))
  const opened = await until(page, () => page.getByText(ACT.en.project, { exact: true }).first().click(), '.ProseMirror .lt-steps')
  await expect(pageOf(page)).toContainText('Joke number 1')
  const nights = await until(page, () => pageOf(page).locator('p').first().click(), '.gg-nights li, [aria-label="Gigs"].ed-insp-card')
  await page.keyboard.press('End')
  const typed = await each(page, 'keydown', () => page.keyboard.type(' and a few more words for the end of it', { delay: 60 }))
  await tree(page, /^Sets$/).locator('.pt-twisty-hit').click()
  const set = await until(page, () => tree(page, new RegExp(`^${ACT.en.set}$`)).click(), '[aria-label="Jokes in the set"] tbody tr')
  const handle = page.locator('[aria-label="Jokes in the set"] tbody tr').first().locator('.ep-handle')
  const box = (await handle.boundingBox())!
  const dragged = await each(page, 'pointermove', async () => {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + 8, box.y + 260, { steps: 30 })
    await page.mouse.up()
  })
  await tree(page, /^Gigs$/).locator('.pt-twisty-hit').click()
  const gig = await until(page, () => page.getByRole('treeitem', { level: 2 }).filter({ hasText: CLUBS[0]! }).first().click(), '[aria-label="Jokes told"] li')
  const mark = await until(page, () => page.getByRole('list', { name: 'Jokes told' }).getByText('Not told', { exact: true }).first().click(), '[aria-label="Jokes told"] li:first-child input:checked')
  return { opened, nights, key: typed.middle, longestKey: typed.longest, set, drag: dragged.middle, longestDrag: dragged.longest, gig, mark }
}

test('a hundred jokes, thirty sets and two hundred gigs are as quick as a few', async ({ browser }) => {
  test.setTimeout(180_000)
  const times: Awaited<ReturnType<typeof measured>>[] = []
  for (const [jokes, sets, gigs] of [[8, 1, 2], [100, 30, 200]] as const) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    times.push(await measured(await context.newPage(), jokes, sets, gigs))
    console.log(`${test.info().project.name}, ${jokes} jokes, ${sets} sets, ${gigs} gigs, ms: ${JSON.stringify(times.at(-1))}`)
    await context.close()
  }
  const [few, many] = times as [(typeof times)[0], (typeof times)[0]]
  // What she feels: a letter, a drag and a mark are drawn at once, however much there is.
  for (const at of ['key', 'drag', 'mark'] as const) expect(many[at], at).toBeLessThan(Math.max(100, few[at] * 2))
})

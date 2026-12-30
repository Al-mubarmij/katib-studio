/**
 * A LIST COUNTED AGAIN, at the desk (ADR 0261 point 6): January beside December, December closed on every
 * road to it, both written from and read in the exported page, a year of months in one count, and two
 * people. The first count is `count.spec.ts` and `count-end.spec.ts`; a phone's is `phone-count-again.spec.ts`.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { AGAIN, answerJanuary, DECEMBER, enter, JANUARY, months, onTheServer } from './countAgainSeed'
import { answer, COUNT, countedShort, example, LANGUAGES, newCount, paste, shot, SHORT, storedCount, writeFromIt } from './countSeed'
import { extractZip } from './helpers'
import { ShareStandIn } from './shareStandIn'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const violations = async (page: Page, of = '.count') =>
  (await new AxeBuilder({ page }).include(of).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const menu = async (page: Page, name: string, row: RegExp | string) => {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menuitem', { name: row }).first().click()
}
const countAgain = (page: Page) => menu(page, 'File', 'Count again')
/** December's answers and name, as they are kept. */
const december = async (page: Page) => {
  const doc = await storedCount(page)
  return JSON.stringify([doc?.piles?.[0], (doc?.counted ?? []).slice(0, 5)])
}
const save = async (page: Page) => {
  await expect(async () => {
    await page.keyboard.press('ControlOrMeta+s')
    await expect(page.locator('.ed-statusbar')).toContainText(/Saved/, { timeout: 2000 })
  }).toPass()
}

for (const language of LANGUAGES) {
  const w = COUNT[language]
  const s = SHORT[language]
  const a = AGAIN[language]
  const button = (page: Page, name: string) => page.locator('.count').getByRole('button', { name, exact: true })

  test(`${language}: January beside December, which nothing changes, and both written from`, async ({ page, browserName }, info) => {
    test.setTimeout(150_000)
    await page.clock.setFixedTime(new Date(DECEMBER))
    await newCount(page, language)
    // Nothing has been counted yet, and the row says so.
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await expect(page.getByRole('menuitem', { name: 'Count again' })).toHaveAttribute('aria-disabled', 'true')
    await page.keyboard.press('Escape')
    await countedShort(page, language)
    await button(page, s.same).click()

    await page.clock.setFixedTime(new Date(JANUARY))
    await countAgain(page)
    // The question and the pile's name are there, and a new list is asked for.
    await expect(page.locator('.count').getByRole('textbox').first()).toHaveValue(w.question)
    await expect(page.locator('.count-name')).toHaveText(w.pile)
    await shot(page, `${language}-again-1-list`)
    expect(await violations(page)).toEqual([])
    await paste(page.getByRole('textbox', { name: w.paste }), a.flats.join('\n'))
    await expect(page.getByRole('textbox', { name: w.name })).toHaveValue(w.pile)
    // Until it starts, December can still be put right.
    await page.locator('.count-foot').getByRole('button', { name: w.back }).click()
    await page.locator('.count-times').click()
    await button(page, s.same).click()
    await expect(page.locator('.count-times')).toHaveCount(1)
    // Asked for once more, it is the same list that is gone on with.
    await countAgain(page)
    await expect(page.locator('.count-line')).toHaveCount(5)
    await button(page, w.start).click()
    await answerJanuary(page, language)

    // Side by side, the newest first, with their months over the marks.
    const columns = page.locator('.count-column')
    await expect(columns.locator('.count-end__yes')).toHaveText(['2', '4'])
    await expect(page.locator('.count-end__pile .count-side__name')).toHaveText([...a.months])
    const boxes = await Promise.all([0, 1].map(async (n) => (await columns.nth(n).boundingBox())!))
    expect(Math.abs(boxes[0]!.y - boxes[1]!.y)).toBeLessThan(2)
    expect(boxes[0]!.x < boxes[1]!.x).toBe(language === 'en')
    await page.getByRole('textbox', { name: s.write }).fill(s.sentence)
    await shot(page, `${language}-again-2-side-by-side`)
    expect(await violations(page)).toEqual([])
    await save(page)
    const then = await december(page)
    expect((await storedCount(page))?.piles?.[1]).toMatchObject({ name: w.pile, day: '2027-01-27' })

    // December: its repeats, its answers and its name.
    await expect(columns.nth(1).locator('.count-times')).toHaveText('×2')
    await expect(columns.nth(1).locator('button.count-times')).toHaveCount(0)
    await columns.nth(1).locator('.count-line__go').first().click()
    await expect(example(page)).toHaveText(s.flats[0])
    await expect(page.locator('.count-given')).toHaveText(w.yes)
    await expect(page.locator('.count-foot--answers').getByRole('button')).toHaveCount(1)
    for (const key of ['ArrowLeft', 'ArrowRight', 'y', 'n', 'Delete']) await page.keyboard.press(key)
    await expect(example(page)).toHaveText(s.flats[0])
    await shot(page, `${language}-again-3-december`)
    expect(await violations(page)).toEqual([])
    await page.getByRole('slider').press('ArrowDown')
    await page.getByRole('slider').press('ArrowDown')
    await expect(page.locator('.count-given')).toHaveText(w.no)
    await page.locator('.count-figure').click()

    // Find in project finds both names, and changes January's alone.
    await menu(page, 'Edit', /^Find in project/)
    await page.getByRole('textbox', { name: 'Find', exact: true }).fill(w.pile)
    await expect(page.locator('.fp-row').filter({ hasText: 'Pile' })).toHaveCount(2)
    await expect(page.locator('.fp-row').filter({ hasText: 'Pile' }).getByRole('checkbox')).toHaveCount(1)
    // From here too the command goes to a new list, and Back is to the end.
    await countAgain(page)
    await expect(page.locator('.count-name')).toHaveText(w.pile)
    await page.locator('.count-foot').getByRole('button', { name: w.back }).click()

    // January can still be changed.
    await columns.nth(0).locator('.count-line__go').first().click()
    await expect(answer(page, w.yes)).toHaveAttribute('aria-pressed', 'true')
    await page.locator('.count-figure').click()

    if (browserName === 'chromium') {
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
      await button(page, s.copy).click()
      await expect(page.getByText('Sentence copied.')).toBeVisible()
      const [sentence, ...lines] = (await page.evaluate(() => navigator.clipboard.readText())).split('\n')
      expect([sentence, lines.length]).toEqual([s.sentence, 2])
      for (const [n, line] of lines.entries()) expect(line).toMatch(a.lines[n]!)
    }

    // Written from: both are in the piece's proof, the newest first, and in the page Hand off makes.
    await writeFromIt(page, language).click()
    await page.getByRole('dialog', { name: 'Write from it' }).getByRole('button', { name: 'Create' }).click()
    await expect(page.locator('.ProseMirror .pc-source-passage')).toHaveText(s.sentence)
    await expect(page.locator('.mr-pane .proof--number')).toHaveCount(2)
    await expect(page.locator('.mr-pane .proof--example')).toHaveCount(9)
    await shot(page, `${language}-again-4-in-the-piece`)
    await save(page)
    await page.getByRole('button', { name: 'Hand off', exact: true }).click()
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Make the folder' }).click()])
    const zip = info.outputPath('folder.zip')
    await download.saveAs(zip)
    const out = info.outputPath('folder')
    extractZip(zip, out)
    const file = execFileSync('find', [out, '-name', '*count*.html'], { encoding: 'utf8' }).trim()
    const html = readFileSync(file, 'utf8')
    const places = [`>${a.came[0]}</p>`, a.days[0], a.flats[2], `>${a.came[1]}</p>`, a.days[1], s.flats[2]].map((text) => html.indexOf(text))
    expect(places.every((at, n) => at > (places[n - 1] ?? 0)), JSON.stringify(places)).toBe(true)
    const sheet = await page.context().newPage()
    await sheet.goto(`file://${file}`)
    if (process.env.COUNT_SHOTS) await sheet.screenshot({ path: `${process.env.COUNT_SHOTS}/${info.project.name}-${language}-again-5-count-page.png`, fullPage: true })
    await sheet.close()
    expect(await december(page)).toBe(then)
  })

  test(`${language}: a year of months in one count`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const server = new ShareStandIn(baseURL)
    const id = await onTheServer(server, months(language, 12, 100))
    const page = await enter(browser, server, server.person('ana'), { viewport: { width: 1440, height: 900 } })
    await page.goto(`/?project=${id}`)
    await expect(page.locator('.count-column')).toHaveCount(12, { timeout: 30_000 })
    const names = await page.locator('.count-end__pile .count-side__name').allTextContents()
    expect(new Set(names).size).toBe(12)
    expect(names[0]).toBe(language === 'en' ? 'November' : 'نوفمبر')
    await expect(page.locator('.count-pile').first()).toBeInViewport()
    await shot(page, `${language}-again-6-a-year`)
    expect(await violations(page)).toEqual([])
    // The page runs on to its side, the question stays, and nothing else moves.
    await page.locator('.count-ends').evaluate((el, by) => el.scrollBy(by, 0), language === 'en' ? 5000 : -5000)
    await expect(page.locator('.count-column').last()).toBeInViewport()
    await expect(page.locator('.count-end__ask')).toBeInViewport({ ratio: 0.95 })
    await shot(page, `${language}-again-7-a-year-ends`, ['paper'])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await expect(page.getByRole('menuitem', { name: 'Count again' })).toHaveAttribute('aria-disabled', 'true')
  })
}

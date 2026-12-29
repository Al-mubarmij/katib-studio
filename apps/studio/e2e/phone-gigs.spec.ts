/**
 * GIGS ON A PHONE (ADR 0262 SU-3; jobs 20 to 23): in a taxi at one in the morning with one thumb, and the same
 * lines the next day. No keyboard comes up until it is asked for, and a phone that locked comes back to the row.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectMark, gigDocument, gigsKept, NIGHT, press, sideOf, told } from './gigSeed'
import { errorsOf, pageOf, shot } from './notebookSeed'
import { boxOf, expectNoSidewaysScroll, longPress, topBarOf } from './phoneHelpers'
import { ACT, actDocuments, nameOf, writeAct } from './setSeed'
import { COMICS, jokesKept, type Comic } from './standUpSeed'

test.use({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' })
const violations = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).disableRules(['scrollable-region-focusable']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const groundOf = (locator: Locator) => locator.evaluate((one) => getComputedStyle(one).backgroundColor)
const home = (page: Page) => page.locator('.phone-project-screen')
const act = (page: Page, name: string) => page.getByRole('menuitem', { name, exact: true }).or(page.getByRole('dialog').getByRole('button', { name, exact: true })).first()
const typing = (page: Page) => page.evaluate(() => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName ?? '') && (document.activeElement as HTMLInputElement).type !== 'radio')
const setRows = (page: Page) => page.getByRole('list', { name: 'Jokes in the set' }).locator('[data-reorder-row]')

async function open(page: Page, comic: Comic, documents = actDocuments(comic)) {
  await page.addInitScript(() => localStorage.setItem('katib.preferences', JSON.stringify({ theme: 'paper' })))
  await writeAct(page, comic, documents)
  await page.locator('.phone-project').filter({ hasText: ACT[comic].project }).first().locator('.phone-item__main').tap()
  await expect(home(page)).toContainText(/Jokes\s*8/)
}

for (const comic of COMICS)
  test(`${comic}: off the stage in the dark, a thumb marks each joke and one line is written`, async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-17T23:40:00') })
    const errors = errorsOf(page)
    const w = NIGHT[comic]
    const name = (at: number) => nameOf(comic, at)
    const [jokes, set] = actDocuments(comic, [0, 1, 2, 3, 4, 5, 6, 7])
    await open(page, comic, [jokes!, { ...set!, place: w.club, day: '2026-12-17' }])
    await home(page).getByRole('button', { name: ACT[comic].set }).tap()
    await expect(page.locator('.st-phone__when')).toContainText(w.club)
    await shot(page, `${comic}-set-for-a-room`)
    await page.getByRole('button', { name: 'On stage' }).tap()
    const stage = page.getByRole('dialog', { name: /^On stage/ })
    for (let at = 0; at < 8; at += 1) await stage.locator('.line-by-line__stage').tap()
    // Past midnight, it is still the night it was.
    await page.clock.fastForward('45:00')
    await shot(page, `${comic}-all-told`, ['ink'])
    await stage.getByRole('button', { name: 'Done' }).tap()
    await expect(stage).toHaveCount(0)
    await expect(topBarOf(page)).toContainText(w.club)
    await expect(topBarOf(page)).toContainText(/17/)
    expect(await told(page).locator('.gg-name').allInnerTexts()).toEqual([0, 1, 2, 3, 4, 5, 6, 7].map(name))
    // Dark whatever the phone's own theme is, with the three presses a thumb's size, and no keyboard.
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('ink')
    // And drawn so before anything else asks for its colours: WebKit kept the light page under light words.
    expect(await groundOf(page.locator('.gg-phone'))).toBe(await groundOf(page.locator('body')))
    for (const box of await told(page).locator('.gg-mark').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().toJSON() as DOMRect))) {
      expect(box.height).toBeGreaterThanOrEqual(48)
      expect(box.width).toBeGreaterThanOrEqual(96)
    }
    for (const box of await told(page).locator('.gg-write').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().toJSON() as DOMRect))) expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
    for (const at of [0, 2, 3]) await press(page, name(at), 'Laugh')
    await press(page, name(1), 'No laugh')
    expect(await typing(page)).toBe(false)
    await expectNoSidewaysScroll(page, 'a gig')
    await page.evaluate(() => window.scrollTo(0, 0))
    await shot(page, `${comic}-after`, ['ink'])
    expect(await violations(page)).toEqual([])
    await press(page, name(6), 'Laugh')
    await page.getByRole('button', { name: `Write what was new in “${name(6)}”` }).tap()
    expect(await typing(page)).toBe(true)
    await page.keyboard.insertText(w.found)
    await expect(page.locator('.gg-writing')).toHaveValue(w.found)
    await shot(page, `${comic}-writing`, ['ink'])

    // The phone locks, and the page is lost.
    await page.waitForTimeout(700)
    await page.reload()
    const put = page.getByRole('button', { name: /^Restore/ })
    await expect(told(page).or(put).first()).toBeVisible()
    if (await put.isVisible()) await put.tap()
    await expect(told(page)).toBeVisible()
    await expectMark(page, name(6), 'Laugh')
    await expectMark(page, name(1), 'No laugh')
    await expect(told(page).getByRole('button', { name: w.found })).toBeInViewport()
    expect(await typing(page)).toBe(false)

    // Out of the gig the studio is light again, ground and words.
    await topBarOf(page).getByRole('button').first().tap()
    await expect(told(page)).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('paper')
    expect(await violations(page)).toEqual([])
    expect(errors).toEqual([])
  })

for (const comic of COMICS)
  test(`${comic}: the line goes into the joke with a thumb, and the joke has its nights`, async ({ page }) => {
    const errors = errorsOf(page)
    const w = NIGHT[comic]
    const name = (at: number) => nameOf(comic, at)
    const night = gigDocument(comic, { id: 'gig', place: w.club, day: '2026-12-17', about: w.about, told: [[1, 'no-laugh', w.more], [0, 'laugh', w.found], [2, 'laugh']] })
    await open(page, comic, [...actDocuments(comic), night])
    await shot(page, `${comic}-project`)
    await home(page).getByRole('button', { name: /^Gigs/ }).tap()
    await home(page).getByRole('button', { name: new RegExp(w.club) }).tap()
    await expect(told(page)).toBeVisible()
    // The next day it is as light as the rest of the studio.
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('paper')
    // An Arabic line stands at the right, in Safari too.
    if (comic !== 'mixed') expect(await sideOf(told(page).getByRole('button', { name: w.more }))).toBe(comic === 'ar' ? 'right' : 'left')
    await told(page).getByRole('button', { name: w.found }).tap()
    await page.waitForTimeout(400)
    await shot(page, `${comic}-line-pressed`)
    await act(page, 'File as a take').tap()
    await expect(told(page)).toContainText('Filed as a take')
    await expect.poll(async () => JSON.stringify((await jokesKept(page))?.sections?.[0])).toContain(JSON.stringify(w.found).slice(1, -1))
    await shot(page, `${comic}-gone-into-it`)
    await longPress(page, told(page).locator('.gg-name').first())
    await page.waitForTimeout(400)
    await shot(page, `${comic}-held`)
    await act(page, 'Remove from the gig').tap()
    await expect(told(page).locator('.gg-row')).toHaveCount(2)
    await page.getByRole('button', { name: 'Add jokes' }).tap()
    const sheet = page.getByRole('dialog', { name: 'Add jokes' })
    await sheet.getByRole('button', { name: new RegExp(`^${name(7).replace(/[.…?]/g, '.')}`) }).tap()
    await sheet.getByRole('button', { name: 'Close' }).tap()
    await expect(told(page).locator('.gg-row')).toHaveCount(3)
    await page.getByLabel('Place').first().scrollIntoViewIfNeeded()
    await shot(page, `${comic}-foot`)
    expect(await violations(page)).toEqual([])

    await told(page).getByRole('button', { name: 'Filed as a take' }).tap()
    await expect(pageOf(page).locator('.lt-line')).toBeVisible()
    await topBarOf(page).getByRole('button', { name: /^More/ }).first().tap()
    await act(page, 'Properties').tap()
    const sheetOf = page.getByRole('dialog', { name: 'Properties' })
    await sheetOf.getByText('Gigs', { exact: true }).scrollIntoViewIfNeeded()
    await expect(sheetOf).toContainText(w.club)
    await shot(page, `${comic}-joke`)
    expect(errors).toEqual([])
  })

test('a room, its day and what it has heard, typed under a set', async ({ page }) => {
  const errors = errorsOf(page)
  const w = NIGHT.en
  await open(page, 'en', [...actDocuments('en'), gigDocument('en', { id: 'gig', place: w.club, day: '2026-12-10', told: [[0, 'laugh'], [1, 'not-told']] })])
  await home(page).getByRole('button', { name: ACT.en.set }).tap()
  await page.getByLabel('Place').fill(w.club)
  await expect(setRows(page).nth(2)).toContainText('told here')
  await expect(setRows(page).nth(1)).not.toContainText('told here')
  await page.getByLabel('Place').blur()
  await page.evaluate(() => window.scrollTo(0, 0))
  await shot(page, 'told-here')
  const box = await boxOf(setRows(page).nth(2))
  expect(box.height).toBeGreaterThanOrEqual(48)
  await page.getByRole('button', { name: 'New gig' }).tap()
  await expect(told(page).locator('.gg-row')).toHaveCount(6)
  await expect.poll(async () => (await gigsKept(page)).length).toBe(2)
  expect(errors).toEqual([])
})

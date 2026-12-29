/**
 * A SET, IN ORDER AGAINST ITS MINUTES (ADR 0262 SU-2), by jobs 17, 18 and 19 of the design
 * (`docs/studio/reference/people-with-no-fixed-way-2026-12-27.md` §1), at the desk.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openLibrary } from './library'
import { errorsOf, pageOf, shot } from './notebookSeed'
import { ACT, actDocuments, nameOf, orderKept, writeAct } from './setSeed'
import { COMICS, save, type Comic } from './standUpSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const violations = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const menu = async (page: Page, ...names: string[]) => {
  await page.getByRole('menubar').first().getByRole('menuitem', { name: names[0]!, exact: true }).click()
  for (const name of names.slice(1)) await page.getByRole('menuitem', { name, exact: true }).click()
}
const grid = (page: Page) => page.getByRole('grid', { name: 'Jokes in the set' })
const rows = (page: Page) => grid(page).locator('tbody tr[data-reorder-row]')
const names = (page: Page) => rows(page).locator('.ep-title-line').allInnerTexts()
const starts = (page: Page) => rows(page).locator('td:first-child').allInnerTexts()
const foot = (page: Page) => grid(page).locator('tfoot tr')
const card = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const list = (page: Page) => page.getByRole('list', { name: 'Jokes to add' })
const tree = (page: Page, words: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${words}$`) }) }).first()

async function openSet(page: Page, comic: Comic, documents = actDocuments(comic)) {
  await writeAct(page, comic, documents)
  await page.getByText(ACT[comic].project, { exact: true }).first().click()
  await expect(pageOf(page)).toBeVisible()
  await toSet(page, comic)
}
async function toSet(page: Page, comic: Comic) {
  const node = tree(page, ACT[comic].set)
  if ((await node.count()) === 0) await tree(page, 'Sets').locator('.pt-twisty-hit').click()
  await node.click()
  await expect(grid(page)).toBeVisible()
}
const lift = async (page: Page, from: { x: number; y: number }, to: { x: number; y: number }) => {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + 4, from.y + 8, { steps: 3 })
  await page.mouse.move(to.x, to.y, { steps: 12 })
}
const middle = async (page: Page, at: number) => {
  const box = (await rows(page).nth(at).boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, height: box.height }
}

for (const comic of COMICS)
  test(`${comic}: the set is in order and ends inside its ten minutes, and a callback told too soon says so`, async ({ page }) => {
    const errors = errorsOf(page)
    await openSet(page, comic)
    const name = (at: number) => nameOf(comic, at)
    expect(await names(page)).toEqual([5, 1, 0, 2, 3, 4].map(name))
    expect((await starts(page)).slice(0, 5)).toEqual(['0:00', '1:00', '3:25', '5:00', '6:10'])
    // The unread joke's length is worked out from its words, so the end is about.
    await expect(rows(page).nth(5).locator('td').nth(1)).toHaveText(/^≈ 0:\d\d$/)
    await expect(foot(page)).toHaveText(/^≈ 7:\d\d.*Ends.*2:\d\d left$/s)
    await expect(rows(page).first()).toContainText(`Calls back to ${name(0)}, told later`)
    await expect(card(page, 'Set').getByLabel('Time on stage')).toHaveValue('10')
    await shot(page, `${comic}-set`)
    expect(await violations(page)).toEqual([])

    // The callback is dragged under the joke it calls.
    const from = await middle(page, 0)
    const to = await middle(page, 2)
    await lift(page, from, { x: to.x, y: to.y + to.height / 3 })
    await shot(page, `${comic}-dragging`)
    await page.mouse.up()
    await expect.poll(() => names(page)).toEqual([1, 0, 5, 2, 3, 4].map(name))
    await expect(rows(page).nth(2)).toContainText(new RegExp(`Calls back to ${name(0)}$`))
    await expect(rows(page).nth(2)).not.toContainText('told later')

    // One is dragged in from the list, to the place it is let go over.
    const beside = list(page).getByRole('listitem').filter({ hasText: name(7) })
    await beside.dragTo(rows(page).nth(1), { targetPosition: { x: 300, y: 4 } })
    await expect.poll(() => names(page)).toEqual([1, 7, 0, 5, 2, 3, 4].map(name))
    await list(page).getByRole('button', { name: `Add “${name(6)}” to the set` }).click()
    await expect(rows(page)).toHaveCount(8)
    await expect(foot(page)).toHaveText(/^≈ 10:\d\d.*Ends.*0:\d\d over$/s)
    await expect(card(page, 'Set')).toContainText('Over')
    await shot(page, `${comic}-over`)

    // The keys do the same: a move, a removal, and one Undo each.
    await rows(page).nth(1).focus()
    await page.keyboard.press('Alt+ArrowUp')
    await expect.poll(() => names(page)).toEqual([7, 1, 0, 5, 2, 3, 4, 6].map(name))
    await expect(rows(page).first()).toBeFocused()
    await page.keyboard.press('Delete')
    await expect(rows(page)).toHaveCount(7)
    await page.keyboard.press('ControlOrMeta+z')
    await expect(rows(page)).toHaveCount(8)
    await save(page)
    await expect.poll(() => orderKept(page)).toEqual([7, 1, 0, 5, 2, 3, 4, 6].map((at) => `joke-${at}`))
    await openLibrary(page)
    await page.getByText(ACT[comic].project, { exact: true }).first().click()
    await expect(page.getByRole('tree')).toBeVisible()
    await toSet(page, comic)
    await expect.poll(() => names(page)).toEqual([7, 1, 0, 5, 2, 3, 4, 6].map(name))
    expect(errors).toEqual([])
  })

test('a joke in a set is the joke itself: its words, its name, its callback, and what a cut leaves', async ({ page }) => {
  const errors = errorsOf(page)
  await openSet(page, 'en')
  // To the joke and back: more words make it longer than her read of it.
  await grid(page).getByRole('button', { name: 'The gym' }).click()
  const gym = pageOf(page).locator('.pc-para').filter({ hasText: 'I joined a gym' })
  await expect(gym).toBeVisible()
  await gym.click()
  await page.keyboard.press('End')
  await page.keyboard.insertText(' I said I was well, and they said that was not what the scales had told them in January.')
  await tree(page, ACT.en.set).click()
  await expect(rows(page).nth(4).locator('td').nth(1)).toHaveText(/^≈ [23]:\d\d$/)
  // What it calls back to, from beside the set.
  await rows(page).nth(4).click({ position: { x: 20, y: 10 } })
  await card(page, 'Calls back to').getByRole('button', { name: 'Choose a joke…' }).click()
  await page.getByRole('menu', { name: 'Calls back to' }).getByRole('menuitemcheckbox', { name: 'Goodbyes' }).or(page.getByRole('menuitem', { name: 'Goodbyes' })).first().click()
  await expect(rows(page).nth(4)).toContainText('Calls back to Goodbyes, not in this set')
  await shot(page, 'joke-beside')
  await card(page, 'Calls back to').getByRole('button', { name: 'Remove the callback to “Goodbyes”' }).click()
  await expect(rows(page).nth(4)).not.toContainText('Goodbyes')

  // Cut from Jokes, its row stays, greyed and with no length, until it is removed.
  await tree(page, 'Two alarms').click()
  await expect(card(page, 'Calls back to')).toBeVisible()
  // The page comes to the joke, and a menu closes under a page that moves.
  await page.waitForTimeout(900)
  await tree(page, 'Two alarms').click({ button: 'right' })
  await page.getByRole('menuitem', { name: /^(Remove|Cut|Delete)/ }).first().click()
  await tree(page, ACT.en.set).click()
  const gone = rows(page).nth(3)
  await expect(gone).toContainText('Two alarms')
  await expect(gone.locator('td').nth(1)).toHaveText('—')
  await expect(gone.getByRole('button')).toHaveCount(0)
  await shot(page, 'joke-cut')
  await gone.click({ button: 'right', position: { x: 200, y: 10 } })
  await page.getByRole('menuitem', { name: 'Remove from the set' }).click()
  await expect(rows(page)).toHaveCount(5)
  expect(errors).toEqual([])
})

test('a set begins empty with its name being typed, and Find in Jokes finds one by a word in it', async ({ page }) => {
  await writeAct(page, 'en')
  await page.getByText(ACT.en.project, { exact: true }).first().click()
  await expect(pageOf(page)).toBeVisible()
  await menu(page, 'File', 'New set')
  await expect(grid(page)).toContainText('No jokes yet.')
  await page.keyboard.type('Saturday')
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Name of the set')).toHaveValue('Saturday')
  await shot(page, 'new-set')
  await page.getByRole('searchbox', { name: 'Find in Jokes' }).fill('scales')
  await expect(list(page).getByRole('listitem')).toHaveCount(0)
  await page.getByRole('searchbox', { name: 'Find in Jokes' }).fill('officer')
  await expect(list(page).getByRole('listitem')).toHaveCount(1)
  await list(page).getByRole('listitem').dragTo(grid(page))
  await expect(rows(page)).toHaveCount(1)
  // No minutes were given, so nothing is left or over.
  await expect(foot(page)).toHaveText(/^2:25\s*Ends$/)
  await card(page, 'Set').getByLabel('Time on stage').fill('2')
  await expect(foot(page)).toContainText('0:25 over')
})

for (const comic of COMICS)
  test(`${comic}: on stage the next name is the largest, a tap goes on, and it comes back to the same joke`, async ({ page }) => {
    const errors = errorsOf(page)
    await openSet(page, comic, actDocuments(comic, [1, 0, 5, 2, 3, 4]))
    const name = (at: number) => nameOf(comic, at)
    await card(page, 'Set').getByRole('button', { name: 'On stage' }).click()
    const stage = page.getByRole('dialog', { name: /^On stage/ })
    const next = stage.locator('.is-next')
    await expect(next).toHaveText(name(1))
    await expect(stage.locator('.line-by-line__clock')).toHaveText('0:00')
    await expect(stage.locator('.line-by-line__at')).toHaveText('10:00')
    await shot(page, `${comic}-before`, ['ink'])
    await page.keyboard.press(' ')
    await expect(next).toHaveText(name(0))
    await stage.locator('.line-by-line__stage').click()
    await expect(next).toHaveText(name(5))
    await expect(stage.locator('.line-by-line__clock')).not.toHaveText('0:00')
    await shot(page, `${comic}-stage`, ['ink'])
    expect(await violations(page)).toEqual([])
    await page.keyboard.press('PageUp')
    await expect(next).toHaveText(name(0))
    await page.keyboard.press('PageDown')
    // The page is lost while she is on, and is up again where it was.
    await page.reload()
    await expect(next).toHaveText(name(5))
    await expect(stage.locator('.line-by-line__clock')).not.toHaveText('0:00')
    // Closed by a thumb, it waits to be asked for, and goes on.
    await stage.getByRole('button', { name: 'Close' }).click()
    await expect(stage).toHaveCount(0)
    await page.reload()
    await expect(grid(page)).toBeVisible()
    await expect(stage).toHaveCount(0)
    await menu(page, 'View', 'On stage')
    await expect(next).toHaveText(name(5))
    await stage.getByRole('button', { name: 'Start again' }).click()
    await expect(next).toHaveText(name(1))
    for (let at = 0; at < 6; at += 1) await page.keyboard.press('ArrowRight')
    await expect(next).toHaveCount(0)
    // With the last one begun, what is left is Done, which goes to the gig (SU-3); the set is told from its start again.
    await expect(stage.getByRole('button', { name: 'Next' })).toHaveCount(0)
    await expect(stage.getByRole('button', { name: 'Done' })).toBeVisible()
    await stage.getByRole('button', { name: 'Done' }).click()
    await expect(page.getByRole('button', { name: /^Write what was new in/ }).first()).toBeVisible()
    await toSet(page, comic)
    await card(page, 'Set').getByRole('button', { name: 'On stage' }).click()
    await expect(next).toHaveText(name(1))
    expect(errors).toEqual([])
  })

for (const comic of COMICS)
  test(`${comic}: the list for the floor is one sheet, as large as it goes`, async ({ page, browserName }) => {
    await openSet(page, comic, actDocuments(comic, [1, 0, 5, 2, 3, 4, 6, 7]))
    await page.evaluate(() => void (window.print = () => undefined))
    await card(page, 'Set').getByRole('button', { name: 'Print list' }).click()
    const sheet = page.locator('.st-printed')
    await expect(sheet.locator('li')).toHaveText([1, 0, 5, 2, 3, 4, 6, 7].map((at) => nameOf(comic, at)))
    expect(parseFloat(await sheet.evaluate((element) => element.style.fontSize))).toBeGreaterThanOrEqual(30)
    if (browserName !== 'chromium') return
    for (const format of ['A4', 'Letter'] as const) {
      const pdf = await page.pdf({ format, ...(process.env.NOTEBOOK_SHOTS && format === 'A4' ? { path: `${process.env.NOTEBOOK_SHOTS}/${comic}-printed.pdf` } : {}) })
      expect(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1)
    }
  })

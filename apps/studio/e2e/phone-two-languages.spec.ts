/** A joke in two languages on a phone (ADR 0262 SU-4; job 22): the other one is begun from Properties, and
 *  from either the other is one touch away, over the page. */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { errorsOf, pageOf, shot, typeLines } from './notebookSeed'
import { boxOf, expectNoSidewaysScroll, expectTargets, topBarOf } from './phoneHelpers'
import { ACT, actDocuments, nameOf, writeAct } from './setSeed'
import { COMICS, type Comic } from './standUpSeed'
import { OTHER, otherOf, tiesKept } from './twoSeed'

test.use({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' })
const violations = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).disableRules(['scrollable-region-focusable']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const home = (page: Page) => page.locator('.phone-project-screen')
const sheet = (page: Page, name: string) => page.getByRole('dialog', { name })
const line = (page: Page, comic: Comic, at: number) => pageOf(page).locator('p').filter({ hasText: ACT[comic].jokes[at]![1] })
const blur = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())

/** Properties of the joke touched, from its own ⋯. */
async function properties(page: Page, comic: Comic, at: number) {
  await line(page, comic, at).tap()
  await pageOf(page).getByRole('button', { name: `More actions for “${nameOf(comic, at)}”` }).tap()
  await page.getByRole('menuitem', { name: 'Properties' }).or(page.getByRole('dialog').getByRole('button', { name: 'Properties' })).first().tap()
  const about = page.locator('.phone-properties')
  await about.getByRole('button', { name: 'New joke' }).scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  return about
}

for (const comic of COMICS)
  test(`${comic}: the other one is begun from the first, and each is one touch from the other`, async ({ page }) => {
    const errors = errorsOf(page)
    const w = OTHER[comic]
    const first = nameOf(comic, 1)
    const body = ACT[comic].jokes[1]![1]
    await writeAct(page, comic, actDocuments(comic))
    await page.locator('.phone-project').filter({ hasText: ACT[comic].project }).first().locator('.phone-item__main').tap()
    await home(page).getByRole('button', { name: /^Jokes/ }).tap()
    const about = await properties(page, comic, 1)
    await shot(page, `two-${comic}-properties`, ['paper'])
    await about.getByRole('button', { name: 'New joke' }).tap()
    await expect(pageOf(page)).toBeFocused()
    await page.waitForTimeout(400)
    await typeLines(page, w.lines)
    await expect(otherOf(page, first)).toBeVisible()
    await expectTargets(pageOf(page).locator('.ol-row').last())
    await shot(page, `two-${comic}-page`)
    await expectNoSidewaysScroll(page, 'a joke in two languages')
    await blur(page)
    await otherOf(page, first).tap()
    await expect(sheet(page, first)).toContainText(body)
    await page.waitForTimeout(500)
    expect((await boxOf(sheet(page, first))).y).toBeGreaterThan(200)
    await shot(page, `two-${comic}-beside`)
    expect(await violations(page)).toEqual([])
    // In full, it is the page, and the one she left is under its name.
    await sheet(page, first).getByRole('button', { name: /^More|^Show/ }).first().tap()
    await page.getByRole('menuitem', { name: 'Open in full' }).tap()
    await expect(sheet(page, first)).toHaveCount(0)
    await expect(line(page, comic, 1)).toBeInViewport()
    await otherOf(page, w.name).tap()
    await expect(sheet(page, w.name)).toContainText(w.lines.at(-1)!)
    await expect.poll(() => tiesKept(page)).toEqual([[1, 2]])
    expect(errors).toEqual([])
  })

test('two there already are tied from a list and parted, and a set with both says so', async ({ page }) => {
  const errors = errorsOf(page)
  const name = (at: number) => nameOf('mixed', at)
  await writeAct(page, 'mixed', actDocuments('mixed'))
  await page.locator('.phone-project').filter({ hasText: ACT.mixed.project }).first().locator('.phone-item__main').tap()
  await home(page).getByRole('button', { name: /^Jokes/ }).tap()
  const about = await properties(page, 'mixed', 0)
  // Over the one for a callback, which has the same words.
  await about.getByRole('button', { name: 'Choose a joke…' }).first().tap()
  await page.waitForTimeout(400)
  await shot(page, 'two-choose', ['paper'])
  await page.locator('.phone-properties').getByRole('button', { name: name(1), exact: true }).tap()
  // Back on Properties, the other's name opens it over the page.
  await about.getByRole('button', { name: name(1), exact: true }).tap()
  await expect(sheet(page, name(1))).toContainText('wedding')
  await sheet(page, name(1)).getByRole('button', { name: 'Close the joke pane' }).tap()
  await topBarOf(page).getByRole('button', { name: /Back to/ }).tap()
  await home(page).getByRole('button', { name: ACT.mixed.set }).tap()
  const rows = page.getByRole('list', { name: 'Jokes in the set' }).locator('[data-reorder-row]')
  await expect(rows.filter({ hasText: 'Same joke as' })).toHaveCount(2)
  await page.waitForTimeout(300)
  await shot(page, 'two-set')
  await expectNoSidewaysScroll(page, 'a set with both')
  expect(errors).toEqual([])
})

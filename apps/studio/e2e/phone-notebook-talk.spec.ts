/** Points one at a time, and four notes read one after another, on a phone, upright and on its side (ADR 0262
 *  NB-5; drawing 10, jobs 13 and 14). */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'
import { errorsOf, expectPoint, LANGUAGES, seedTalk, shot, TALK, type NoteLanguage } from './notebookSeed'
import { expectNoSidewaysScroll, expectTargets, topBarOf } from './phoneHelpers'

test.use({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' })
const rowOf = (page: Page, words: string) => page.locator('.phone-note').filter({ hasText: words }).getByRole('button').first()
const violations = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
async function list(page: Page, language: NoteLanguage) {
  await openLibrary(page)
  await seedTalk(page, language)
  await reloadInLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).tap()
  await expect(rowOf(page, TALK[language].name)).toBeVisible()
}

for (const language of LANGUAGES) {
  const w = TALK[language]
  test(`${language}: a tap goes on, on its side too, and closing comes back to the page`, async ({ page }) => {
    await list(page, language)
    const errors = errorsOf(page)
    await rowOf(page, w.name).tap()
    await topBarOf(page).getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitem', { name: 'Points', exact: true }).tap()
    await expectPoint(page, w.name, w.points[0], '')
    const stage = page.locator('.line-by-line__stage')
    for (const at of [0, 1, 2]) {
      await stage.tap()
      await expectPoint(page, w.points[at]!, w.points[at + 1]!, `${at + 1} of 5`)
    }
    await expectTargets(page.locator('.line-by-line'))
    await shot(page, `${language}-points`, ['ink'])
    expect(await violations(page)).toEqual([])
    await page.setViewportSize({ width: 667, height: 375 })
    await page.getByRole('button', { name: 'Previous' }).tap()
    await expectPoint(page, w.points[1], w.points[2], '2 of 5')
    await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeInViewport({ ratio: 1 })
    await expectNoSidewaysScroll(page, 'points on its side')
    await shot(page, `${language}-points-on-its-side`, ['ink'])
    await page.goBack()
    await expect(page.getByRole('dialog', { name: 'Points' })).toHaveCount(0)
    await expect(page.locator('.ProseMirror').first()).toContainText(w.points[4])
    expect(errors).toEqual([])
  })

  test(`${language}: four chosen in the list are read one after another, and the list is back`, async ({ page }) => {
    await list(page, language)
    const errors = errorsOf(page)
    const names = [w.name, ...w.others.map(([title]) => title)]
    await topBarOf(page).getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitem', { name: 'Select notes' }).tap()
    for (const name of names) await rowOf(page, name).tap()
    await shot(page, `${language}-several-chosen`)
    await page.getByRole('button', { name: 'Teleprompter' }).tap()
    const screen = page.getByRole('dialog', { name: 'Teleprompter' })
    await expect(screen.locator('.tp-cue')).toHaveText(names.map((name) => `[${name}]`))
    // A point is a line of its own, with a full stop or without one.
    await expect(screen.locator('.tp-block').first().locator('.tp-line')).toHaveText([w.name, ...w.points])
    await expect(screen.locator('.phone-bar')).toContainText('1 of 4')
    await shot(page, `${language}-several-read`, ['ink'])
    expect(await violations(page)).toEqual([])
    await screen.getByRole('button', { name: 'Next note' }).tap()
    await expect(screen.locator('.phone-bar')).toContainText('2 of 4')
    await expect(screen.locator('.phone-bar')).toContainText(names[1]!)
    await screen.getByRole('button', { name: 'Teleprompter settings' }).tap()
    await expect(page.getByText('Cue line')).toBeVisible()
    await expect(page.getByText('Rehearse timings')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await screen.getByRole('button', { name: 'Done' }).tap()
    await expect(screen).toHaveCount(0)
    await expect(rowOf(page, w.name)).toBeVisible()
    expect(errors).toEqual([])
  })
}

/** A comic's jokes on a phone (ADR 0262 SU-1; jobs 16 and 17): another ending in a taxi, and a note that is a joke. */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { errorsOf, notesKept, pageOf, shot, typeLines } from './notebookSeed'
import { expectNoSidewaysScroll, expectTargets, newProjectByTouch, openStudio, selectWordsIn, topBarOf } from './phoneHelpers'
import { COMICS, expectTold, JOKE, jokesKept, lineOnPage, stepsOf, typeWords } from './standUpSeed'

test.use({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' })
const violations = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).disableRules(['scrollable-region-focusable']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const more = (page: Page) => topBarOf(page).getByRole('button', { name: /^More/ }).tap()
const row = (page: Page, name: string | RegExp) => page.getByRole('menuitem', { name }).or(page.getByRole('menuitemcheckbox', { name })).or(page.getByRole('dialog').getByRole('button', { name })).first()

/** Selected by a held finger, and kept from the Insert over the keyboard. */
async function keepAnother(page: Page, words: string): Promise<void> {
  await pageOf(page).focus()
  await selectWordsIn(page, '.ProseMirror', words)
  await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
  await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: 'Add take of the selection' }).tap()
  await expect(stepsOf(page)).toBeVisible()
}

for (const comic of COMICS) {
  const w = JOKE[comic]
  test(`${comic}: another ending is kept, stepped through on the page and chosen in Properties`, async ({ page }) => {
    const errors = errorsOf(page)
    await openStudio(page)
    await newProjectByTouch(page, 'Stand-up')
    await pageOf(page).locator('.pc-para').first().tap()
    await typeLines(page, w.lines)
    await keepAnother(page, w.told)
    await typeWords(page, w.kept)
    await expectTold(page, w.kept, 'Take 2 of 2')
    await expectTargets(pageOf(page).locator('.lt-steps'))
    await shot(page, `${comic}-kept`)
    await stepsOf(page).getByRole('button', { name: 'Next take' }).tap()
    await expectTold(page, w.told, 'Take 1 of 2')
    await expectNoSidewaysScroll(page, 'a line with takes')
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await more(page)
    await row(page, 'Properties').tap()
    const sheet = page.locator('.phone-properties')
    await expect(sheet.getByRole('heading', { name: 'Takes of a line' })).toBeVisible()
    await sheet.getByRole('heading', { name: 'Takes of a line' }).scrollIntoViewIfNeeded()
    await page.waitForTimeout(400)
    await shot(page, `${comic}-properties`)
    expect(await violations(page)).toEqual([])
    await sheet.getByRole('button', { name: w.kept }).tap()
    await expect(lineOnPage(page)).toHaveText(w.kept)
    expect(errors).toEqual([])
  })
}

for (const comic of ['ar', 'en'] as const)
  test(`${comic}: a note is a joke, from the page's More, and Undo brings it back`, async ({ page }) => {
    const w = JOKE[comic]
    const errors = errorsOf(page)
    await openStudio(page)
    await page.getByRole('button', { name: 'New note' }).tap()
    await typeLines(page, w.lines)
    await page.waitForTimeout(1200)
    for (const again of [false, true]) {
      await more(page)
      await row(page, /^Turn into/).tap()
      await page.waitForTimeout(400)
      if (!again) await shot(page, `${comic}-turn-into`)
      await row(page, 'Joke').tap()
      await expect(page.getByText(/^Moved to .?Stand-up.?$/)).toBeVisible()
      await expect.poll(async () => (await jokesKept(page))?.sections?.map(({ body }) => body.split(/\n+/))).toEqual([[...w.lines]])
      if (again) break
      await page.getByRole('button', { name: 'Undo', exact: true }).last().tap()
      await expect.poll(async () => (await notesKept(page)).length).toBe(1)
      await expect(pageOf(page)).toContainText(w.lines[2])
    }
    await expect(pageOf(page).locator('p').first()).toBeInViewport()
    await shot(page, `${comic}-a-joke`)
    // The project's own screen has the page and how many are on it, and makes a new one.
    await topBarOf(page).getByRole('button', { name: /Back to/ }).tap()
    await expect(page.locator('.phone-project-screen')).toContainText(/Jokes\s*1/)
    await page.locator('.phone-project-screen').getByRole('button', { name: 'Add' }).tap()
    await page.waitForTimeout(400)
    await shot(page, `${comic}-the-project`)
    await page.getByRole('menuitem', { name: 'New joke' }).tap()
    await expect(pageOf(page)).toBeFocused()
    await typeWords(page, w.kept)
    await expect.poll(() => pageOf(page).locator('p').allInnerTexts()).toEqual([...w.lines, w.kept])
    expect(errors).toEqual([])
  })

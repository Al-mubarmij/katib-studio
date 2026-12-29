/** A day on a note, and the days once there is one, on a phone (ADR 0262 NB-4; drawing 05, jobs 10 and 11). */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { storedDocuments } from './countSeed'
import { openLibrary, reloadInLibrary } from './library'
import { DAYS, errorsOf, LANGUAGES, NOW, seedDays, shot, type NoteLanguage } from './notebookSeed'
import { expectNoSidewaysScroll, longPress, topBarOf } from './phoneHelpers'

test.use({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' })
const calendarRow = (page: Page) => page.getByRole('button', { name: /^Calendar/ })
const rowOf = (page: Page, words: string) => page.locator('.phone-note').filter({ hasText: words.slice(0, 18) }).getByRole('button').first()
const kept = async (page: Page, id: string) => (await storedDocuments(page)).find((one) => one.id === id) as { day?: string } | undefined
async function list(page: Page, language: NoteLanguage, planned: boolean) {
  await page.clock.install({ time: NOW })
  await openLibrary(page)
  await seedDays(page, language, planned)
  await reloadInLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).tap()
  await expect(rowOf(page, DAYS[language].sunday)).toBeVisible()
}

for (const language of LANGUAGES) {
  const w = DAYS[language]
  test(`${language}: a day from the page's More brings the Calendar, and from the row's menu takes it away`, async ({ page }) => {
    await list(page, language, false)
    const errors = errorsOf(page)
    await expect(calendarRow(page)).toHaveCount(0)
    await rowOf(page, w.sunday).tap()
    await topBarOf(page).getByRole('button', { name: 'More' }).tap()
    await shot(page, `${language}-more-day`)
    await page.getByRole('menuitem', { name: 'Choose a day…' }).tap()
    await page.getByLabel(`Day of “${w.sunday}”`).fill('2027-01-03')
    await expect.poll(async () => (await kept(page, 'd1'))?.day).toBe('2027-01-03')
    await page.getByLabel(`Day of “${w.sunday}”`).press('Enter')
    await topBarOf(page).getByRole('button', { name: /^Back to/ }).tap()
    await expect(calendarRow(page)).toContainText('1')
    await longPress(page, rowOf(page, w.sunday))
    await expect(page.getByRole('menuitem')).toHaveText(['Choose a day…', 'Take off this day', 'Move to a folder…', 'Move to trash'])
    await page.getByRole('menuitem', { name: 'Take off this day' }).tap()
    await expect(calendarRow(page)).toHaveCount(0)
    await expect.poll(async () => (await kept(page, 'd1'))?.day).toBeUndefined()
    expect(errors).toEqual([])
  })

  test(`${language}: the days with something on them, and the rest behind one row`, async ({ page }) => {
    await list(page, language, true)
    const errors = errorsOf(page)
    await shot(page, `${language}-calendar-row`)
    await calendarRow(page).tap()
    await expect(topBarOf(page).getByRole('heading', { name: 'Calendar' })).toBeVisible()
    const days = page.locator('.phone-note-day')
    await expect(days).toHaveText([/28.*today/, /29.*tomorrow/, /31/, /2.*January/])
    await expect(page.getByRole('region', { name: '29' })).toContainText('9:00 AM')
    await expect(rowOf(page, w.out)).toContainText('Published')
    await expectNoSidewaysScroll(page, 'the days')
    await shot(page, `${language}-calendar`)
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
    await page.getByRole('button', { name: /^No day/ }).tap()
    await expect(page.locator('.phone-note')).toHaveCount(2)
    await longPress(page, rowOf(page, w.none))
    await page.getByRole('menuitem', { name: 'Choose a day…' }).tap()
    await page.getByLabel(`Day of “${w.none}”`).fill('2026-12-30')
    await expect(page.locator('.phone-note')).toHaveCount(1)
    await expect.poll(async () => (await kept(page, 'd5'))?.day).toBe('2026-12-30')
    await page.goBack()
    await expect(days).toHaveCount(5)
    // Into one and back to the days it was opened from.
    await rowOf(page, w.film).tap()
    await expect(page.locator('.ProseMirror').first()).toContainText(w.film)
    await topBarOf(page).getByRole('button', { name: /^Back to/ }).tap()
    await expect(days).toHaveCount(5)
    await topBarOf(page).getByRole('button', { name: 'Back to the Notebook' }).tap()
    await expect(calendarRow(page)).toContainText('4')
    expect(errors).toEqual([])
  })
}

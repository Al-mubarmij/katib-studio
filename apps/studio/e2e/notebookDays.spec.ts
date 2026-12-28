/**
 * A DAY ON A NOTE, AND THE CALENDAR WHEN THERE IS ONE (ADR 0262 NB-4), by jobs 10 and 11 of the design
 * (`docs/studio/reference/people-with-no-fixed-way-2026-12-27.md` §1), at the desk.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { storedDocuments, type Kept } from './countSeed'
import { openLibrary, reloadInLibrary } from './library'
import { DAYS, errorsOf, LANGUAGES, NOW, pageOf, seedDays, shot, type NoteLanguage } from './notebookSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const side = (page: Page) => page.getByRole('region', { name: 'Notebook' })
const calendarRow = (page: Page) => side(page).getByRole('button', { name: /^Calendar/ })
const day = (page: Page, on: string) => page.locator(`.cal-grid [data-day="${on}"]`)
const card = (page: Page, words: string) => page.locator('.cal-stage [data-post]').filter({ hasText: words })
const kept = async (page: Page, id: string) => (await storedDocuments(page)).find((one): one is Kept & { day?: string } => one.id === id)

async function opened(page: Page, language: NoteLanguage, planned = true) {
  await page.clock.install({ time: NOW })
  await openLibrary(page)
  await seedDays(page, language, planned)
  await reloadInLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toContainText(DAYS[language].sunday)
}
async function carry(page: Page, from: Locator, to: Locator) {
  const [a, b] = [(await from.boundingBox())!, (await to.boundingBox())!]
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(a.x + a.width / 2 + 8, a.y + a.height / 2 + 8, { steps: 3 })
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 })
  await page.mouse.up()
}

for (const language of LANGUAGES) {
  const w = DAYS[language]
  test(`${language}: a writer who never plans sees no calendar; the first day brings it, and the last takes it away`, async ({ page }) => {
    await opened(page, language, false)
    const errors = errorsOf(page)
    await expect(calendarRow(page)).toHaveCount(0)
    await expect(side(page).getByRole('button', { name: /^Published/ })).toBeVisible()
    // The arrow by Copy, and the day in the device's own picker. Today can be picked.
    await page.getByRole('button', { name: 'More options' }).click()
    await page.getByRole('menuitem', { name: 'Choose a day…' }).click()
    const picker = page.getByLabel(`Day of “${w.sunday}”`)
    await expect(picker).toBeFocused()
    await expect(picker).toHaveValue('')
    await picker.fill('2026-12-28')
    await expect(page.getByText(/moved to/).last()).toContainText('Monday, December 28')
    await picker.press('Escape')
    await expect(calendarRow(page)).toHaveText(/1$/)
    await expect.poll(async () => (await kept(page, 'd1'))?.day).toBe('2026-12-28')
    await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
    await expect(calendarRow(page)).toHaveCount(0)
    await expect.poll(async () => (await kept(page, 'd1'))?.day).toBeUndefined()
    // One that is not open, from its own row, and off again.
    const row = side(page).getByRole('button', { name: w.books.slice(0, 12) })
    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Choose a day…' }).click()
    await page.getByLabel(`Day of “${w.books}”`).fill('2027-01-03')
    await page.getByLabel(`Day of “${w.books}”`).press('Escape')
    await expect(calendarRow(page)).toHaveText(/1$/)
    await expect.poll(async () => (await kept(page, 'd3'))?.day).toBe('2027-01-03')
    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Take off this day' }).click()
    await expect(calendarRow(page)).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test(`${language}: the promise stands on its day, what went out on the day it did, and the rest are one closed row`, async ({ page }) => {
    await opened(page, language)
    const errors = errorsOf(page)
    await expect(calendarRow(page)).toHaveText(/3$/)
    await calendarRow(page).click()
    await expect(calendarRow(page)).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('December 2026')
    await expect(day(page, '2026-12-29')).toContainText(w.sunday)
    await expect(day(page, '2026-12-29')).toContainText('9:00 AM')
    await expect(day(page, '2026-12-31')).toContainText('TikTok')
    await expect(day(page, '2027-01-02')).toContainText(w.books)
    await expect(day(page, '2026-12-28')).toContainText('Published')
    const none = page.getByRole('region', { name: 'No day' })
    await expect(none.getByRole('button', { name: /^No day/ })).toHaveAttribute('aria-expanded', 'false')
    await expect(none).toContainText('2')
    for (const word of ['All platforms', 'Feed', 'Stage', 'posts', 'streak']) await expect(page.locator('.cal-stage')).not.toContainText(word)
    await shot(page, `${language}-calendar`)
    expect((await new AxeBuilder({ page }).include('.cal-stage').include('.nb-side').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
    // By hand to another day; what went out stays where it is.
    await carry(page, card(page, w.sunday), day(page, '2026-12-30'))
    await expect(day(page, '2026-12-30')).toContainText(w.sunday)
    await expect.poll(async () => (await kept(page, 'd1'))?.day).toBe('2026-12-30')
    await carry(page, card(page, w.out), day(page, '2026-12-30'))
    await expect(day(page, '2026-12-28')).toContainText(w.out)
    // One from the foot onto a day, and by the keyboard a day on.
    await none.getByRole('button', { name: /^No day/ }).click()
    await shot(page, `${language}-calendar-no-day`)
    await carry(page, card(page, w.none), day(page, '2026-12-29'))
    await expect(day(page, '2026-12-29')).toContainText(w.none)
    await expect(calendarRow(page)).toHaveText(/4$/)
    await card(page, w.none).focus()
    await page.keyboard.press('Alt+ArrowRight')
    await expect(day(page, '2026-12-30')).toContainText(w.none)
    await page.keyboard.press('ControlOrMeta+z')
    await expect(day(page, '2026-12-29')).toContainText(w.none)
    // Its own menu, with nothing of a Campaign's in it; one press opens the page, and the list goes back to it.
    await card(page, w.film).click({ button: 'right' })
    await expect(page.getByRole('menu').getByRole('menuitem')).toHaveText(['Open', 'Move to…', 'Take off this day'])
    await page.keyboard.press('Escape')
    await card(page, w.film).click()
    await expect(page.locator('.cal-stage')).toHaveCount(0)
    await expect(page.locator('.ProseMirror').first()).toContainText(w.film)
    await expect.poll(async () => (await kept(page, 'd5'))?.day).toBe('2026-12-29')
    expect(errors).toEqual([])
  })
}

test('a note is started on a day, its day and hour are in the Inspector, and one that goes out leaves the plan', async ({ page }) => {
  await opened(page, 'en')
  await calendarRow(page).click()
  await day(page, '2026-12-30').hover()
  await page.getByRole('button', { name: 'New note on Wednesday, December 30' }).click()
  await expect(page.getByRole('menu').getByRole('menuitem')).toContainText(['Note', 'Instagram'])
  await page.getByRole('menuitem', { name: 'Note', exact: true }).click()
  await expect(pageOf(page)).toBeFocused()
  await page.keyboard.type('The lift stopped at the third floor', { delay: 12 })
  await expect(calendarRow(page)).toHaveText(/4$/)
  await page.getByRole('menubar').getByRole('menuitem', { name: 'View', exact: true }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Properties' }).or(page.getByRole('menuitem', { name: 'Properties' })).click()
  const facts = page.getByRole('region', { name: 'Document' })
  await expect(facts.getByLabel('Day')).toHaveValue('2026-12-30')
  await facts.getByLabel('Hour').fill('20:30')
  await shot(page, 'day-in-properties')
  await expect.poll(async () => (await storedDocuments(page)).filter((one) => (one as { hour?: string }).hour === '20:30').length).toBe(1)
  // Out: it stands on the day it went out and is not in the count, and back it has the day it had.
  await page.getByRole('button', { name: 'More options' }).click()
  await page.getByRole('menuitem', { name: 'Mark as published' }).click()
  await expect(calendarRow(page)).toHaveText(/3$/)
  await expect(facts.getByLabel('Day')).toHaveCount(0)
  await calendarRow(page).click()
  await expect(day(page, '2026-12-28')).toContainText('The lift stopped')
  await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
  await expect(day(page, '2026-12-30')).toContainText('The lift stopped')
  // Another platform's version of a planned one has no day of its own.
  await card(page, DAYS.en.sunday).click()
  await page.getByRole('menubar').getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Also for' }).hover()
  await page.getByRole('menuitemcheckbox', { name: 'Instagram · Post' }).click()
  await expect.poll(async () => (await storedDocuments(page)).filter(({ formatId }) => formatId === 'format.instagram-post').map((one) => (one as { day?: string }).day)).toEqual([undefined])
})

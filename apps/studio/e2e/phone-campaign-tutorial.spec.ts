/**
 * THE CAMPAIGN'S TUTORIAL ON A PHONE (ADR 0034 addendum 6): a phone's first screen names both tutorials, and what
 * this one leaves to be mended is mended by touch. The desk's walk is `campaignTutorial.spec.ts`. `SHOTS=1` keeps
 * the pictures.
 */
import { expect, test, type Page } from '@playwright/test'
import { ASKED, BORN, CHANGED, kept, OPEN, PROJECT, ROAST_DAY, shot, writeOver, writing } from './campaignTutorialHelpers'
import { bar, expectNoSidewaysScroll, openInstrument, openStudio, runPaletteCommand, topBarOf } from './phoneHelpers'

test.use({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })

const row = (page: Page, name: string | RegExp) => page.locator('.phone-item__main').filter({ hasText: name, visible: true }).first()
const screen = (page: Page) => page.locator('.phone-instrument').filter({ visible: true }).last()

/** The project's own screen, however many screens are over it: a page, a fact, a folder's list. */
async function home(page: Page): Promise<void> {
  const back = page.locator('.phone-bar:visible').getByRole('button', { name: /^Back to/ }).last()
  await expect(async () => {
    const name = await back.getAttribute('aria-label', { timeout: 1000 })
    if (name !== 'Back to the Library') await back.tap({ timeout: 1000 })
    await page.waitForTimeout(300)
    expect(name).toBe('Back to the Library')
  }).toPass({ intervals: [100], timeout: 20_000 })
}

test('asked for on the first screen, and what it leaves to be mended is mended', async ({ page }) => {
  test.setTimeout(60_000)
  page.setDefaultTimeout(12_000)
  await page.clock.setSystemTime(BORN)
  await openStudio(page)
  await expect(page.locator('.phone-library__tutorial')).toHaveText(['Open the YouTube video tutorial project', OPEN])
  await shot(page, 'library')
  await topBarOf(page).getByRole('button', { name: 'More' }).tap()
  await expect(page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: OPEN })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('.phone-library__tutorial', { hasText: OPEN }).tap()
  await expect(writing(page)).toContainText('We roast your coffee after you order it.')
  await shot(page, 'first-screen')
  await home(page)
  expect((await kept(page)).pages).toBe(55)
  await expectNoSidewaysScroll(page, 'the project')
  await shot(page, 'project')

  // 1. The line that Lina approved goes back.
  await row(page, /^Landing page/).tap()
  await page.locator('.phone-item__main').filter({ hasText: 'صفحة الافتتاح', visible: true }).last().tap()
  const roast = writing(page).locator('[data-section-id]').filter({ hasText: 'يوم التحميص' })
  const notes = page.locator('.an-note')
  await expect(roast).toContainText(ROAST_DAY.now)
  await notes.first().getByRole('button', { name: 'Compare' }).tap()
  await shot(page, 'arabic-page')
  await notes.first().getByRole('button', { name: 'Put back' }).tap()
  await expect(roast).toContainText(ROAST_DAY.was)
  await expectNoSidewaysScroll(page, 'the Arabic page')

  // 2. The price.
  await home(page)
  await openInstrument(page, 'Facts')
  await shot(page, 'facts')
  await row(page, '109 riyals').tap()
  await expect(screen(page).getByText('Still 89').first()).toBeVisible()
  await shot(page, 'the-price')
  await row(page, 'إعلان البحث').tap()
  await expect(writing(page)).toContainText('بـ89 ريالًا')
  await writeOver(page, '89 ريالًا', '109 ريالات')

  // 3 and 4. What waits.
  await home(page)
  await page.getByRole('region', { name: 'Catch up' }).getByRole('button', { name: 'Show all' }).tap()
  for (const words of ASKED) await expect(screen(page)).toContainText(words)
  await shot(page, 'catch-up')
  await screen(page).getByRole('region', { name: 'For you' }).getByRole('button').first().tap()
  const sheet = page.locator('.phone-comments-sheet').first()
  await expect(sheet).toContainText('is wrong twice')
  await sheet.getByRole('button', { name: 'Resolve', exact: true }).tap()
  await sheet.getByRole('button', { name: 'Close' }).tap()
  await writeOver(page, 'طازة كل يوم', 'محمّصة كل أربعاء')

  // 5. What changed since Sara's folder.
  await runPaletteCommand(page, 'Hand off')
  await expect(row(page, /^For/)).toContainText('Sara')
  await shot(page, 'hand-off')
  await row(page, /^What changed/).tap()
  for (const title of CHANGED) await expect(screen(page)).toContainText(title)
  await expectNoSidewaysScroll(page, 'What changed')
  await shot(page, 'what-changed')
  await bar(page).getByRole('button', { name: /^Back/ }).tap()

  // 6. The two days left open.
  await home(page)
  await openInstrument(page, 'Calendar').catch(() => undefined)
  for (const [date, note] of [['24', 'Left open: what the first customers write.'], ['26', 'Left open.']] as const) {
    await page.locator(`.cal-dot-day[data-day="2027-03-${date}"]`).tap()
    await expect(page.locator('.cal-phone section').first()).toContainText(note)
    await expect(page.locator('.cal-phone section').first().locator('[data-post]')).toHaveCount(0)
  }
  await shot(page, 'calendar')

  // An email in its inbox, in each language.
  await home(page)
  await row(page, /^Emails/).tap()
  await page.locator('.phone-item__main').filter({ hasText: 'البريد 3: فتحنا', visible: true }).last().tap()
  await expect(writing(page)).toContainText('كتبنا لك أنه 89')
  await shot(page, 'email-arabic')
  await expect.poll(async () => { const { words } = await kept(page); return [words.includes(ROAST_DAY.was), words.includes('بـ89 ريالًا'), words.includes('طازة كل يوم')] }).toEqual([true, false, false])
  await home(page)
  await page.locator('.phone-bar').first().getByRole('button', { name: 'Back to the Library' }).tap()
  await expect(row(page, PROJECT)).toBeVisible()
})

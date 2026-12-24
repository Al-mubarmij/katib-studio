/**
 * A FINAL ARABIC LETTER IS WHOLE ON A PHONE (ADR 0247, ADR 0094). A row's line is set tight and cut
 * short at its end when it is too long; the dots under a final «ي» and a mark under a letter hang
 * below such a line, and were cut with it. The check looks at the ink: a row is the same picture
 * with its lines not cut at all. A name too long for its row still ends inside it.
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { openInstrument, openStudio, openTutorial, projectNamed } from './phoneHelpers'

const SHORT = 'صوتٌ يحكي لي'
const LONG = 'رحلةٌ طويلةٌ إلى آخرِ الوادي مع أهلي وأصدقائي في الشتاءِ الماضي قبل أن يعودَ أبي'

test.use({ viewport: { width: 375, height: 812 } })

/** The row as it stands, and with nothing of its lines cut off. */
async function expectWhole(page: Page, row: Locator, line: string): Promise<void> {
  await expect(row).toBeVisible()
  const cut = await row.screenshot({ animations: 'disabled' })
  const style = await page.addStyleTag({ content: `${line} { overflow: visible !important; }` })
  const whole = await row.screenshot({ animations: 'disabled' })
  await style.evaluate((element) => element.parentNode?.removeChild(element))
  expect(cut.equals(whole), 'nothing of the letters is cut off').toBe(true)
}

test('a project’s name on its row', async ({ page }) => {
  await openStudio(page)
  await projectNamed(page, SHORT)
  await expectWhole(page, page.locator('.phone-project').filter({ hasText: SHORT }), '.phone-item__line1')
})

test('a name too long for its row is cut at its end, inside the row', async ({ page }) => {
  await openStudio(page)
  await projectNamed(page, LONG)
  const row = page.locator('.phone-project').filter({ hasText: LONG })
  const line = row.locator('.phone-item__line1')
  expect(await line.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true)
  const inked = await row.screenshot({ animations: 'disabled' })
  const style = await page.addStyleTag({ content: '.phone-item__line1 { overflow: visible !important; }' })
  expect(inked.equals(await row.screenshot({ animations: 'disabled' })), 'the end of the name is cut').toBe(false)
  await style.evaluate((element) => element.parentNode?.removeChild(element))
  await row.screenshot({ path: test.info().outputPath('long-name.png') })
})

test('a title of two lines in Packaging', async ({ page }) => {
  await openTutorial(page)
  await openInstrument(page, 'Packaging')
  await page.locator('.pk-candidate').nth(1).locator('.phone-item__main').tap()
  await page.locator('.phone-field__input').first().fill('كيف وجد أبي طريق الوادي القديم الذي لم يعد يعرفه أحد غيري')
  await page.locator('.phone-bar').last().getByRole('button', { name: /^Back to / }).tap()
  await expectWhole(page, page.locator('.pk-candidate').filter({ hasText: 'الوادي' }), '.pk-candidate .phone-item__line1')
})

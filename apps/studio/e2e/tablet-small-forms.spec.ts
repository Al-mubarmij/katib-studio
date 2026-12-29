/** THE SMALL FORMS, ON A TABLET (ADR 0259 point 11): on its side the phone stands beside the message as it is
 *  typed; upright it is Preview, in the page's place. The desk's checks are `smallForms.spec.ts`. */
import { expect, test, type Page } from '@playwright/test'
import { shot as both } from './approveHelpers'
import { expectNoSidewaysScroll, TABLET_SIZES } from './phoneHelpers'
import { LANGUAGES, SMALL, writeSmall } from './smallFormsSeed'

const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await both(page, name, undefined, 'C9-10')
}
for (const language of LANGUAGES) {
  const w = SMALL[language]
  const open = async (page: Page, title: string) => {
    page.setDefaultTimeout(15_000)
    await writeSmall(page, language)
    await page.locator('.project-card', { hasText: w.project }).locator('.project-open').tap()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    const row = page.getByRole('treeitem').filter({ has: page.locator('.pt-label').getByText(title, { exact: true }) }).first()
    if (!(await row.isVisible())) await page.getByRole('button', { name: 'Show navigator' }).first().tap()
    await row.tap()
    await page.waitForTimeout(400)
  }
  const type = async (page: Page) => {
    await page.locator('.ProseMirror [data-section-id="w0"] p').last().tap()
    await page.waitForTimeout(200)
    await page.keyboard.insertText(w.text.long)
    await expect(page.locator('.ProseMirror .tv-under')).toHaveText(w.counts.long)
  }
  for (const { width, height } of TABLET_SIZES) {
    test.describe(`${height}×${width}, on its side`, () => {
      test.use({ viewport: { width: height, height: width }, serviceWorkers: 'block' })
      test(`${language}: the phone beside the message`, async ({ page }) => {
        await open(page, w.text.title)
        await type(page)
        await expect(page.getByRole('complementary', { name: 'Phone', exact: true }).locator('.sent-second').first()).toBeVisible()
        await expectNoSidewaysScroll(page, 'a message and its phone', '.pt-note, .pt-label')
        await shot(page, `${language}-${height}-beside`)
      })
    })
    test.describe(`${width}×${height}, upright`, () => {
      test.use({ viewport: { width, height }, serviceWorkers: 'block' })
      test(`${language}: the count under the words, and an inbox as Preview`, async ({ page }) => {
        await open(page, w.text.title)
        await type(page)
        await expectNoSidewaysScroll(page, 'a message', '.pt-note, .pt-label')
        await shot(page, `${language}-${width}-upright`)
        await page.locator('.phone-bar').getByRole('button', { name: 'More' }).first().tap()
        const row = page.getByRole('menuitemcheckbox', { name: 'Preview', exact: true })
        if (!(await row.isVisible())) await page.getByRole('menuitem', { name: 'View', exact: true }).tap()
        await row.tap()
        await expect(page.locator('.sent-bubble')).toBeVisible()
        await shot(page, `${language}-${width}-preview`)
      })
    })
  }
}

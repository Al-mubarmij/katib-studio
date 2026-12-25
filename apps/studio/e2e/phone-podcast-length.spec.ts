/**
 * HOW A PART IS SAID AND HOW LONG IT IS, ON A PHONE (P-1b, ADR 0238, drawing 14): the length in the
 * small line over a title and in the Outline, Said and Length in Properties, and the episode's
 * length in Word count. The desk's half is `podcastLength.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { documentBar, openDocumentMore, writing } from './phoneDocument'
import { chooseAnswer, expectInsideWindow, PHONE_SIZES } from './phoneHelpers'
import { LANGUAGES, SHOW, withLengths, writeShow } from './podcastSeed'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = SHOW[language]
      test(`${language}: a part's length is over its title, in the Outline, and set in Properties`, async ({ page }) => {
        await writeShow(page, language, withLengths)
        await page.getByText(w.show, { exact: true }).first().tap()
        await page.locator('.phone-project-screen .phone-item', { hasText: w.interview }).first().tap()
        const section = writing(page).locator('.pc-section').nth(2)
        const small = section.locator('.ed-section-line')
        await expect(small).toContainText(w.topic)
        await expect(small).toContainText('8:00')

        // On the line's first word, at the side it starts from.
        const line = section.locator('.pc-para').first()
        await line.tap({ position: { x: language === 'ar' ? (await line.boundingBox())!.width - 12 : 12, y: 12 } })
        await page.waitForTimeout(250)
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
        const sheet = page.locator('.phone-properties')
        const field = sheet.getByRole('textbox', { name: 'Length' })
        await expect(field).toHaveValue('8:00')
        await field.fill('soon')
        await field.press('Enter')
        await expect(sheet.getByRole('alert')).toHaveText('Type a length like 8 or 8:30.')
        await field.fill('9:30')
        await field.press('Enter')
        await expect(field).toHaveValue('9:30')
        await expect(sheet.getByRole('alert')).toHaveCount(0)
        await expect(small).toContainText('9:30')
        await expect(sheet.locator('.phone-item', { hasText: /^Runtime≈/ })).toHaveCount(0)

        await sheet.locator('.phone-item', { hasText: 'Said' }).tap()
        await chooseAnswer(page, 'Unscripted')
        await expect(sheet.locator('.phone-item', { hasText: 'Said' })).toContainText('Unscripted')
        await expectInsideWindow(page)
        await shot(page, `${language}-${size.width}-said-and-length`)
        await page.goBack()
        await expect(sheet).toHaveCount(0)

        await documentBar(page).getByRole('button', { name: 'Outline' }).tap()
        const outline = page.getByRole('dialog', { name: 'Outline' })
        await expect(outline.locator('.phone-outline__row').nth(2)).toContainText('9:30')
        await expect(outline.locator('.phone-outline__row').nth(2).getByText('9:30')).toHaveCount(1)
        await expect(outline.locator('.phone-outline__row').nth(3).locator('.phone-outline__section-length')).toHaveCount(0)
        await expect(outline.locator('.phone-outline__length')).toContainText('21 min planned, 1 with no length')
        const cut = await outline.locator('.phone-outline__length-text').evaluate((el) => el.scrollWidth - el.clientWidth)
        expect(cut).toBeLessThanOrEqual(0)
        await shot(page, `${language}-${size.width}-outline`)
      })
    }
  })

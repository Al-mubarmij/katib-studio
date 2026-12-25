/**
 * A TRANSLATION'S ROWS KEEP THEIR PLACE, ON A PHONE (ADR 0053; the desk's is `translationRows.spec.ts`):
 * a paragraph translated before the ones above it stays beside its own, and so do those after one
 * that is emptied.
 */
import { expect, test, type Page } from '@playwright/test'
import { DUBBED, writeDubbedProject } from './dubbingSeed'
import { PHONE_SIZES, openDeliverable, openProjectByTouch, rows, toProjectScreen } from './phoneHelpers'

const field = (page: Page, section: string, paragraph: number) => page.getByRole('textbox', { name: `${section}, paragraph ${paragraph}, in this language`, exact: true })

test.use({ viewport: PHONE_SIZES[0] })

for (const language of ['en', 'ar'] as const) {
  test(`${language}: a later paragraph first, and one emptied`, async ({ page }) => {
    const words = DUBBED[language]
    const [section] = words.sections
    await writeDubbedProject(page, language)
    await openProjectByTouch(page, words.project)
    await toProjectScreen(page)
    await openDeliverable(page, 'Translations')
    await rows(page).filter({ hasText: words.into.language }).first().locator('.phone-item__main').tap()

    await field(page, section, 5).tap()
    await page.keyboard.type('the last')
    await expect(field(page, section, 5)).toHaveValue('the last')
    await field(page, section, 1).fill('')
    await field(page, section, 3).fill('')
    await expect(field(page, section, 2)).toHaveValue(words.lines[1])
    await expect(field(page, section, 4)).toHaveValue(words.lines[3])
    await field(page, section, 3).tap()
    await page.keyboard.type('the third')
    await expect(field(page, section, 3)).toHaveValue('the third')
    await expect(field(page, section, 5)).toHaveValue('the last')
    // Enter at the end of a middle row starts a line in it.
    await page.keyboard.press('Enter')
    await page.keyboard.type('again')
    await expect(field(page, section, 3)).toHaveValue('the third\nagain')
    await expect(field(page, section, 4)).toHaveValue(words.lines[3])
  })
}

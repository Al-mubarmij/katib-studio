/**
 * A reason typed letter by letter on an email that is not open (ADR 0205): every letter stays in
 * the field and is kept. `fill` puts the whole text in at once and cannot see a letter lost.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'

const REASONS = { en: 'Because the proof comes right after the promise.', ar: 'لأن الدليل يأتي بعد الوعد مباشرة.' }

async function addNewsletter(page: Page): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Add document', exact: true }).click()
  await page.getByRole('menuitem', { name: /^Add document from/ }).click()
  await page.getByRole('menuitem', { name: 'Newsletter', exact: true }).click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: /^Message$/ }) }).first().click()
}

for (const [language, words] of Object.entries(REASONS))
  test(`${language}: a reason typed quickly on an email that is not open keeps every letter`, async ({ page }) => {
    page.setDefaultTimeout(15_000)
    await newProject(page, 'Campaign')
    await addNewsletter(page)
    await addNewsletter(page)
    await page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: /^Sequence$/ }) }).first().click()
    const reason = page.getByRole('textbox', { name: 'Why this one is here' })
    await expect(reason).toHaveCount(2)
    await reason.nth(1).click()
    await page.keyboard.type(words, { delay: 30 })
    await expect(reason.nth(1)).toHaveValue(words)
    // In the middle of the words the caret stays where the writer put it.
    for (let i = 0; i < 4; i += 1) await page.keyboard.press(language === 'ar' ? 'ArrowRight' : 'ArrowLeft')
    await page.keyboard.type('12', { delay: 30 })
    await expect(reason.nth(1)).toHaveValue(`${words.slice(0, -4)}12${words.slice(-4)}`)
  })

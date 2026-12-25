/** `theDocumentsWord.spec.ts` on a phone, where the words are in a material's menu (ADR 0002). */
import { expect, test } from '@playwright/test'
import { writing } from './phoneDocument'
import { longPress, toProjectScreen } from './phoneHelpers'
import { DOCUMENT_WORDS, writeWordsProject } from './theDocumentsWordSeed'

test.use({ serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const) {
  test(`a material's menu says what is open, ${language}`, async ({ page }) => {
    const { project, documents } = await writeWordsProject(page, language)
    await page.locator('.phone-project').filter({ hasText: project }).first().locator('.phone-item__main').tap()
    for (const [at, { word }] of DOCUMENT_WORDS.entries()) {
      await page.locator('.phone-project-screen .phone-item__main').filter({ hasText: documents[at]! }).first().tap()
      await expect(writing(page)).toContainText(documents[at]!)
      await toProjectScreen(page)
      await page.locator('.phone-project-screen .phone-item').filter({ hasText: 'Materials' }).locator('.phone-item__main').tap()
      const list = page.locator('.phone-materials')
      await longPress(page, list.locator('.phone-item__main').first())
      await expect(page.getByRole('menuitem', { name: `Read beside the ${word}`, exact: true })).toBeVisible()
      await page.keyboard.press('Escape')
      await list.getByRole('button', { name: `Back to “${project}”` }).tap()
    }
  })
}

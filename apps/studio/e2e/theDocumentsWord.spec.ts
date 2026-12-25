/**
 * The View menu names the document that is open in its own type's word (ADR 0002): a web page in a
 * Campaign is a web page, not the message the Campaign starts from, and an ad is an ad.
 */
import { expect, test } from '@playwright/test'
import { DOCUMENT_WORDS, writeWordsProject } from './theDocumentsWordSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const) {
  test(`View says what is open, ${language}`, async ({ page }) => {
    const { project, documents } = await writeWordsProject(page, language)
    await page.locator('.project-card', { hasText: project }).locator('.project-open').click()
    for (const [at, { word }] of DOCUMENT_WORDS.entries()) {
      await page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${documents[at]}$`) }) }).first().click()
      await expect(page.locator('.ProseMirror').first()).toContainText(documents[at]!)
      await page.getByRole('menuitem', { name: 'View', exact: true }).click()
      const menu = page.getByRole('menu', { name: 'View' })
      await expect(menu).toBeVisible()
      const beside = (await menu.getByRole('menuitem').or(menu.getByRole('menuitemcheckbox')).allInnerTexts()).filter((row) => /beside the/.test(row))
      expect(beside.map((row) => row.split('\n')[0]!.trim())).toEqual([`Materials beside the ${word}`, `Read beside the ${word}`])
      await page.keyboard.press('Escape')
      await expect(menu).toBeHidden()
    }
  })
}

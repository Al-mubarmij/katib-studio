/**
 * A customer's words can be deleted for good (C9-4; ADR 0259 point 2), on a tablet: from the ⋮ of
 * the material's own page. The desk's walk is `deleteForGood.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { asks, done, heldInBrowser, MAHA, rowFor, shot, VOICE, writeOwnProject } from './deleteForGoodHelpers'
import { TABLET } from './tabletHelpers'

for (const language of ['en', 'ar'] as const) {
  const words = MAHA[language]
  test.describe(`on a tablet (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    test.use({ viewport: TABLET.landscape11, serviceWorkers: 'block' })
    test('a customer’s recording is deleted for good', async ({ page }) => {
      test.setTimeout(120_000)
      await writeOwnProject(page, language)
      await page.locator('.project-card', { hasText: words.project }).locator('.project-open').tap()
      const branch = page.locator('[data-materials-branch]')
      await expect(branch).toBeVisible()
      if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.tap()
      await page.locator('[data-tree-material-id]').filter({ hasText: words.material }).first().tap()
      await page.locator('.mr-menu').first().tap()
      await page.getByRole('menuitem', { name: rowFor(language) }).tap()
      await expect(asks(page)).toContainText('in 2 places')
      expect(await asks(page).locator('.ed-findings-row').evaluateAll((rows) => rows.every((row) => row.scrollWidth <= row.clientWidth))).toBe(true)
      await shot(page, `${language}-asks`)
      await asks(page).getByRole('button', { name: 'Delete for good' }).tap()
      await expect(done(page).getByRole('listitem')).toHaveCount(2)
      await shot(page, `${language}-done`)
      await expect.poll(() => heldInBrowser(page, [words.sentence, VOICE])).toEqual([])
      await expect(page.locator('.mr-page')).toHaveCount(0)
      await done(page).getByRole('listitem').nth(1).getByRole('button').tap()
      await expect(page.locator('.ProseMirror').first()).toContainText(words.pasted)
      await shot(page, `${language}-stays`)
    })
  })
}

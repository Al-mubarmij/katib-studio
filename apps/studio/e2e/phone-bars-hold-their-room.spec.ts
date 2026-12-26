/** The bars hold their room on a phone (`barsHoldTheirRoom.ts`): the project's list, and the document's page. */
import { expect, test } from '@playwright/test'
import { expectNeverMoved, slowBars, watchTop } from './barsHoldTheirRoom'
import { MAHA, writeOwnProject } from './deleteForGoodHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const)
  test(`${language}: the list and the page stand still while their bars arrive`, async ({ page }) => {
    await slowBars(page)
    await writeOwnProject(page, language)
    await watchTop(page, '.phone-project-screen .phone-item')
    await page.locator('.phone-project').filter({ hasText: MAHA[language].project }).first().locator('.phone-item__main').tap()
    await expect(page.locator('.phone-project-screen')).toBeVisible()
    await expectNeverMoved(page, ['.phone-bar'])
    await watchTop(page, '.ProseMirror')
    await page.locator('.phone-project-screen .phone-item__main').filter({ hasText: MAHA[language].post }).first().tap()
    await expectNeverMoved(page, ['.phone-bar'])
  })

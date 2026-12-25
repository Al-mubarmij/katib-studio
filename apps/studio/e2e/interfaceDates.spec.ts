/**
 * The interface is in English, and so are its dates, whatever the browser's own language (ADR 0243
 * §4): the Library's card, the Inspector's Created and Updated, a comment's time and Version history,
 * in a browser set to Arabic. The phone's twin is `phone-interface-dates.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { COMMENTED, NOT_ENGLISH } from './interfaceDatesSeed'
import { MOTIF, writeMotifProject } from './motifsSeed'

test.use({ locale: 'ar-SA', viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const none = async (page: Page, where: string) => expect((await page.locator('body').innerText()).match(NOT_ENGLISH) ?? [], where).toEqual([])

test('no Arabic digit or month in an English interface', async ({ page }) => {
  // A day further from the work than "days ago" reaches, so that the dates are dates.
  await page.clock.setFixedTime(new Date('2027-02-10T09:00:00.000Z'))
  await writeMotifProject(page, 'en', COMMENTED)
  const card = page.locator('.project-card', { hasText: MOTIF.en.project })
  await expect(card).toContainText('2 months ago')
  await none(page, 'the Library')
  await card.locator('.project-open').click()
  await expect(page.locator('.ed-dock--right [role="tabpanel"]')).toBeVisible()
  await expect(page.locator('.ed-dock--right')).toContainText(/Created/)
  await expect(page.locator('[data-comment-id="c1"]').first()).toBeVisible()
  await none(page, 'the Inspector and the margin')
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Version history' }).click()
  await page.getByRole('menuitem', { name: 'See version history' }).click()
  await page.waitForTimeout(500)
  await none(page, 'Version history')
})

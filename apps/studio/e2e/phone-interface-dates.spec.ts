/** `interfaceDates.spec.ts` on a phone: the Library's row, Properties, a comment and Version history (ADR 0243 §4). */
import { expect, test, type Page } from '@playwright/test'
import { COMMENTED, NOT_ENGLISH } from './interfaceDatesSeed'
import { MOTIF, writeMotifProject } from './motifsSeed'
import { documentBar, openDocumentMore, writing } from './phoneDocument'
import { openProjectByTouch } from './phoneHelpers'

test.use({ locale: 'ar-SA', serviceWorkers: 'block' })

const none = async (page: Page, where: string) => {
  await page.waitForTimeout(500)
  expect((await page.locator('body').innerText()).match(NOT_ENGLISH) ?? [], where).toEqual([])
}

test('no Arabic digit or month in an English interface', async ({ page }) => {
  // A day further from the work than "days ago" reaches, so that the dates are dates.
  await page.clock.setFixedTime(new Date('2027-02-10T09:00:00.000Z'))
  await writeMotifProject(page, 'en', COMMENTED)
  await expect(page.locator('.phone-project').first()).toBeVisible()
  await none(page, 'the Library')
  await openProjectByTouch(page, MOTIF.en.project)
  await expect(writing(page)).toContainText(MOTIF.en.second)
  await documentBar(page).getByRole('button', { name: /^Comments, / }).tap()
  await expect(page.locator('.phone-comments-sheet')).toBeVisible()
  await none(page, 'Comments')
  await page.goBack()
  await expect(page.locator('.phone-comments-sheet')).toHaveCount(0)
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
  await expect(page.getByText('Created', { exact: true }).first()).toBeAttached()
  await none(page, 'Properties')
  await page.goBack()
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Version history', exact: true }).tap()
  await none(page, 'Version history')
})

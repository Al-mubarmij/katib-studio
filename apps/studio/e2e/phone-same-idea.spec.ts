/** SAME IDEA AND FEED ON A PHONE (C10-9a, ADR 0258). The desk's half is `sameIdea.spec.ts`. */
import { expect, test, type Page } from '@playwright/test'
import { shot } from './approveHelpers'
import { IDEAS, PROJECT, writeLaunch } from './launchSeed'
import { openDocumentMore } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, expectTargets, longPress, openProjectByTouch, openProjectRow, toProjectScreen } from './phoneHelpers'

test.use({ serviceWorkers: 'block' })
const act = (page: Page, name: string) => page.getByRole('menuitem', { name }).or(page.getByRole('menuitemradio', { name })).or(page.getByRole('menuitemcheckbox', { name })).first().tap()

for (const language of ['en', 'ar'] as const) {
  const [first, second] = IDEAS[language]
  test(`${language}: the month as its feed, and what else carries an idea`, async ({ page }) => {
    await writeLaunch(page, language)
    await openProjectByTouch(page, PROJECT[language])
    await toProjectScreen(page)
    await openProjectRow(page, 'Calendar')
    await page.locator('.tv-phone__picker').first().tap()
    await act(page, 'Feed')
    await page.getByRole('button', { name: 'Next month' }).tap()
    await expect(page.locator('.post-whole')).toHaveCount(7)
    await expect(page.locator('.cal-dots')).toHaveCount(0)
    await expectTargets(page.locator('.tv-phone__pickers'))
    await expectInsideWindow(page)
    await expectNoSidewaysScroll(page, 'Feed')
    await shot(page, `${language}-feed`, undefined, 'C10-9')

    await longPress(page, page.locator('[data-post="bag"]'))
    await act(page, 'Same idea')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Same idea')
    await expect(page.locator('.tv-phone__picker')).toHaveText(first)
    await expect(page.locator('.post-whole')).toHaveCount(5)
    await expect(page.locator('.phone-instrument .phone-item')).toHaveCount(2)
    await expectInsideWindow(page)
    await expectNoSidewaysScroll(page, 'Same idea')
    await shot(page, `${language}-same-idea`, undefined, 'C10-9')
    await page.locator('.tv-phone__picker').tap()
    await act(page, second)
    await expect(page.locator('.post-whole')).toHaveCount(2)
    // Back goes to where it was opened from, by its button and by the system's.
    await page.getByRole('button', { name: 'Back', exact: true }).tap()
    await expect(page.locator('.post-whole')).toHaveCount(7)
    await page.locator('[data-post="bag"]').tap()
    await expect(page.locator('.ProseMirror')).toContainText('هذا الكيس فاضي')
    await openDocumentMore(page)
    await act(page, 'Same idea')
    await expect(page.locator('.post-whole')).toHaveCount(5)
    await page.goBack()
    await expect(page.locator('.ProseMirror')).toContainText('هذا الكيس فاضي')
  })
}

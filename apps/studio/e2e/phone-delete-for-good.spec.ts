/**
 * A customer's words can be deleted for good (C9-4; ADR 0259 point 2), on a phone: from the
 * material's own ⋯ in the project's list, through the window, to the page that still says her
 * words. The desk's walk is `deleteForGood.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { asks, done, heldInBrowser, MAHA, rowFor, shot, toast, VOICE, writeOwnProject } from './deleteForGoodHelpers'
import { expectNoSidewaysScroll, expectTargets, openProjectByTouch, openProjectRow, toProjectScreen } from './phoneHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const) {
  const words = MAHA[language]
  test(`on a phone, a customer's recording is deleted for good (${language === 'en' ? 'English' : 'Arabic'} project)`, async ({ page }) => {
    test.setTimeout(120_000)
    await writeOwnProject(page, language)
    await openProjectByTouch(page, words.project)
    await toProjectScreen(page)
    await openProjectRow(page, 'Materials')
    await page.getByRole('button', { name: `More actions for ${words.material}` }).first().tap()
    await shot(page, `${language}-menu`)
    await page.getByRole('menuitem', { name: rowFor(language) }).tap()
    const window = asks(page)
    await expect(window).toContainText('in 2 places')
    await expectNoSidewaysScroll(page, 'the question')
    await expectTargets(window)
    await shot(page, `${language}-asks`)
    // To a place and back, before anything is deleted: from the list, then from the material's page.
    await window.getByRole('listitem').first().getByRole('button').tap()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    await expect(page.locator('.ProseMirror').first()).toContainText(words.quote)
    await toProjectScreen(page)
    await openProjectRow(page, 'Materials')
    await openProjectRow(page, words.material)
    await expect(page.locator('.phone-material .mr-page')).toContainText(words.sentence)
    await page.locator('.phone-material .phone-bar').first().getByRole('button', { name: 'More', exact: true }).tap()
    await page.getByRole('menuitem', { name: rowFor(language) }).tap()
    await window.getByRole('listitem').nth(1).getByRole('button').tap()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    await expect(page.locator('.ProseMirror').first()).toContainText(words.pasted)
    await toProjectScreen(page)
    await openProjectRow(page, words.post)
    await toProjectScreen(page)
    await openProjectRow(page, 'Materials')
    await openProjectRow(page, words.material)
    await page.locator('.phone-material .phone-bar').first().getByRole('button', { name: 'More', exact: true }).tap()
    await page.getByRole('menuitem', { name: rowFor(language) }).tap()
    await window.getByRole('button', { name: 'Delete for good' }).tap()
    await expect(done(page).getByRole('listitem')).toHaveCount(2)
    await shot(page, `${language}-done`)
    await expect.poll(() => heldInBrowser(page, [words.sentence, VOICE])).toEqual([])
    await expect(page.locator('.phone-material')).toHaveCount(0)
    await done(page).getByRole('listitem').first().getByRole('button').tap()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    await expect(page.locator('.ProseMirror').first()).toContainText(words.quote)
    await expect(toast(page)).toContainText('are still on the pages')
    await expect(page.locator('.ProseMirror').first()).toBeInViewport()
    await shot(page, `${language}-stays`)
    await toast(page).getByRole('button', { name: 'Show' }).tap()
    await done(page).getByRole('button', { name: 'Done' }).tap()
    await expect(done(page)).toHaveCount(0)
  })
}

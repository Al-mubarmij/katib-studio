/**
 * THE STUDIO'S WINDOWS ON A PHONE (ADR 0247 point 3; PH-1). The writer's job: from the
 * library, open Preferences or Help, reach one category or page and come back one screen at
 * a time, then close the window, each by the window's own controls, a swipe down on its
 * grabber, or the browser's Back.
 *
 * Journey: `reference/patterns/journeys/status-settings-and-help-on-a-phone.md` (steps 4 to
 * 6) and `signing-in-and-sharing-on-a-phone.md` (step 1). Records: `a-window-on-a-phone.md`,
 * `a-sheet-and-its-heights.md`, `the-navigation-stack.md`.
 *
 * The windows are reached through the Library's own More, the registry's own rows.
 */
import { test, expect, type Page } from '@playwright/test'
import {
  PHONE_SIZES,
  boxOf,
  dragDown,
  expectInsideWindow,
  expectRows,
  expectTargets,
  openStudio,
  topBarOf,
} from './phoneHelpers'

/** Open a window from the library's More. */
async function openFromLibrary(page: Page, row: string): Promise<void> {
  await topBarOf(page).getByRole('button', { name: 'More' }).tap()
  await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: row }).tap()
}

/** The window is a full-height sheet: the window's width, from under the top to the foot. */
async function expectFullHeightSheet(page: Page, name: string): Promise<void> {
  const size = page.viewportSize()!
  const sheet = page.getByRole('dialog', { name })
  await expect(sheet).toBeVisible()
  const box = await boxOf(sheet)
  expect(box.x).toBeLessThanOrEqual(0.5)
  expect(box.width).toBeGreaterThanOrEqual(size.width - 0.5)
  expect(Math.abs(box.y + box.height - size.height)).toBeLessThanOrEqual(1)
  expect(box.height).toBeGreaterThanOrEqual(size.height - 60)
  await expectInsideWindow(page, [sheet])
}

for (const size of PHONE_SIZES) {
  test.describe(`the windows at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('Preferences is a full-height sheet whose categories are its first list, each a page with Back', async ({ page }) => {
      await openStudio(page)
      await openFromLibrary(page, 'Preferences…')
      await expectFullHeightSheet(page, 'Preferences')
      const sheet = page.getByRole('dialog', { name: 'Preferences' })
      const categories = sheet.locator('.sw-list__row')
      await expect(categories).toHaveText(['General', 'Editor', 'Appearance', 'Shortcuts', 'Backups'])
      await expectRows(categories)
      await expect(sheet.getByRole('button', { name: 'Close' })).toBeVisible()
      await expect(sheet.getByRole('button', { name: 'Drag handle' })).toBeVisible()

      // A category pushes its page inside the sheet, with Back to the list.
      await categories.filter({ hasText: 'Appearance' }).tap()
      const back = sheet.getByRole('button', { name: 'Back to Preferences' })
      await expect(back).toBeVisible()
      await expect(sheet.getByRole('heading', { name: 'Appearance' })).toBeVisible()
      await expect(sheet.locator('.sw-list__row')).toHaveCount(0)
      await expectTargets(sheet.locator('.sw-page-bar'))
      await back.tap()
      await expect(sheet.locator('.sw-list__row')).toHaveCount(5)

      // The browser's Back goes back a page, then closes the window (the record's gestures).
      await categories.filter({ hasText: 'Shortcuts' }).tap()
      await expect(back).toBeVisible()
      await page.goBack()
      await expect(sheet.locator('.sw-list__row')).toHaveCount(5)
      await page.goBack()
      await expect(sheet).toBeHidden()
      await expect(topBarOf(page).getByRole('heading', { name: 'Library' })).toBeVisible()
    })

    test('Help is a full-height sheet, opened on its screen\'s topic; Back reaches its search and its pages as a list', async ({ page }) => {
      await openStudio(page)
      await openFromLibrary(page, 'Studio help')
      await expectFullHeightSheet(page, 'Studio help')
      const sheet = page.getByRole('dialog', { name: 'Studio help' })
      // Every More's Studio help opens on its screen's topic (the phone design's §1.6): the
      // Library's is Getting started.
      await expect(sheet.getByRole('heading', { name: 'Getting started' })).toBeVisible()
      await sheet.getByRole('button', { name: 'Back to Studio help' }).tap()
      await expect(sheet.getByRole('searchbox')).toBeVisible()
      const pages = sheet.locator('.sw-list__row')
      await expect(pages.first()).toHaveText('Getting started')
      await expectRows(pages)
      await pages.filter({ hasText: 'The project tree' }).tap()
      await expect(sheet.getByRole('heading', { name: 'The project tree' })).toBeVisible()
      await sheet.getByRole('button', { name: 'Back to Studio help' }).tap()
      await expect(pages.first()).toBeVisible()
      await sheet.getByRole('button', { name: 'Close' }).tap()
      await expect(sheet).toBeHidden()
    })

    test('a window closes by a swipe down on its grabber', async ({ page }) => {
      await openStudio(page)
      await openFromLibrary(page, 'Preferences…')
      const sheet = page.getByRole('dialog', { name: 'Preferences' })
      await expect(sheet).toBeVisible()
      await dragDown(page, sheet.getByRole('button', { name: 'Drag handle' }), size.height * 0.5)
      await expect(sheet).toBeHidden()
    })

    test('Sign in opens as a full-height sheet from the library', async ({ page }) => {
      await openStudio(page, '?preview=shared')
      // Signed out, "Sign in…" is the first row of the Library's More (§1.6).
      await openFromLibrary(page, 'Sign in…')
      await expectFullHeightSheet(page, 'Sign in to Katib Studio')
    })
  })
}

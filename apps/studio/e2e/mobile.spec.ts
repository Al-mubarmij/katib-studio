/**
 * THE PHONE'S MENUS AND MODAL SHEETS KEEP THE KEYBOARD (ADR 0124, ADR 0126; ADR 0247 points 2
 * and 3), under real coarse-pointer device profiles (Pixel 7, iPhone 13): the contract jsdom
 * can only assert half of. A modal sheet keeps Tab off the page behind it, closes on Escape and
 * hands focus back to what opened it; a More, below its button or as a menu sheet when it is
 * long, takes the keyboard to its first row and hands it back on Escape (the APG menu button).
 *
 * The keyboard is a hardware one on a phone or a tablet, or a switch or screen reader's.
 */
import { test, expect, type Locator, type Page } from '@playwright/test'
import { newProjectByTouch, openStudio, topBarOf } from './phoneHelpers'
import { openDocumentMore } from './phoneDocument'

/**
 * Tab thirty times, and the keyboard never lands on the page behind the sheet: it is in the
 * sheet, or on the page's body when the engine walks out to its own chrome, as a native modal
 * dialog lets it (the desk windows' contract, `keyboard.spec.ts`, ADR 0126). Escape closes the
 * sheet and focus goes back to what opened it.
 */
async function expectTrapped(page: Page, opener: Locator): Promise<void> {
  const sheet = page.locator('[role="dialog"][aria-modal="true"]')
  await expect(sheet).toBeVisible()
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab')
    const where = await page.evaluate(() => {
      const active = document.activeElement
      return active?.closest('[role="dialog"][aria-modal="true"]') ? 'sheet' : active === document.body || active === null ? 'body' : 'behind'
    })
    expect(where, `press ${i + 1}: in the sheet or on the body, never behind it`).not.toBe('behind')
  }
  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()
  await expect(opener).toBeFocused()
}

async function openNewProject(page: Page): Promise<void> {
  await newProjectByTouch(page)
}

test('the New project window, a sheet, traps focus and hands it back', async ({ page }) => {
  await openStudio(page)
  const create = page.getByRole('button', { name: 'New project' })
  await create.tap()
  await expectTrapped(page, create)
})

test('Word count is a panel sheet: nothing behind it is shut off, and Close takes it away', async ({ page }) => {
  await openStudio(page)
  await openNewProject(page)
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Word count' }).tap()
  const sheet = page.locator('.phone-word-count')
  await expect(sheet).toBeVisible()
  await expect(page.locator('[role="dialog"][aria-modal="true"]')).toHaveCount(0)
  await sheet.getByRole('button', { name: 'Close' }).tap()
  await expect(sheet).toBeHidden()
})

test('the document\'s More takes the keyboard to its first row and hands it back on Escape', async ({ page }) => {
  await openStudio(page)
  await openNewProject(page)
  const more = topBarOf(page).getByRole('button', { name: 'More' })
  // The document's More is a menu sheet titled with the document's title (§6.9).
  const menu = await openDocumentMore(page)
  // The document's More is long, so a menu sheet; its first row is the type's first instrument,
  // a row with a tick (menuitemcheckbox), so any row's role is read.
  await expect(menu.locator('[role^="menuitem"]').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(more).toBeFocused()
})

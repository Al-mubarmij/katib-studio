/**
 * The mobile layout under a real coarse-pointer device profile (Pixel 7) — the sheet
 * dialog's keyboard contract, which ADR 0124 fixed and jsdom could only assert half of.
 */
import { test, expect } from '@playwright/test'

test('the mobile menu sheet opens, traps focus, and hands focus back (ADR 0124)', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /YouTube video/ }).tap()
  await page.locator('.ProseMirror').first().waitFor()
  const trigger = page.getByRole('button', { name: /^Menu$/ })
  await trigger.tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  for (let i = 0; i < 30; i++) await page.keyboard.press('Tab')
  const inDialog = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))
  expect(inDialog).toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  const focusReturned = await page.evaluate(() => document.activeElement?.textContent?.trim() === 'Menu')
  expect(focusReturned).toBe(true)
})

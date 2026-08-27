/**
 * Shared steps for the real-browser suite (ADR 0126). Selectors here are the app's own
 * accessible names first, classes only where a name does not exist — the suite should
 * break when a writer-facing name breaks, not when a div moves.
 */
import { expect, type Page } from '@playwright/test'

/** Fresh project from the front door; lands in the editor with the canvas ready.
 * The way in is the launcher's corner "New project" control (§G16; ADR 0138 addendum)
 * — generically named, because the type choice is a second step and with one offered
 * kind the button creates it directly. */
export async function newProject(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: 'New project' }).click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

/** Click into the canvas and wait until the DOM focus is really inside it — Firefox
 * needs the settle; typing before focus lands goes nowhere (real-driver fact, not
 * jsdom's). */
export async function focusCanvas(page: Page): Promise<void> {
  await page.locator('.ProseMirror').first().click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
}

export async function typeInCanvas(page: Page, text: string): Promise<void> {
  await focusCanvas(page)
  await page.keyboard.type(text)
}

/** Where is the keyboard? Enough identity to assert trap containment and focus return. */
export const activeInfo = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement
    if (!el || el === document.body) return { tag: 'BODY', label: '', inDialog: false }
    return {
      tag: el.tagName,
      label: el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 30) ?? '',
      inDialog: !!el.closest('[role="dialog"]'),
    }
  })

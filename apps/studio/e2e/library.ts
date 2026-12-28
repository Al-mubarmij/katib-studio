/**
 * THE LIBRARY, WHEREVER THE PAGE WAS. The studio opens where its writer left it (ADR 0262), so a check
 * that comes back for something else says first that they left it in the Library.
 */
import type { Page } from '@playwright/test'

/** A new tab has no address yet, and so no storage to say it in: it is said as the tab opens. */
const leftInTheLibrary = (page: Page) =>
  page.url() === 'about:blank'
    ? page.addInitScript(() => {
        if (sessionStorage.getItem('left')) return
        sessionStorage.setItem('left', 'yes')
        localStorage.removeItem('katib.leftAt')
      })
    : page.evaluate(() => localStorage.removeItem('katib.leftAt')).catch(() => {})

export async function openLibrary(page: Page): Promise<void> {
  await leftInTheLibrary(page)
  await page.goto('/')
}
export async function reloadInLibrary(page: Page): Promise<void> {
  await leftInTheLibrary(page)
  await page.reload()
}

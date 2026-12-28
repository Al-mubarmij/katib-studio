/** A day on a note and the month, on a tablet both ways up (ADR 0262 NB-4). */
import { expect, test } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'
import { DAYS, errorsOf, NOW, pageOf, seedDays, shot } from './notebookSeed'

test.use({ serviceWorkers: 'block' })
for (const viewport of [{ width: 768, height: 1024 }, { width: 1024, height: 768 }])
  test(`${viewport.width}: the month opens from the list, and a note is opened from its day`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.clock.install({ time: NOW })
    await openLibrary(page)
    await seedDays(page, 'ar')
    await reloadInLibrary(page)
    await page.getByRole('button', { name: /^Notebook/ }).tap()
    await expect(pageOf(page)).toContainText(DAYS.ar.sunday)
    const errors = errorsOf(page)
    const side = page.getByRole('region', { name: 'Notebook' })
    if (!(await side.isVisible())) await page.getByRole('button', { name: 'Sidebar' }).tap()
    await side.getByRole('button', { name: /^Calendar/ }).tap()
    await expect(page.locator('.cal-grid [data-day="2026-12-29"]')).toContainText(DAYS.ar.sunday)
    await shot(page, `${viewport.width}-calendar`)
    await page.locator('.cal-stage [data-post]').filter({ hasText: DAYS.ar.film }).tap()
    await expect(page.locator('.cal-stage')).toHaveCount(0)
    await expect(page.locator('.ProseMirror').first()).toContainText(DAYS.ar.film)
    expect(errors).toEqual([])
  })

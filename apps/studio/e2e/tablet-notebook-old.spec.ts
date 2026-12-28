/** An old line put here and several notes chosen, on a tablet both ways up (ADR 0262 NB-3). */
import { expect, test } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'
import { errorsOf, FOUR, pageOf, seedFour, shot } from './notebookSeed'

test.use({ serviceWorkers: 'block' })
for (const [name, viewport] of [['upright', { width: 768, height: 1024 }], ['on its side', { width: 1024, height: 768 }], ['narrow', { width: 620, height: 1000 }]] as const) {
  test(`${name}: the search is beside the page, or over a narrow one, the line goes in, and notes are chosen by their marks`, async ({ page }) => {
    const errors = errorsOf(page)
    await page.setViewportSize(viewport)
    await openLibrary(page)
    await seedFour(page, 'ar')
    // WebKit calls a stylesheet cut off by a reload an error, so the first page arrives whole.
    await page.waitForLoadState('networkidle')
    await reloadInLibrary(page)
    await page.getByRole('button', { name: /^Notebook/ }).tap()
    const lines = FOUR.ar
    await expect(pageOf(page)).toContainText(lines[0])
    await pageOf(page).locator('p').first().tap()
    await page.getByRole('button', { name: 'More', exact: true }).tap()
    await page.getByRole('menuitem', { name: 'Search all your writing' }).tap()
    await expect(page.locator('.ol-dock').getByRole('searchbox')).toBeFocused()
    await page.keyboard.insertText('شمعة')
    const found = page.locator('.ol-row').filter({ hasText: lines[1] })
    await expect(found).toBeVisible()
    await shot(page, `${viewport.width}-old-line-found`)
    await found.getByRole('button', { name: 'Put here' }).tap()
    await expect(pageOf(page).locator('p')).toHaveText([lines[0], lines[1]])
    // Over the page, it is gone with the press; beside it, it stays until its cross.
    if (viewport.width > 700) await page.getByRole('button', { name: 'Close search' }).tap()
    await expect(page.locator('.ol-row')).toHaveCount(0)
    const side = page.getByRole('region', { name: 'Notebook' })
    if (!(await side.isVisible())) await page.getByRole('button', { name: /sidebar|navigator/i }).first().tap()
    await side.getByRole('button', { name: /^More/ }).tap()
    await page.getByRole('menuitem', { name: 'Select notes' }).tap()
    for (const line of [lines[3], lines[2]]) await side.getByRole('listitem').filter({ hasText: line.slice(0, 15) }).getByRole('button').tap()
    await expect(side.getByText('2 notes')).toBeVisible()
    await shot(page, `${viewport.width}-select-notes`)
    await side.getByRole('button', { name: 'Merge' }).tap()
    await expect(pageOf(page).locator('p')).toHaveText([lines[3], lines[2]])
    expect(errors).toEqual([])
  })
}

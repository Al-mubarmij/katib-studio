/** Points and several notes read, on a tablet both ways up (ADR 0262 NB-5). */
import { expect, test } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'
import { errorsOf, expectPoint, pageOf, seedTalk, shot, TALK } from './notebookSeed'

test.use({ serviceWorkers: 'block' })
for (const viewport of [{ width: 768, height: 1024 }, { width: 1024, height: 768 }])
  test(`${viewport.width}: a tap goes on, and two chosen by their marks are read`, async ({ page }) => {
    const w = TALK.ar
    await page.setViewportSize(viewport)
    await openLibrary(page)
    await seedTalk(page, 'ar')
    await reloadInLibrary(page)
    await page.getByRole('button', { name: /^Notebook/ }).tap()
    await expect(pageOf(page)).toContainText(w.name)
    const errors = errorsOf(page)
    await page.getByRole('button', { name: 'More', exact: true }).tap()
    await page.getByRole('menuitem', { name: 'View', exact: true }).tap()
    await page.getByRole('menuitem', { name: 'Points', exact: true }).tap()
    await page.locator('.line-by-line__stage').tap()
    await expectPoint(page, w.points[0], w.points[1], '1 of 5')
    await shot(page, `${viewport.width}-points`, ['ink'])
    await page.getByRole('button', { name: 'Close' }).tap()
    const side = page.getByRole('region', { name: 'Notebook' })
    await expect(side).toBeVisible()
    await side.getByRole('button', { name: 'More actions for the Notebook' }).tap()
    await page.getByRole('menuitem', { name: 'Select notes' }).tap()
    for (const [name] of w.others.slice(0, 2)) await side.locator('.nb-row__open').filter({ hasText: name }).tap()
    await side.getByRole('button', { name: 'Teleprompter' }).tap()
    await expect(page.locator('.tp-cue')).toHaveText(w.others.slice(0, 2).map(([name]) => `[${name}]`))
    await shot(page, `${viewport.width}-several-read`, ['ink'])
    await page.locator('.tp-lens').getByRole('button', { name: 'Close' }).tap()
    await expect(pageOf(page)).toContainText(w.name)
    expect(errors).toEqual([])
  })

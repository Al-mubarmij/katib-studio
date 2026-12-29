/** A gig on a tablet, both ways up (ADR 0262 SU-3): the marks and a line that goes into its joke, by finger. */
import { expect, test } from '@playwright/test'
import { expectMark, gigDocument, NIGHT, press, told } from './gigSeed'
import { errorsOf, pageOf, shot } from './notebookSeed'
import { ACT, actDocuments, nameOf, writeAct } from './setSeed'

test.use({ serviceWorkers: 'block' })
for (const viewport of [{ width: 768, height: 1024 }, { width: 1024, height: 768 }])
  test(`${viewport.width}: a joke is marked, and its new line added to it`, async ({ page }) => {
    await page.setViewportSize(viewport)
    const errors = errorsOf(page)
    const w = NIGHT.ar
    await writeAct(page, 'ar', [...actDocuments('ar'), gigDocument('ar', { id: 'gig', place: w.club, day: '2026-12-17', told: [[0, 'laugh', w.found], [1], [2]] })])
    await page.getByText(ACT.ar.project, { exact: true }).first().tap()
    await expect(pageOf(page).first()).toBeVisible()
    const tree = page.getByRole('tree')
    await page.waitForTimeout(600)
    if (!(await tree.isVisible())) await page.getByRole('button', { name: 'Show navigator' }).first().tap()
    await tree.getByRole('treeitem').filter({ hasText: 'Gigs' }).first().locator('.pt-twisty-hit').tap()
    await tree.getByRole('treeitem').filter({ hasText: w.club }).first().tap()
    await expect(told(page)).toBeVisible()
    if (viewport.width === 768) await page.keyboard.press('Escape')
    await page.waitForTimeout(400)
    await press(page, nameOf('ar', 1), 'No laugh')
    await expectMark(page, nameOf('ar', 1), 'No laugh')
    for (const { height } of await told(page).locator('.gg-mark').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().toJSON() as DOMRect))) expect(height).toBeGreaterThanOrEqual(44)
    await shot(page, `${viewport.width}-gig`)
    await told(page).getByRole('button', { name: w.found }).tap()
    await page.getByRole('menuitem', { name: 'Add to the joke' }).tap()
    await expect(told(page).getByRole('button', { name: 'Added to the joke' })).toBeVisible()
    await shot(page, `${viewport.width}-added`)
    expect(errors).toEqual([])
  })

/** A joke in two languages on a tablet, both ways up (ADR 0262 SU-4): the other is read beside the page. */
import { expect, test } from '@playwright/test'
import { errorsOf, pageOf, shot } from './notebookSeed'
import { ACT, actDocuments, nameOf, writeAct } from './setSeed'
import { otherOf } from './twoSeed'

test.use({ serviceWorkers: 'block' })
for (const viewport of [{ width: 768, height: 1024 }, { width: 1024, height: 768 }])
  test(`${viewport.width}: from each, the other opens beside`, async ({ page }) => {
    await page.setViewportSize(viewport)
    const errors = errorsOf(page)
    const documents = actDocuments('mixed')
    documents[0] = { ...documents[0]!, sections: documents[0]!.sections.map((joke, at) => (at === 0 ? { ...joke, 'also:joke-1': true } : joke)) }
    await writeAct(page, 'mixed', documents)
    await page.getByText(ACT.mixed.project, { exact: true }).first().tap()
    await expect(pageOf(page)).toBeVisible()
    if (!(await pageOf(page).getByText(ACT.mixed.jokes[0]![1]).isVisible())) await page.getByRole('treeitem').filter({ hasText: /^Jokes/ }).first().tap()
    const [first, other] = [nameOf('mixed', 0), nameOf('mixed', 1)]
    await otherOf(page, other).tap()
    const beside = page.locator('.mr-pane').or(page.getByRole('dialog', { name: other }))
    await expect(beside).toContainText('wedding')
    await page.waitForTimeout(400)
    await shot(page, `${viewport.width}-two`)
    expect((await otherOf(page, first).boundingBox())!.height).toBeGreaterThanOrEqual(24)
    expect(errors).toEqual([])
  })

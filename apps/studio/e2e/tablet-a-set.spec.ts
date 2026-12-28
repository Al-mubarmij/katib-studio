/** A set on a tablet, both ways up (ADR 0262 SU-2): the jokes beside it, and a row moved by its handle. */
import { expect, test, type Locator } from '@playwright/test'
import { errorsOf, pageOf, shot } from './notebookSeed'
import { boxOf, dragDown, expectTargets } from './phoneHelpers'
import { ACT, nameOf, writeAct } from './setSeed'

test.use({ serviceWorkers: 'block' })
for (const viewport of [{ width: 768, height: 1024 }, { width: 1024, height: 768 }])
  test(`${viewport.width}: a joke is added from the list, and moved to its place`, async ({ page }) => {
    await page.setViewportSize(viewport)
    const errors = errorsOf(page)
    const name = (at: number) => nameOf('ar', at)
    await writeAct(page, 'ar')
    await page.getByText(ACT.ar.project, { exact: true }).first().tap()
    const tree = page.getByRole('tree')
    const beside = async (part: Locator) => {
      await page.waitForTimeout(600)
      if (!(await part.isVisible())) await page.getByRole('button', { name: 'Show navigator' }).first().tap()
      await expect(part).toBeVisible()
    }
    await expect(pageOf(page).first()).toBeVisible()
    await beside(tree)
    await tree.getByRole('treeitem').filter({ hasText: 'Sets' }).first().locator('.pt-twisty-hit').tap()
    await tree.getByRole('treeitem').filter({ hasText: ACT.ar.set }).first().tap()
    const rows = page.getByRole('grid', { name: 'Jokes in the set' }).locator('tr[data-reorder-row]')
    await expect(rows).toHaveCount(6)
    const add = page.getByRole('button', { name: `Add “${name(7)}” to the set` })
    await beside(add)
    await add.tap()
    await expect(rows).toHaveCount(7)
    await page.waitForTimeout(300)
    await shot(page, `${viewport.width}-set`)
    await expectTargets(page.locator('.st-side'))
    if (viewport.width === 768) await page.keyboard.press('Escape')
    await page.waitForTimeout(300)
    const from = await boxOf(rows.first())
    const to = await boxOf(rows.nth(2))
    await dragDown(page, rows.first().locator('.ep-handle'), to.y + to.height * 0.7 - (from.y + from.height / 2))
    await expect.poll(() => rows.locator('.ep-title-line').allInnerTexts()).toEqual([1, 0, 5, 2, 3, 4, 7].map(name))
    expect(errors).toEqual([])
  })

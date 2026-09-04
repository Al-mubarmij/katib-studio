/**
 * Every surface that is fetched on demand really opens, in a real browser (ADR 0188).
 *
 * Five surfaces moved behind `import()` in that unit — the project-node pages, the read
 * lenses, the Shelf, the Craft tab and the Preferences window — and a chunk boundary is
 * the one kind of change jsdom cannot honestly verify: in the suite the module graph is
 * already in memory, so a broken boundary still resolves. Here the browser really fetches
 * a file over HTTP, and a wrong name, a missing export or a Suspense boundary in the wrong
 * place shows up as a surface that never appears.
 *
 * One session, opening each of them the way a writer does, because that is also the
 * question: after this unit, does the studio still open everything it opened before.
 * Preferences, Hand off and the teleprompter are exercised by the suite already
 * (`a11y.spec.ts`, `coreflow.spec.ts`, `viewrail.spec.ts`); this file covers the rest and
 * repeats none of their assertions.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

/**
 * Open one row of the View menu by its own name. Every row here carries a tick, so the
 * role is `menuitemcheckbox` rather than `menuitem` (MenuBar.tsx).
 */
async function viewMenu(page: Page, row: string) {
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  await page
    .getByRole('menu', { name: 'View' })
    .getByRole('menuitemcheckbox', { name: row, exact: true })
    .click()
}

test('each on-demand surface arrives when the writer opens it', async ({ page }) => {
  await newProject(page)
  await typeInCanvas(page, 'A real line, so every lens has something to show.')

  // The hand-off surfaces chunk: Packaging is the first of the three neighbours.
  await viewMenu(page, 'Packaging')
  await expect(page.locator('.pk-view')).toBeVisible()

  // The read lenses chunk: three of the five, each replacing the last.
  await viewMenu(page, 'Skim')
  await expect(page.locator('.ed-skim')).toBeVisible()
  await viewMenu(page, 'Coverage')
  await expect(page.locator('.ed-cov')).toBeVisible()
  await viewMenu(page, 'Preview')
  await expect(page.locator('.pv-frame').first()).toBeVisible()
  await viewMenu(page, 'Preview')
  await expect(page.locator('.ProseMirror').first()).toBeVisible()

  // The Shelf chunk, from its own menu row.
  await viewMenu(page, 'Show shelf')
  await expect(page.locator('.ed-shelf')).toBeVisible()

  // The Craft tab chunk, from the Properties dock's tab strip.
  await page.getByRole('tab', { name: 'Craft', exact: true }).click()
  await expect(page.locator('.ed-craft-seg, .ed-craft-picker, .ed-craft-rows').first()).toBeVisible()

  // And the manuscript is still there behind all of it.
  await viewMenu(page, 'Show shelf')
  await expect(page.locator('.ed-shelf')).toBeHidden()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
})

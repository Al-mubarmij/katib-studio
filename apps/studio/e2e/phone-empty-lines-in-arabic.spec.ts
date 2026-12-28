/** `emptyLinesInArabic.spec.ts` on a phone (ADR 0242 §1). */
import { expect, test } from '@playwright/test'
import { DOCUMENTS, linesOf, writeEmptyLines } from './emptyLinesSeed'
import { openProjectByTouch } from './phoneHelpers'
import { openLibrary, reloadInLibrary } from './library'

for (const [name, seed] of Object.entries(DOCUMENTS)) {
  test(`${name}: every line with no letters stands at the writing's start`, async ({ page }) => {
    await openLibrary(page)
    await expect(page.locator('body')).not.toBeEmpty()
    await writeEmptyLines(page, seed)
    await reloadInLibrary(page)
    await openProjectByTouch(page, seed.project)
    await expect(page.locator('.ed-section-line__words').first()).toBeVisible()
    const lines = await linesOf(page)
    expect(lines.map(({ what }) => what)).toEqual(expect.arrayContaining(['title', 'number', 'empty title', 'badge', 'empty paragraph']))
    expect(lines.map(({ what, starts }) => `${what}: ${starts}`)).toEqual(lines.map(({ what }) => `${what}: ${seed.starts}`))
  })
}

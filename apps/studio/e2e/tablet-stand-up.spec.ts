/** A comic's jokes on a tablet, both ways up (ADR 0262 SU-1). */
import { expect, test } from '@playwright/test'
import { errorsOf, pageOf, shot, typeLines } from './notebookSeed'
import { newProjectByTouch, openStudio, selectWordsIn } from './phoneHelpers'
import { expectTold, JOKE, stepsOf, typeWords } from './standUpSeed'

test.use({ serviceWorkers: 'block' })
for (const viewport of [{ width: 768, height: 1024 }, { width: 1024, height: 768 }])
  test(`${viewport.width}: another ending is kept, and stepped through on the page`, async ({ page }) => {
    const w = JOKE.ar
    await page.setViewportSize(viewport)
    const errors = errorsOf(page)
    await openStudio(page)
    await newProjectByTouch(page, 'Stand-up')
    await pageOf(page).locator('.pc-para').first().tap()
    await typeLines(page, w.lines)
    await selectWordsIn(page, '.ProseMirror', w.told)
    await page.getByRole('button', { name: 'More', exact: true }).first().tap()
    await page.getByRole('menuitem', { name: 'Add take of the selection' }).tap()
    await typeWords(page, w.kept)
    await expectTold(page, w.kept, 'Take 2 of 2')
    await shot(page, `${viewport.width}-kept`)
    await stepsOf(page).getByRole('button', { name: 'Previous take' }).tap()
    await expectTold(page, w.told, 'Take 1 of 2')
    expect(errors).toEqual([])
  })

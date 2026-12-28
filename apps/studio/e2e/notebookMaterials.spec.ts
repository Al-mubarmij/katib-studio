/**
 * MATERIALS IN THE NOTEBOOK (C9-2, ADR 0259 point 2; ADR 0262), at the desk: a call pasted in at one note is
 * there from any other, the sidebar stays the list of notes until a note names it, and a note moved to a
 * project takes what it quotes with it, still linked.
 */
import { expect, test, type Page } from '@playwright/test'
import { CUPBOARD, CUPBOARD_LANGUAGES, picture } from './cupboard'
import { openLibrary } from './library'
import { errorsOf, pageOf, typeLines } from './notebookSeed'
import { linksOf, materialsOf, stored } from './oldMaterialsHelpers'
import { dragAcross } from './wordsInASource'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const side = (page: Page) => page.getByRole('region', { name: 'Notebook' })
const saved = (page: Page) => expect(page.locator('.ed-statusbar')).toContainText('Saved')
const branch = (page: Page) => page.locator('[data-materials-branch]')
const pane = (page: Page) => page.locator('#mr-pane')

for (const language of CUPBOARD_LANGUAGES) {
  const w = CUPBOARD[language]
  test(`${language}: what one note was given, any note can quote, and it goes with the note that does`, async ({ page }) => {
    page.setDefaultTimeout(10_000)
    test.setTimeout(90_000)
    const errors = errorsOf(page)
    await openLibrary(page)
    await page.getByRole('button', { name: /^Notebook/ }).click()
    await expect(pageOf(page)).toBeFocused()
    await typeLines(page, [w.hero])
    await saved(page)

    await page.getByRole('button', { name: 'Materials', exact: true }).first().click()
    await pane(page).getByRole('button', { name: 'Add material' }).click()
    await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'Paste text' }).click()
    await expect(pane(page).getByRole('textbox', { name: /the source’s text/ })).toBeFocused()
    for (const [at, line] of w.transcript.entries()) {
      if (at > 0) await page.keyboard.press('Enter')
      await page.keyboard.insertText(line)
    }
    await page.keyboard.press('Escape')
    await pane(page).getByRole('heading', { level: 2 }).dblclick()
    await pane(page).getByRole('textbox', { name: 'Title', exact: true }).fill(w.call)
    await page.keyboard.press('Enter')
    await page.getByRole('button', { name: 'Close the materials pane' }).click()
    await expect(branch(page)).toHaveCount(0)

    // Another note, the same day: Materials has the call, and her words go into the note.
    await side(page).getByRole('button', { name: 'New note' }).click()
    await expect(pageOf(page)).toBeFocused()
    await typeLines(page, [w.email])
    await saved(page)
    await expect(side(page).locator('.nb-row')).toHaveCount(2)
    await page.getByRole('button', { name: 'Materials', exact: true }).first().click()
    await expect(pane(page).locator('.mr-page')).toContainText(w.said)
    await dragAcross(page, '#mr-pane .mr-page', w.said)
    await page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
    await expect(pageOf(page).locator('.pc-source-passage')).toHaveText(w.said)
    await expect(branch(page)).toHaveCount(1)
    await saved(page)
    await picture(page, `${language}-notebook-quotes-the-call`)

    // Moved to a new project, the call goes with it, and the Notebook keeps its own.
    await page.getByRole('menuitem', { name: 'Turn into' }).click()
    await page.getByRole('menu').last().getByRole('menuitem', { name: 'Project', exact: true }).click()
    await page.getByRole('menu').last().getByRole('menuitem', { name: 'YouTube video', exact: true }).click()
    await expect(page.locator('.ed-project-name')).toHaveText(/YouTube video/)
    await expect(pageOf(page).locator('.pc-source-passage')).toHaveText(w.said)
    await page.getByRole('button', { name: 'Close the materials pane' }).click()
    await expect(branch(page)).toHaveCount(1)
    const kept = await stored(page)
    const moved = kept.documents.find(({ passageLinks }) => passageLinks?.length)!
    const inProject = kept.projects.filter(({ id }) => id === moved.projectId)
    expect(linksOf([moved], materialsOf({ projects: inProject, documents: [moved] })).join()).toContain(`${w.call} · “${w.said}” in “${w.said}” · attached attached`)
    expect(kept.projects.flatMap(({ sharedMaterials }) => sharedMaterials.map(({ title }) => title))).toEqual([w.call, w.call])
    await picture(page, `${language}-notebook-moved-with-the-call`)

    await page.getByRole('button', { name: 'Back to the Library' }).click()
    await page.getByRole('button', { name: /^Notebook/ }).click()
    await side(page).locator('.nb-row').first().click()
    await page.getByRole('button', { name: 'Materials', exact: true }).first().click()
    await expect(pane(page)).toContainText(w.said)
    expect(errors).toEqual([])
  })
}

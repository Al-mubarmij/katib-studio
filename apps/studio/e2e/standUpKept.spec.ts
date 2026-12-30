/**
 * WHAT A COMIC KEEPS GOES WHERE THE PROJECT GOES (ADR 0262 SU-1 and SU-2): a file and back in a browser that
 * never had it, a duplicate, a version, and a note whose material comes with it; endings, callback, set and all.
 */
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { storedDocuments } from './countSeed'
import { CUPBOARD } from './cupboard'
import { sideOf } from './gigSeed'
import { openLibrary } from './library'
import { errorsOf, pageOf, shot, typeLines } from './notebookSeed'
import { linksOf, materialsOf, stored } from './oldMaterialsHelpers'
import { ACT, CALLED, CALLER, nameOf, writeAct } from './setSeed'
import { JOKE, save, select, stepsOf, typeWords } from './standUpSeed'
import { dragAcross } from './wordsInASource'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const menu = async (page: Page, ...names: (string | RegExp)[]) => {
  await page.getByRole('menubar').first().getByRole('menuitem', { name: names[0]!, exact: true }).click()
  for (const name of names.slice(1)) await page.getByRole('menuitem', { name, ...(typeof name === 'string' && { exact: true }) }).click()
}
const grid = (page: Page) => page.getByRole('grid', { name: 'Jokes in the set' })
const names = (page: Page) => grid(page).locator('tbody tr[data-reorder-row] .ep-title-line').allInnerTexts()
const tree = (page: Page, words: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${words}$`) }) }).first()
async function toSet(page: Page) {
  const node = tree(page, ACT.ar.set)
  if ((await node.count()) === 0) await tree(page, 'Sets').locator('.pt-twisty-hit').click()
  await node.click()
  await expect(grid(page)).toBeVisible()
}
const pane = (page: Page) => page.locator('#mr-pane')

test('an act goes out as a file and comes back whole, is duplicated, and an earlier version of it is restored', async ({ page, browser, baseURL }, info) => {
  test.setTimeout(150_000)
  page.setDefaultTimeout(15_000)
  await page.addInitScript(() => void delete (window as unknown as Record<string, unknown>).showSaveFilePicker)
  const errors = errorsOf(page)
  await writeAct(page, 'ar')
  await page.getByText(ACT.ar.project, { exact: true }).first().click()
  await expect(pageOf(page)).toBeVisible()
  await select(page, 'وأمشي ليها ساعة كاملة')
  await menu(page, 'Insert', 'Add take of the selection')
  await typeWords(page, JOKE.ar.kept)
  await expect(stepsOf(page)).toHaveText('Take 2 of 2')

  // A material, and words of it in a joke.
  await page.getByRole('button', { name: 'Materials', exact: true }).first().click()
  await pane(page).getByRole('button', { name: 'Add material' }).click()
  await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'Paste text' }).click()
  await expect(pane(page).getByRole('textbox', { name: /the source’s text/ })).toBeFocused()
  await page.keyboard.insertText(CUPBOARD.ar.said)
  await page.keyboard.press('Escape')
  await pageOf(page).locator('p').last().click()
  await page.keyboard.press('End')
  await dragAcross(page, '#mr-pane .mr-page', CUPBOARD.ar.said)
  await page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
  await expect(pageOf(page).locator('.pc-source-passage')).toHaveText(CUPBOARD.ar.said)
  await page.getByRole('button', { name: 'Close the materials pane' }).click()
  await save(page)
  await expect(page.locator('.ed-statusbar')).toContainText('Saved')

  /** Takes and callback by joke, and the set by what its rows stand for, with the jokes' ids left out. */
  const kept = async (on: Page) => {
    const all = await storedDocuments(on)
    const jokes = all.find(({ formatId }) => formatId === 'format.jokes')!.sections as unknown as Record<string, unknown>[]
    const at = (id: unknown) => jokes.findIndex((joke) => joke.id === id)
    const facts = jokes.map((joke) => ({
      body: joke.body,
      takes: Object.entries(joke).filter(([key]) => key.startsWith('take:')).map(([, take]) => (take as { text?: string }).text),
      line: Object.keys(joke).filter((key) => key.startsWith('line:')).length,
      calls: Object.keys(joke).filter((key) => key.startsWith('calls:')).map((key) => at(key.slice(6))),
    }))
    const set = all.find(({ formatId }) => formatId === 'format.set')! as unknown as { sections: { standsFor?: string }[]; target?: unknown }
    return { facts, set: set.sections.flatMap(({ standsFor }) => (standsFor ? [at(standsFor)] : [])), target: set.target }
  }
  const was = await kept(page)
  expect(was.set).toEqual([5, 1, 0, 2, 3, 4])
  expect(was.facts[Number(CALLER.slice(5))]!.calls).toEqual([Number(CALLED.slice(5))])
  expect(was.facts[0]!.takes).toHaveLength(2)

  // Out, in the form an older studio refuses, and into a browser that never had it.
  const download = page.waitForEvent('download')
  await menu(page, 'File', /Download a copy/)
  const file = info.outputPath('act.ktb')
  await (await download).saveAs(file)
  expect((JSON.parse(readFileSync(file, 'utf8')) as { ktbFormatVersion: number }).ktbFormatVersion).toBe(3)
  const elsewhere = await browser.newContext({ baseURL: baseURL!, serviceWorkers: 'block' })
  const fresh = await elsewhere.newPage()
  await fresh.addInitScript(() => void delete (window as unknown as Record<string, unknown>).showOpenFilePicker)
  await openLibrary(fresh)
  await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
  const input = fresh.locator('input[type="file"][accept=".ktb"]')
  await input.waitFor({ state: 'attached' })
  await input.setInputFiles(file)
  await expect(fresh.getByText(/Imported 2 documents/)).toBeVisible()
  expect(await kept(fresh)).toEqual(was)
  const [here, there] = [await stored(page), await stored(fresh)]
  expect(linksOf(there.documents, materialsOf(there))).toEqual(linksOf(here.documents, materialsOf(here)))
  expect(linksOf(there.documents, materialsOf(there)).join()).toContain('attached')
  await elsewhere.close()

  // The set is changed, then taken back to how it was.
  await toSet(page)
  await menu(page, 'File', 'Version history', 'Name current version…')
  const window = page.getByRole('dialog', { name: 'Name current version' })
  await window.getByRole('textbox', { name: 'Name current version' }).fill('One')
  await window.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(window).toBeHidden()
  // The window gives the keyboard back to its menu a moment after it closes.
  await expect(page.getByRole('menuitem', { name: 'File', exact: true })).toBeFocused()
  await grid(page).locator('tbody tr[data-reorder-row]').first().focus()
  await page.keyboard.press('Delete')
  await expect.poll(() => names(page)).toEqual([1, 0, 2, 3, 4].map((at) => nameOf('ar', at)))
  await menu(page, 'File', 'Version history', 'See version history')
  await page.locator('.vh-pick', { hasText: 'One' }).click()
  await expect(page.locator('.st-version li')).toHaveCount(6)
  expect(await sideOf(page.locator('.st-version li').first())).toBe('right')
  await shot(page, 'version-of-a-set', ['paper'])
  await page.locator('.vh-lens').getByRole('button', { name: 'Restore this version' }).click()
  await page.locator('.vh-lens').getByRole('button', { name: 'Restore', exact: true }).click()
  await expect(page.locator('.st-version')).toHaveCount(0)
  await expect.poll(() => names(page)).toEqual([5, 1, 0, 2, 3, 4].map((at) => nameOf('ar', at)))

  // A duplicate has jokes of its own, and its set and its callback are of those.
  await save(page)
  await expect(page.locator('.ed-statusbar')).toContainText('Saved')
  await openLibrary(page)
  await page.locator('.project-card').hover()
  await page.getByRole('button', { name: /^More actions for/ }).press('Enter')
  await page.getByRole('menuitem', { name: 'Duplicate' }).click()
  await page.getByRole('dialog', { name: 'Duplicate project' }).getByRole('button', { name: 'Duplicate', exact: true }).click()
  await expect(page.locator('.project-card')).toHaveCount(2)
  await page.locator('.project-card', { hasText: /copy/i }).locator('.project-open').click()
  await expect(stepsOf(page)).toHaveText('Take 2 of 2')
  await toSet(page)
  expect(await names(page)).toEqual([5, 1, 0, 2, 3, 4].map((at) => nameOf('ar', at)))
  await expect(grid(page).locator('tbody tr').first()).toContainText(`Calls back to ${nameOf('ar', 0)}, told later`)
  const sections = (await storedDocuments(page)).filter(({ formatId }) => formatId === 'format.jokes').map((one) => (one.sections ?? []).map((section) => (section as unknown as { id: string }).id))
  const rows = (await storedDocuments(page)).filter(({ formatId }) => formatId === 'format.set').map((one) => (one.sections ?? []).flatMap((section) => (section as { standsFor?: string }).standsFor ?? []))
  expect(sections).toHaveLength(2)
  // Each set stands for jokes of one page, and no two sets for the same page's.
  expect(rows.map((all) => sections.findIndex((ids) => all.every((id) => ids.includes(id)))).sort()).toEqual([0, 1])
  expect(errors).toEqual([])
})

test('a note that quotes a material takes it along when it turns into a joke', async ({ page }) => {
  const w = CUPBOARD.en
  page.setDefaultTimeout(10_000)
  const errors = errorsOf(page)
  await openLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toBeFocused()
  await typeLines(page, [JOKE.en.lines[0]])
  await page.getByRole('button', { name: 'Materials', exact: true }).first().click()
  await pane(page).getByRole('button', { name: 'Add material' }).click()
  await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'Paste text' }).click()
  await expect(pane(page).getByRole('textbox', { name: /the source’s text/ })).toBeFocused()
  await page.keyboard.insertText(w.said)
  await page.keyboard.press('Escape')
  await dragAcross(page, '#mr-pane .mr-page', w.said)
  await page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
  await expect(pageOf(page).locator('.pc-source-passage')).toHaveText(w.said)
  await page.getByRole('menuitem', { name: 'Turn into' }).click()
  await page.getByRole('menuitem', { name: 'Joke', exact: true }).click()
  await expect(page.getByText(/^Moved to .?Stand-up.?$/)).toBeVisible()
  const joke = async () => {
    const { projects, documents } = await stored(page)
    const act = projects.filter(({ metadata }) => (metadata as { projectTypeId?: string } | undefined)?.projectTypeId === 'project.stand-up')
    const pages = documents.filter(({ projectId }) => act.some(({ id }) => id === projectId))
    return linksOf(pages, materialsOf({ projects: act, documents: pages })).join()
  }
  await expect.poll(joke).toContain('attached attached')

  // Another goes to the same Jokes, and Undo takes back what came with it: the note, its joke and its material.
  const kept = async () => {
    const { projects, documents } = await stored(page)
    const act = projects.filter(({ metadata }) => (metadata as { projectTypeId?: string } | undefined)?.projectTypeId === 'project.stand-up')
    return { jokes: documents.filter(({ projectId }) => act.some(({ id }) => id === projectId)).flatMap(({ sections }) => (sections as { body: string }[]).filter(({ body }) => body)).length, materials: materialsOf({ projects: act, documents: documents.filter(({ projectId }) => act.some(({ id }) => id === projectId)) }).length }
  }
  await expect.poll(kept).toEqual({ jokes: 1, materials: 1 })
  await page.getByRole('button', { name: 'Back to the Library' }).click()
  await page.getByRole('button', { name: /^Notebook/ }).click()
  if (await pageOf(page).getByText(/\S/).count()) await page.getByRole('button', { name: 'New note' }).first().click()
  await expect(pageOf(page)).toBeFocused()
  await typeLines(page, [JOKE.en.lines[1]])
  if (!(await pane(page).isVisible())) await page.getByRole('button', { name: 'Materials', exact: true }).first().click()
  // It opens at the material read last.
  await pane(page).getByRole('button', { name: 'Materials', exact: true }).click()
  await page.getByRole('menu', { name: 'Materials' }).getByRole('menuitem', { name: 'Paste text' }).click()
  await expect(pane(page).getByRole('textbox', { name: /the source’s text/ })).toBeFocused()
  await page.keyboard.insertText(w.said)
  await page.keyboard.press('Escape')
  await dragAcross(page, '#mr-pane .mr-page', w.said)
  await page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
  await expect(pageOf(page).locator('.pc-source-passage')).toHaveText(w.said)
  await page.getByRole('menuitem', { name: 'Turn into' }).click()
  await page.getByRole('menuitem', { name: 'Joke', exact: true }).click()
  await expect.poll(kept).toEqual({ jokes: 2, materials: 2 })
  await expect(page.getByText(/^Moved to .?Stand-up.?$/)).toBeVisible()
  await page.locator('.toast-region').getByRole('button', { name: 'Undo' }).click()
  await expect(page.locator('header').getByText('Note', { exact: true })).toBeVisible()
  await expect(pageOf(page).locator('.pc-source-passage')).toHaveText(w.said)
  await expect.poll(kept).toEqual({ jokes: 1, materials: 1 })
  expect(errors).toEqual([])
})

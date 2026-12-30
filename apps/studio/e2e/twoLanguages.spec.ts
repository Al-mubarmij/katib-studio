/**
 * A JOKE IN TWO LANGUAGES (ADR 0262 SU-4), by job 22 of the design
 * (`docs/studio/reference/people-with-no-fixed-way-2026-12-27.md` §1), at the desk: the other one is written
 * beside the first and has its own ending; a set holds either, and says when both are in it.
 */
import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { storedDocuments } from './countSeed'
import { openLibrary } from './library'
import { caretAfter, errorsOf, pageOf, shot } from './notebookSeed'
import { manuscript } from './rolesSeed'
import { ACT, actDocuments, actProject, nameOf, orderKept, writeAct } from './setSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { COMICS, save, select, typeWords, type Comic } from './standUpSeed'
import { otherOf, OTHER, tiesKept } from './twoSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const violations = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const menu = async (page: Page, ...names: (string | RegExp)[]) => {
  await page.getByRole('menubar').first().getByRole('menuitem', { name: names[0]!, exact: true }).click()
  for (const name of names.slice(1)) await page.getByRole('menuitem', { name, ...(typeof name === 'string' && { exact: true }) }).click()
}
const card = (page: Page) => page.getByRole('region', { name: 'Other language' })
const beside = (page: Page) => page.locator('.mr-pane')
const tree = (page: Page, words: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${words}$`) }) }).first()
const line = (page: Page, comic: Comic, at: number) => pageOf(page).locator('p').filter({ hasText: ACT[comic].jokes[at]![1] })
const setRow = (page: Page, name: string) => page.getByRole('grid', { name: 'Jokes in the set' }).locator('tbody tr[data-reorder-row]').filter({ has: page.locator('.ep-title-line').filter({ hasText: name }) })

async function open(page: Page, comic: Comic, documents = actDocuments(comic)) {
  await writeAct(page, comic, documents)
  await page.getByText(ACT[comic].project, { exact: true }).first().click()
  await expect(pageOf(page)).toBeVisible()
  await tree(page, 'Jokes').click()
}

for (const comic of COMICS)
  test(`${comic}: the other one is written beside the first, has its own ending, and a set with both says so`, async ({ page }) => {
    const errors = errorsOf(page)
    const w = OTHER[comic]
    const first = nameOf(comic, 1)
    await open(page, comic)
    const body = ACT[comic].jokes[1]![1]
    await caretAfter(line(page, comic, 1))
    await expect(card(page)).toBeVisible()
    await card(page).getByRole('button', { name: 'Choose a joke…' }).click()
    await shot(page, `two-${comic}-choose`, ['paper'])
    await page.getByRole('menuitem', { name: 'New joke' }).click()
    // The caret is in the new one, right after the first, and the first is beside it to write from.
    await expect(beside(page)).toContainText(body)
    await expect(beside(page).getByRole('heading')).toHaveText(first)
    await expect(pageOf(page)).toBeFocused()
    await page.waitForTimeout(300)
    for (const [at, words] of w.lines.entries()) {
      if (at > 0) await page.keyboard.press('Enter')
      await typeWords(page, words)
    }
    await expect(otherOf(page, w.name)).toBeVisible()
    await expect(otherOf(page, first)).toBeVisible()
    await expect(card(page).getByRole('button', { name: first, exact: true })).toBeVisible()
    await shot(page, `two-${comic}`)
    expect(await violations(page)).toEqual([])

    // Another ending on it is its own: nothing is carried to the first, and nothing says the first is behind.
    await select(page, w.lines.at(-1)!)
    await menu(page, 'Insert', 'Add take of the selection')
    await typeWords(page, w.ending)
    await expect(beside(page)).toContainText(body)
    await save(page)
    await expect.poll(() => tiesKept(page)).toEqual([[1, 2]])
    const kept = (await storedDocuments(page)).find(({ formatId }) => formatId === 'format.jokes')!.sections!
    expect(kept[1]!.body).toBe(body)
    expect(Object.keys(kept[1]!).filter((key) => /^(take|line):/.test(key))).toEqual([])
    expect(kept[2]!.body).toContain(w.ending)
    expect(kept).toHaveLength(9)

    // From the first, the other opens beside it; Open in full goes there and leaves the first beside.
    await beside(page).getByRole('button', { name: 'Close the joke pane' }).click()
    await expect(beside(page)).toHaveCount(0)
    await otherOf(page, w.name).click()
    await expect(beside(page)).toContainText(w.ending)
    await beside(page).getByRole('button', { name: 'Open in full' }).click()
    await expect(beside(page)).toContainText(body)
    await expect(card(page).getByRole('button', { name: first, exact: true })).toBeVisible()

    await beside(page).getByRole('button', { name: 'Close the joke pane' }).click()

    // The set has the first one. With the other put in, each row says they are one joke.
    if ((await tree(page, ACT[comic].set).count()) === 0) await tree(page, 'Sets').locator('.pt-twisty-hit').click()
    await tree(page, ACT[comic].set).click()
    await expect(setRow(page, first)).toBeVisible()
    await expect(setRow(page, first)).not.toContainText('Same joke as')
    await page.getByRole('button', { name: `Add “${w.name}” to the set`, exact: true }).click()
    await expect(setRow(page, first)).toContainText(new RegExp(`Same joke as .?${w.name}`))
    await expect(setRow(page, w.name)).toContainText(new RegExp(`Same joke as .?${first}`))
    await shot(page, `two-${comic}-set`)
    expect(await violations(page)).toEqual([])
    expect(await orderKept(page).then((ids) => ids.length)).toBeGreaterThan(0)
    expect(errors).toEqual([])
  })

test('two that are written already are tied, cut, restored, parted from each other, and never offered to a third', async ({ page }) => {
  const errors = errorsOf(page)
  await open(page, 'mixed')
  const name = (at: number) => nameOf('mixed', at)
  const choose = async (at: number) => {
    await caretAfter(line(page, 'mixed', at))
    await card(page).getByRole('button', { name: 'Choose a joke…' }).click()
  }
  await choose(0)
  await page.getByRole('menuitem', { name: name(1), exact: true }).click()
  await expect(otherOf(page, name(1))).toBeVisible()
  await expect(card(page).getByRole('button', { name: 'Choose a joke…' })).toHaveCount(0)
  await choose(2)
  await expect(page.getByRole('menuitem', { name: name(3), exact: true })).toBeVisible()
  for (const tied of [0, 1, 2]) await expect(page.getByRole('menu').getByRole('menuitem', { name: name(tied), exact: true })).toHaveCount(0)
  await page.keyboard.press('Escape')

  // The other is read beside, and cut: the pane goes with it and the first is one joke again.
  await otherOf(page, name(1)).click()
  await expect(beside(page)).toContainText('wedding')
  await line(page, 'mixed', 1).hover()
  await pageOf(page).getByRole('button', { name: `Remove ${name(1)}`, exact: true }).click()
  await expect(beside(page)).toHaveCount(0)
  await expect(otherOf(page, name(1))).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
  await expect(otherOf(page, name(1))).toBeVisible()
  await expect(otherOf(page, name(0))).toBeVisible()

  await caretAfter(line(page, 'mixed', 1))
  await card(page).getByRole('button', { name: `Remove “${name(0)}”` }).click()
  await expect(otherOf(page, name(0))).toHaveCount(0)
  await expect(otherOf(page, name(1))).toHaveCount(0)
  await page.waitForTimeout(200)
  await page.keyboard.press('ControlOrMeta+z')
  await expect(otherOf(page, name(1))).toBeVisible()
  expect(errors).toEqual([])
})

test('an empty one begun in another language is that joke’s, and New joke starts its own', async ({ page }) => {
  await open(page, 'en')
  await caretAfter(line(page, 'en', 7))
  await card(page).getByRole('button', { name: 'Choose a joke…' }).click()
  await page.getByRole('menuitem', { name: 'New joke' }).click()
  await expect(otherOf(page, 'Untitled joke')).toBeVisible()
  await menu(page, 'File', 'New joke')
  await page.waitForTimeout(300)
  await typeWords(page, 'A joke of its own.')
  await save(page)
  await expect.poll(() => tiesKept(page)).toEqual([[7, 8]])
  const kept = (await storedDocuments(page)).find(({ formatId }) => formatId === 'format.jokes')!.sections!
  expect([kept[8]!.body, kept[9]!.body]).toEqual(['', 'A joke of its own.'])
})

const tied = () => {
  const documents = actDocuments('mixed')
  documents[0] = { ...documents[0]!, sections: documents[0]!.sections.map((joke, at) => (at === 0 ? { ...joke, 'also:joke-1': true } : joke)) }
  return documents
}

test('two people each tie one while one is offline, both are kept, and a viewer reads the other beside', async ({ browser, baseURL }) => {
  test.setTimeout(150_000)
  const server = new ShareStandIn(baseURL)
  const [ana, basma, viewer] = [server.person('ana'), server.person('basma'), server.person('viewer')]
  const documents = tied()
  const id = await server.createProject(ana, buildProjectSeed({ project: actProject('mixed', documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, 'editor')
  await server.share(id, ana, viewer, 'viewer')
  const as = async (from: Browser, person: StandInPerson) => {
    const context = await from.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 } })
    server.signIn(context, person)
    await server.attach(context)
    const page = await context.newPage()
    page.setDefaultTimeout(10_000)
    await page.goto(`/?project=${id}`)
    await expect(pageOf(page)).toBeVisible({ timeout: 30_000 })
    return page
  }
  const name = (at: number) => nameOf('mixed', at)
  const [one, two] = [await as(browser, ana), await as(browser, basma)]
  const errors = [errorsOf(one), errorsOf(two)]
  const tie = async (page: Page, at: number, to: number) => {
    await caretAfter(line(page, 'mixed', at))
    await card(page).getByRole('button', { name: 'Choose a joke…' }).click()
    await page.getByRole('menuitem', { name: name(to), exact: true }).click()
  }
  server.cut(two.context())
  await tie(one, 2, 3)
  await tie(two, 6, 7)
  server.restore(two.context())
  for (const page of [one, two]) for (const at of [0, 1, 2, 3, 6, 7]) await expect(otherOf(page, name(at)).first()).toBeVisible({ timeout: 30_000 })
  expect(errors.flat()).toEqual([])

  const reader = await as(browser, viewer)
  await otherOf(reader, name(1)).click()
  await expect(beside(reader)).toContainText('wedding')
  await caretAfter(line(reader, 'mixed', 0))
  await expect(card(reader).getByRole('button', { name: `Remove “${name(1)}”` })).toHaveAttribute('aria-disabled', 'true')
  await shot(reader, 'two-viewer', ['paper'])
})

test('a tie goes out in a file and comes back, and a duplicate’s is between its own', async ({ page, browser, baseURL }, info) => {
  test.setTimeout(120_000)
  await page.addInitScript(() => void delete (window as unknown as Record<string, unknown>).showSaveFilePicker)
  await open(page, 'mixed', tied())
  expect(await tiesKept(page)).toEqual([[0, 1]])
  const download = page.waitForEvent('download')
  await menu(page, 'File', /Download a copy/)
  const file = info.outputPath('two.ktb')
  await (await download).saveAs(file)
  // Nobody's words are lost in a copy of the studio that does not know a tie, so it still opens there.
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
  expect(await tiesKept(fresh)).toEqual([[0, 1]])
  await elsewhere.close()
  await openLibrary(page)
  await page.locator('.project-card').hover()
  await page.getByRole('button', { name: /^More actions for/ }).press('Enter')
  await page.getByRole('menuitem', { name: 'Duplicate' }).click()
  await page.getByRole('dialog', { name: 'Duplicate project' }).getByRole('button', { name: 'Duplicate', exact: true }).click()
  await expect(page.locator('.project-card')).toHaveCount(2)
  expect(await tiesKept(page)).toEqual([[0, 1], [0, 1]])
})

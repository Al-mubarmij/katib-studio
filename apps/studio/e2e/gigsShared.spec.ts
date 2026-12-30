/**
 * GIGS WITH OTHER PEOPLE IN THEM, AND WHERE A PROJECT GOES (ADR 0262 SU-3, ADR 0236): two people mark one
 * night at once, one of them offline; a viewer reads it; and a night goes out in a file and comes back, is
 * duplicated, and an earlier version of it is restored.
 */
import { readFileSync } from 'node:fs'
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { storedDocuments } from './countSeed'
import { expectMark, gigDocument, gigsKept, markOf, NIGHT, press, sideOf, told } from './gigSeed'
import { openLibrary } from './library'
import { errorsOf, pageOf, shot } from './notebookSeed'
import { manuscript } from './rolesSeed'
import { ACT, actDocuments, actProject, nameOf, writeAct } from './setSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { save, type Comic } from './standUpSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const tree = (page: Page, words: RegExp) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: words }) }).first()
const menu = async (page: Page, ...all: (string | RegExp)[]) => {
  await page.getByRole('menubar').first().getByRole('menuitem', { name: all[0]!, exact: true }).click()
  for (const name of all.slice(1)) await page.getByRole('menuitem', { name, ...(typeof name === 'string' && { exact: true }) }).click()
}
async function toGig(page: Page, label: RegExp) {
  if ((await tree(page, label).count()) === 0) await tree(page, /^Gigs$/).locator('.pt-twisty-hit').click()
  await tree(page, label).click()
  await expect(told(page)).toBeVisible()
}
const writeUnder = async (page: Page, joke: string, words: string) => {
  await page.getByRole('button', { name: `Write what was new in “${joke}”` }).click()
  await page.keyboard.insertText(words)
  await page.keyboard.press('Escape')
}
const night = (comic: Comic) => gigDocument(comic, { id: 'gig', place: NIGHT[comic].club, day: '2026-12-17', told: [[0], [1, 'laugh', NIGHT[comic].more], [2]] })

async function opened(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 } })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await expect(pageOf(page)).toBeVisible({ timeout: 30_000 })
  return page
}
async function shared(server: ShareStandIn, comic: Comic, role: 'editor' | 'viewer') {
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const documents = [...actDocuments(comic), night(comic)]
  const id = await server.createProject(ana, buildProjectSeed({ project: actProject(comic, documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, role)
  return { ana, basma, id }
}

for (const comic of ['en', 'ar'] as const)
  test(`${comic}: two people mark one night and write under it, one of them offline`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, comic, 'editor')
    const [one, two] = [await opened(browser, server, ana, id), await opened(browser, server, basma, id)]
    const errors = [errorsOf(one), errorsOf(two)]
    const name = (at: number) => nameOf(comic, at)
    const club = new RegExp(NIGHT[comic].club)
    for (const page of [one, two]) await toGig(page, club)

    await press(one, name(0), 'Laugh')
    await expect(markOf(two, name(0), 'Laugh')).toBeChecked()

    server.cut(two.context())
    await press(one, name(2), 'No laugh')
    await writeUnder(one, name(0), NIGHT[comic].found)
    await press(two, name(0), 'Not told')
    await writeUnder(two, name(2), NIGHT[comic].about)
    server.restore(two.context())
    for (const page of [one, two]) {
      await expect(markOf(page, name(2), 'No laugh')).toBeChecked({ timeout: 30_000 })
      await expectMark(page, name(0), 'Not told')
      for (const words of [NIGHT[comic].found, NIGHT[comic].about, NIGHT[comic].more]) await expect(told(page).getByRole('button', { name: words })).toBeVisible()
    }
    // A line one of them puts into the joke says so on the other's screen.
    await told(one).getByRole('button', { name: NIGHT[comic].found }).click()
    await one.getByRole('menuitem', { name: 'Add to the joke' }).click()
    for (const page of [one, two]) await expect(told(page).getByText('Added to the joke')).toBeVisible()
    await shot(two, `shared-${comic}`, ['paper'])
    expect(errors.flat()).toEqual([])
  })

test('a viewer reads a night, and marks nothing', async ({ browser, baseURL }) => {
  test.setTimeout(90_000)
  const server = new ShareStandIn(baseURL)
  const { basma, id } = await shared(server, 'en', 'viewer')
  const page = await opened(browser, server, basma, id)
  await toGig(page, new RegExp(NIGHT.en.club))
  await expect(markOf(page, nameOf('en', 0), 'Laugh')).toBeDisabled()
  await expect(page.locator('.gg-place')).toHaveValue(NIGHT.en.club)
  await expect(page.locator('.gg-place')).toBeDisabled()
  await shot(page, 'viewer', ['paper'])
})

test('two nights in one day go out as a file and come back, are duplicated, and an earlier version is restored', async ({ page, browser, baseURL }, info) => {
  test.setTimeout(120_000)
  page.setDefaultTimeout(15_000)
  await page.addInitScript(() => void delete (window as unknown as Record<string, unknown>).showSaveFilePicker)
  const errors = errorsOf(page)
  const w = NIGHT.ar
  const late = gigDocument('ar', { id: 'late', place: w.club, day: '2026-12-17', told: [[3, 'no-laugh', w.found]], made: '2026-12-28T10:00:00.000Z' })
  await writeAct(page, 'ar', [...actDocuments('ar'), night('ar'), late])
  await page.getByText(ACT.ar.project, { exact: true }).first().click()
  await expect(pageOf(page)).toBeVisible()
  await tree(page, /^Gigs$/).locator('.pt-twisty-hit').click()
  await expect(page.getByRole('treeitem').filter({ hasText: w.club })).toHaveCount(2)

  const facts = async (on: Page) => {
    const jokes = (await storedDocuments(on)).find(({ formatId }) => formatId === 'format.jokes')!.sections as unknown as { id: string }[]
    return (await gigsKept(on)).map(({ rows, ...rest }) => ({ ...rest, rows: rows.map(({ of, ...row }) => ({ ...row, of: jokes.findIndex(({ id }) => id === of) })) })).sort((a, b) => a.rows.length - b.rows.length)
  }
  const was = await facts(page)
  expect(was.map(({ rows }) => rows.map(({ of }) => of))).toEqual([[3], [0, 1, 2]])
  const download = page.waitForEvent('download')
  await menu(page, 'File', /Download a copy/)
  const file = info.outputPath('nights.ktb')
  await (await download).saveAs(file)
  expect((JSON.parse(readFileSync(file, 'utf8')) as { ktbFormatVersion: number }).ktbFormatVersion).toBe(4)
  const elsewhere = await browser.newContext({ baseURL: baseURL!, serviceWorkers: 'block' })
  const fresh = await elsewhere.newPage()
  await fresh.addInitScript(() => void delete (window as unknown as Record<string, unknown>).showOpenFilePicker)
  await openLibrary(fresh)
  await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
  const input = fresh.locator('input[type="file"][accept=".ktb"]')
  await input.waitFor({ state: 'attached' })
  await input.setInputFiles(file)
  await expect(fresh.getByText(/Imported 4 documents/)).toBeVisible()
  expect(await facts(fresh)).toEqual(was)
  await elsewhere.close()

  // A mark is changed, then the night is taken back to how it was.
  await page.getByRole('treeitem').filter({ hasText: w.club }).last().click()
  await expect(told(page).locator('.gg-row')).toHaveCount(3)
  await menu(page, 'File', 'Version history', 'Name current version…')
  const window = page.getByRole('dialog', { name: 'Name current version' })
  await window.getByRole('textbox', { name: 'Name current version' }).fill('One')
  await window.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(window).toBeHidden()
  await expect(page.getByRole('menuitem', { name: 'File', exact: true })).toBeFocused()
  await press(page, nameOf('ar', 1), 'Not told')
  await menu(page, 'File', 'Version history', 'See version history')
  await page.locator('.vh-pick', { hasText: 'One' }).click()
  await expect(page.locator('.gg-version li')).toHaveCount(3)
  await expect(page.locator('.gg-version')).toContainText('Laugh')
  expect(await sideOf(page.locator('.gg-version__rows p:not(.gg-version__name)').first())).toBe('right')
  await shot(page, 'version', ['paper'])
  await page.locator('.vh-lens').getByRole('button', { name: 'Restore this version' }).click()
  await page.locator('.vh-lens').getByRole('button', { name: 'Restore', exact: true }).click()
  await expect(page.locator('.gg-version')).toHaveCount(0)
  await expectMark(page, nameOf('ar', 1), 'Laugh')

  await save(page)
  await expect(page.locator('.ed-statusbar')).toContainText('Saved')
  await openLibrary(page)
  await page.locator('.project-card').hover()
  await page.getByRole('button', { name: /^More actions for/ }).press('Enter')
  await page.getByRole('menuitem', { name: 'Duplicate' }).click()
  await page.getByRole('dialog', { name: 'Duplicate project' }).getByRole('button', { name: 'Duplicate', exact: true }).click()
  await expect(page.locator('.project-card')).toHaveCount(2)
  // The copy's nights are of the copy's own jokes.
  const all = await storedDocuments(page)
  const pagesOfJokes = all.filter(({ formatId }) => formatId === 'format.jokes').map(({ sections }) => (sections as unknown as { id: string }[]).map(({ id }) => id))
  const nights = (await gigsKept(page)).map(({ rows }) => pagesOfJokes.findIndex((ids) => rows.every(({ of }) => ids.includes(of))))
  expect(nights.sort()).toEqual([0, 0, 1, 1])
  expect(errors).toEqual([])
})

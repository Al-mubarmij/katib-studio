/**
 * THE PREP SHEET (VD-20, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/a-prep-sheet.md`; the phone's checks are `phone-prep-sheet.spec.ts`; the
 * library is `prepSheetSeed.ts`'s.
 *
 *  · every part in the profile's order, in both languages, and only the marked words of a material;
 *  · a project with only a brief has that part and no word of the others;
 *  · a ticked name is found in other projects, in Arabic with a letter joined to it, newest first,
 *    folded after the first few with a count, and nothing is kept;
 *  · every entry leads to its place, and Back returns to the sheet with the ticks still there;
 *  · print and Word carry it whole, right to left where it is;
 *  · the hand-off holds it back, and never carries what other projects say;
 *  · a library of 200 documents answers without freezing the page;
 *  · a viewer of a shared project can use all of it, and nothing of their own library reaches the project.
 */
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { extractZip } from './helpers'
import { selectedWords } from './namesPageSeed'
import { LANGUAGES, PREP, prepDocument, writeALargeLibrary, writeOnlyABrief, writeOthers, writePrep } from './prepSheetSeed'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { stored } from './shownNumeralsSeed'
import { openLibrary } from './library'

const SHOTS = process.env.VD20_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png`, fullPage: false })
}

const writing = (page: Page) => page.locator('.ProseMirror').first()
const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })
const sheet = (page: Page) => page.getByRole('main')
const part = (page: Page, name: string) => sheet(page).getByRole('region', { name, exact: true })
const tick = (page: Page, word: string) => sheet(page).getByRole('checkbox', { name: word, exact: true })
const hits = (page: Page, word: string) => sheet(page).getByRole('group', { name: word, exact: true }).getByRole('listitem').getByRole('button')
const back = (page: Page) => page.getByRole('button', { name: 'Back to Prep sheet' })
const title = (page: Page) => page.getByRole('heading', { level: 1, name: 'Prep sheet' })

async function openSheet(page: Page, project: string): Promise<void> {
  await page.locator('.project-card', { hasText: project }).locator('.project-open').click()
  await expect(writing(page)).toBeVisible()
  await treeRow(page, 'Brief').click()
  await page.getByRole('button', { name: 'Prep sheet', exact: true }).click()
  await expect(title(page)).toBeVisible()
}
/** What stands on the paper, the dialog itself stood in for. */
const keepThePaper = (page: Page) =>
  page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    window.print = () => {
      ;(window as unknown as { __paper: string[] }).__paper = [document.title, document.querySelector('.pr-sheet')!.outerHTML]
      window.dispatchEvent(new Event('afterprint'))
    }
  })
/** What was printed. What prints is fetched with the first press, so it is waited for. */
const paper = async (page: Page) => {
  const held = await page.waitForFunction(() => (window as unknown as { __paper?: string[] }).__paper)
  return (await held.jsonValue())!
}

test.use({ viewport: { width: 1440, height: 900 } })

for (const language of LANGUAGES) {
  const w = PREP[language]
  test.describe(`the prep sheet, desk, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
    test('every part in order, with only the marked words of a material', async ({ page }) => {
      await writePrep(page, language)
      await openSheet(page, w.project)
      await expect(sheet(page).getByRole('heading', { level: 2 })).toHaveText([...w.parts])
      const brief = part(page, w.parts[0])
      await expect(brief.getByRole('heading', { level: 3 })).toHaveText([...w.labels])
      for (const line of Object.values(w.brief)) await expect(brief).toContainText(line)
      const materials = part(page, w.parts[1])
      await expect(materials.getByRole('heading', { level: 3 })).toHaveText([w.material, w.other])
      for (const words of [w.kind, w.source, w.address, w.otherSource, ...w.keywords]) await expect(materials).toContainText(words)
      await expect(materials.getByRole('listitem')).toHaveCount(2)
      await expect(materials.getByRole('listitem').nth(0)).toContainText(w.marked[0])
      await expect(materials.getByRole('listitem').nth(1)).toContainText(w.marked[1])
      await expect(sheet(page)).not.toContainText(w.unmarked)
      await expect(materials.getByRole('link', { name: w.address })).toHaveAttribute('href', w.address)
      const names = part(page, w.parts[2])
      for (const words of [w.name, w.alias, w.note, w.second]) await expect(names).toContainText(words)
      await expect(part(page, w.parts[3]).getByRole('button')).toHaveText([...w.keywords])
      await shot(page, `${language}-sheet`)
      // An Arabic line starts at the right, and its heading with it.
      for (const line of [brief.getByRole('heading', { level: 2 }), brief.getByRole('heading', { level: 3 }).first(), materials.getByRole('listitem').first().getByRole('button')]) {
        expect(await line.evaluate((element) => getComputedStyle(element).direction)).toBe(language === 'ar' ? 'rtl' : 'ltr')
      }
      expect(await sheet(page).locator('.tm-view').evaluate((view) => view.scrollWidth <= view.clientWidth)).toBe(true)
      await page.getByRole('button', { name: 'Back to Brief', exact: true }).click()
      await expect(page.getByRole('heading', { level: 1, name: 'Brief' })).toBeVisible()
    })

    test('a ticked name is found in the other projects, newest first, and nothing is kept', async ({ page }) => {
      await writePrep(page, language)
      const kept = [await stored(page, 'projects', 'prep-project'), await stored(page, 'documents', 'prep-doc')]
      await openSheet(page, w.project)
      const said = part(page, w.parts[4])
      await expect(said.getByRole('checkbox')).toHaveCount(4)
      for (const box of await said.getByRole('checkbox').all()) await expect(box).not.toBeChecked()
      await tick(page, w.name).click()
      await expect(said.getByRole('heading', { level: 3, name: w.name })).toBeVisible()
      await expect(said).toContainText('9 places in 2 documents')
      await expect(hits(page, w.name)).toHaveCount(5)
      await expect(hits(page, w.name).first()).toContainText(w.recent.line(1))
      await expect(said).toContainText(`${w.recent.project} · ${w.recent.document} · ${w.recent.title}`)
      await said.getByRole('button', { name: 'Show 4 more places' }).click()
      await expect(hits(page, w.name)).toHaveCount(9)
      await expect(hits(page, w.name).nth(7)).toHaveText(`${w.old.title}${w.old.project} · ${w.old.document} · ${w.old.title}`)
      await expect(hits(page, w.name).nth(8).locator('strong')).toHaveText(w.old.words)
      await expect(said).toContainText(`${w.old.project} · ${w.old.document} · ${w.old.title}`)
      await hits(page, w.name).nth(8).scrollIntoViewIfNeeded()
      await shot(page, `${language}-said`)
      await tick(page, w.second).click()
      await expect(said).toContainText(`“${w.second}” is not in any other project.`)
      await tick(page, w.name).click()
      await expect(hits(page, w.name)).toHaveCount(0)
      expect([await stored(page, 'projects', 'prep-project'), await stored(page, 'documents', 'prep-doc')]).toEqual(kept)
      // Left and opened again, nothing is ticked.
      await page.getByRole('button', { name: 'Back to Brief', exact: true }).click()
      await page.getByRole('button', { name: 'Prep sheet', exact: true }).click()
      await expect(tick(page, w.second)).not.toBeChecked()
    })

    test('every entry leads to its place, and Back returns to the sheet', async ({ page }) => {
      await writePrep(page, language)
      await openSheet(page, w.project)
      await tick(page, w.name).click()
      await part(page, w.parts[4]).getByRole('button', { name: 'Show 4 more places' }).click()
      await hits(page, w.name).nth(8).click()
      await expect(writing(page)).toContainText(w.old.words)
      await expect.poll(async () => (await selectedWords(page)).words).toBe(w.old.words)
      expect((await selectedWords(page)).before).toBe(w.old.before)
      await back(page).click()
      await expect(title(page)).toBeVisible()
      await expect(tick(page, w.name)).toBeChecked()
      // The place left for is in the list and in view, folded or not.
      await expect(sheet(page).locator('[aria-current]')).toBeInViewport()
      await expect(sheet(page).locator('[aria-current] strong')).toHaveText(w.old.words)

      await part(page, w.parts[1]).getByRole('button', { name: w.marked[1] }).click()
      await expect(sheet(page)).toContainText(w.unmarked)
      await back(page).click()
      await expect(title(page)).toBeVisible()
      // The second document's material opens in that document, and Back opens the first again.
      await part(page, w.parts[1]).getByRole('button', { name: w.other }).click()
      await expect(sheet(page).getByText(w.otherSource).or(sheet(page).locator(`[value="${w.otherSource}"]`)).first()).toBeVisible()
      await back(page).click()
      await expect(title(page)).toBeVisible()
      await part(page, w.parts[2]).getByRole('button').first().click()
      await expect(page.getByRole('textbox', { name: 'Word or name' })).toHaveValue(w.name)
      await back(page).click()
      await part(page, w.parts[3]).getByRole('button').first().click()
      await expect(page.getByRole('heading', { level: 1, name: 'Keywords' })).toBeVisible()
      await back(page).click()
      await expect(tick(page, w.name)).toBeChecked()
      // Gone elsewhere, the sheet is let go: the Brief opens on its fields.
      await page.getByRole('treeitem', { name: w.section }).first().click()
      await expect(writing(page)).toBeVisible()
      await treeRow(page, 'Brief').click()
      await expect(page.getByRole('heading', { level: 1, name: 'Brief' })).toBeVisible()
    })

    test('print and Word carry the sheet whole, each line from its own side', async ({ page }) => {
      await keepThePaper(page)
      await writePrep(page, language)
      await openSheet(page, w.project)
      await tick(page, w.name).click()
      await expect(hits(page, w.name)).toHaveCount(5)
      await page.getByRole('button', { name: 'Print', exact: true }).click()
      const [fileTitle, html] = await paper(page)
      expect(fileTitle).toContain(language === 'en' ? 'port' : 'الميناء')
      const words = language === 'en' ? 'Prep sheet' : 'ورقة التحضير'
      for (const text of [w.project, words, ...w.parts, ...w.labels, w.material, w.kind, ...w.marked, w.name, w.alias, w.note, w.old.project, w.recent.document]) expect(html).toContain(text)
      expect(html!.match(/class="pr-line"[^>]*>[^<]*<strong/g)).toHaveLength(9)
      expect(html).toContain(`<a href="${w.address}">`)
      expect(html!.match(/<a /g)).toHaveLength(1)
      expect(html).not.toContain(w.unmarked)
      const dir = language === 'ar' ? 'rtl' : 'ltr'
      expect(html).toMatch(new RegExp(`<h2 class="pr-section" dir="${dir}"[^>]*>${w.parts[4]}`))
      const drawn = await page.context().newPage()
      await drawn.setViewportSize({ width: 800, height: 1100 })
      await drawn.setContent(html!)
      await shot(drawn, `${language}-paper`)
      await drawn.close()

      const download = page.waitForEvent('download')
      await page.getByRole('button', { name: 'Download Word', exact: true }).click()
      const file = await download
      expect(file.suggestedFilename()).toMatch(/\.docx$/)
      await file.saveAs(test.info().outputPath('sheet.docx'))
      extractZip(test.info().outputPath('sheet.docx'), test.info().outputPath('sheet'))
      const xml = readFileSync(test.info().outputPath('sheet/word/document.xml'), 'utf8')
      for (const text of [w.project, words, ...w.parts, ...w.marked, w.note, w.old.project]) expect(xml).toContain(text)
      expect(xml).not.toContain(w.unmarked)
      expect(xml.match(/<w:hyperlink /g)).toHaveLength(1)
      expect(readFileSync(test.info().outputPath('sheet/word/_rels/document.xml.rels'), 'utf8')).toContain(w.address)
      expect(/<w:bidi\/>/.test(xml)).toBe(language === 'ar')
      if (SHOTS) await file.saveAs(`${SHOTS}/${language}.docx`)
    })

    test('the hand-off holds it back, and ticked it carries it without the other projects', async ({ page }) => {
      await keepThePaper(page)
      await writePrep(page, language)
      await openSheet(page, w.project)
      await tick(page, w.name).click()
      await expect(hits(page, w.name)).toHaveCount(5)
      await page.getByRole('button', { name: /Hand off/ }).first().click()
      await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
      const folder = async (name: string) => {
        const download = page.waitForEvent('download')
        await page.getByRole('button', { name: 'Make the folder', exact: true }).click()
        const zip = test.info().outputPath(`${name}.zip`)
        await (await download).saveAs(zip)
        extractZip(zip, test.info().outputPath(name))
        return new Map(readdirSync(test.info().outputPath(name), { recursive: true, withFileTypes: true }).filter((file) => file.isFile()).map((file) => [file.name.normalize('NFC'), readFileSync(`${file.parentPath}/${file.name}`, 'utf8')]))
      }
      const box = page.getByRole('checkbox', { name: /^Prep sheet/ })
      await expect(box).not.toBeChecked()
      expect([...(await folder('without')).keys()].filter((name) => name.includes('prep-sheet'))).toEqual([])
      await box.scrollIntoViewIfNeeded()
      await shot(page, `${language}-hand-off`)
      await box.click()
      const files = [...(await folder('with'))].filter(([name]) => name.includes('prep-sheet'))
      expect(files).toHaveLength(1)
      const html = files[0]![1]
      for (const text of [w.project, w.material, w.other, ...w.marked, w.name, w.note, ...w.parts.slice(0, 4)]) expect(html).toContain(text)
      for (const text of [w.parts[4], w.old.project, w.recent.project, w.unmarked]) expect(html).not.toContain(text)
      expect(html).toContain(language === 'ar' ? '<html lang="ar" dir="rtl">' : '<html lang="en">')
    })
  })
}

test('a project with only a brief has that part, and no word of the others', async ({ page }) => {
  await writeOnlyABrief(page)
  await openSheet(page, 'Bare')
  await expect(sheet(page).getByRole('heading', { level: 2 })).toHaveText(['Brief'])
  await expect(sheet(page).getByRole('heading', { level: 3 })).toHaveText(['The angle'])
  await expect(sheet(page).getByRole('checkbox')).toHaveCount(0)
  await expect(sheet(page)).toContainText('From the water')
  await shot(page, 'only-a-brief')
})

test('a library of 200 documents answers without freezing the page', async ({ page }) => {
  test.setTimeout(120_000)
  await page.addInitScript(() => {
    const seen = ((window as unknown as { __long: number[] }).__long = [] as number[])
    new PerformanceObserver((list) => list.getEntries().forEach((entry) => seen.push(Math.round(entry.duration)))).observe({ entryTypes: ['longtask'] })
  })
  await writePrep(page, 'en')
  await writeALargeLibrary(page, 200)
  await openSheet(page, PREP.en.project)
  await page.waitForTimeout(500)
  await page.evaluate(() => (window as unknown as { __long: number[] }).__long.splice(0))
  const from = Date.now()
  await tick(page, 'Khartoum').click()
  await expect(part(page, 'In your other projects')).toContainText('409 places in 202 documents', { timeout: 60_000 })
  const took = Date.now() - from
  const first = await page.evaluate(() => (window as unknown as { __long: number[] }).__long.splice(0))
  await tick(page, 'trade').click()
  await expect(part(page, 'In your other projects')).toContainText('“trade” is not in any other project.', { timeout: 60_000 })
  const again = await page.evaluate(() => (window as unknown as { __long: number[] }).__long.splice(0))
  console.log(`200 documents: answered in ${took} ms; tasks over 50 ms, the first word ${JSON.stringify(first)}, the next ${JSON.stringify(again)}`)
  expect(Math.max(0, ...first, ...again)).toBeLessThan(200)
  await expect(hits(page, 'Khartoum')).toHaveCount(5)
  await part(page, 'In your other projects').getByRole('button', { name: 'Show 404 more places' }).click()
  await expect(hits(page, 'Khartoum')).toHaveCount(409)
})

test('a viewer of a shared project has all of it, and their own library stays theirs', async ({ browser, baseURL }) => {
  test.setTimeout(120_000)
  const w = PREP.ar
  const server = new ShareStandIn(baseURL)
  const [owner, viewer] = [server.person('maya'), server.person('omar')]
  // The project's keyword is a name the viewer's own projects say. It has set no language, so the
  // sheet's own words on the screen are in English.
  const held = prepDocument('ar')
  const more = { ...held, sections: held.sections.map((section) => ({ ...section, threads: [w.name] })) }
  const id = await server.createProject(owner, projectSeed({ project: w.project, document: w.script, heading: w.section, body: w.opening }, { project: 'project-vd20', document: 'doc-vd20' }, more as never))
  await server.share(id, owner, viewer, 'viewer')
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...STAND_IN_BROWSER })
  server.signIn(context, viewer)
  await server.attach(context)
  const page = await context.newPage()
  await keepThePaper(page)
  const sent: string[] = []
  page.on('websocket', (socket) => socket.on('framesent', ({ payload }) => sent.push(payload.toString())))
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await writeOthers(page, 'ar')
  await page.goto(`/?project=${id}`)
  await expect(writing(page)).toContainText(w.opening)
  await treeRow(page, 'Brief').click()
  await page.getByRole('button', { name: 'Prep sheet', exact: true }).click()
  await expect(part(page, 'Materials')).toContainText(w.marked[0])
  await tick(page, w.name).click()
  await expect(part(page, 'In your other projects')).toContainText(w.recent.project)
  for (const name of ['Print', 'Download Word']) await expect(page.getByRole('button', { name, exact: true })).toBeEnabled()
  await page.getByRole('button', { name: 'Print', exact: true }).click()
  expect((await paper(page))[1]).toContain(w.old.project)
  await shot(page, 'viewer')
  await hits(page, w.name).first().click()
  await expect(writing(page)).toContainText(w.recent.line(1))
  await back(page).click()
  await expect(tick(page, w.name)).toBeChecked()
  await expect(part(page, 'Materials')).toContainText(w.marked[0])
  expect(sent.join('\n')).not.toContain(w.old.project)
  server.close()
  await context.close()
})

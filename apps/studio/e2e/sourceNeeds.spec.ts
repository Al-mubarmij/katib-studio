/**
 * WHAT EACH LINE RESTS ON, ON THE DESK (VD-15, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/a-claim-that-needs-its-source.md`; the project is `sourceNeedsSeed.ts`'s, in
 * English and in Arabic, in the desk's three engines:
 *
 *  · Markers ▸ Needs a source puts the mark after the selected words, with its day and a reason, and
 *    changes no word; at a line's end and over two paragraphs too; it holds after a reload;
 *  · linking a source there takes it off, and one Undo brings back what was; so does Remove; the
 *    words deleted a letter at a time take it with them, and Undo brings both;
 *  · a material has a kind, and the selected words say what they rest on;
 *  · Findings has the open marks, the Outline how many a section has, and the hand-off the table;
 *  · it goes with a project file, and in a shared project it travels, and is undone, as a link is.
 *
 * The phone's checks are `phone-source-needs.spec.ts`.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { extractZip } from './helpers'
import { selectedWords } from './namesPageSeed'
import { caretBefore } from './readAloudEngine'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { CLAIMS, claimsDocument, markAfterWords, pageText, paragraphs, today, writeClaimsProject, type ClaimsLanguage, type ClaimsOptions } from './sourceNeedsSeed'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.VD15_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const MARK = '[needs a source]'
const mark = (page: Page) => page.locator('.ProseMirror .ed-needs-source')
const marked = (page: Page) => page.locator('.ProseMirror .pc-needs-source')
const shelf = (page: Page) => page.getByRole('region', { name: 'Shelf' })
const chip = (page: Page, name: string) => shelf(page).getByRole('group', { name: 'Filter findings' }).getByRole('button', { name: new RegExp(`^${name}`) })
const sources = (page: Page) => page.getByRole('region', { name: 'Sources' })
const need = (page: Page) => sources(page).locator('[data-source-need-id]')
const act = (scope: Locator, name: string | RegExp) => scope.getByRole('button', { name })
const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })

async function open(page: Page, language: ClaimsLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: CLAIMS[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await expect(sources(page)).toBeVisible()
  // The page a writer opens has settled by the time they select in it.
  await page.waitForTimeout(400)
}
async function start(page: Page, language: ClaimsLanguage, options?: ClaimsOptions): Promise<void> {
  await writeClaimsProject(page, language, options)
  await open(page, language)
}
async function menu(page: Page, name: string, item: RegExp): Promise<void> {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
const undo = (page: Page) => menu(page, 'Edit', /^Undo/)
const review = (page: Page) => menu(page, 'View', /^Review writing/)
const runAgain = (page: Page) => shelf(page).getByRole('button', { name: 'Run again' }).click()

/** The words selected and marked, from the Markers menu. */
async function markWords(page: Page, words: string): Promise<void> {
  await caretBefore(page, words, true)
  await menu(page, 'Markers', /^Needs a source/)
  await expect(mark(page).first()).toBeVisible()
  // The writer is back at the words, and what they type next goes in the page.
  await expect(page.locator('.ProseMirror').first()).toBeFocused()
}

async function openMaterial(page: Page, title: string): Promise<Locator> {
  const branch = page.locator('[data-materials-branch]')
  if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
  await page.locator('[data-tree-material-id]').filter({ hasText: title }).first().click()
  const text = page.locator('.mr-page').first()
  await expect(text).toBeVisible()
  return text
}

/** Words selected in a source's text, as a drag over them leaves them. */
async function selectInSource(text: Locator, words: string): Promise<void> {
  await text.evaluate((root, wanted) => {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    let node = walk.nextNode()!
    while (!node.textContent!.includes(wanted)) node = walk.nextNode()!
    const at = node.textContent!.indexOf(wanted)
    const range = document.createRange()
    range.setStart(node, at)
    range.setEnd(node, at + wanted.length)
    const selection = getSelection()!
    selection.removeAllRanges()
    selection.addRange(range)
    root.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
    root.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
  }, words)
}

/** The link finished in the pane beside the writing, on the material's own first words. */
async function finishLink(page: Page, words: string): Promise<void> {
  const pane = page.locator('.mr-page').first()
  await expect(pane).toBeVisible()
  await selectInSource(pane, words)
  await page.locator('.mr-pane__link').getByRole('button', { name: 'Link selection' }).click()
}

async function saved(page: Page, press: () => Promise<void>, path: string): Promise<string> {
  const download = page.waitForEvent('download')
  await press()
  await (await download).saveAs(path)
  return path
}
const noPicker = (page: Page) =>
  page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })

// The update notice stands in the one place a notice has, over the act's own "Add a reason".
test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const) {
  const words = CLAIMS[language]

  test.describe(`what each line rests on, desk, ${language === 'en' ? 'English' : 'Arabic'}`, () => {
    test('the mark stands after the words with its day and a reason, changes no word, and holds after a reload', async ({ page }) => {
      await start(page, language)
      const count = await page.locator('.ed-statusbar-length').textContent()
      await markWords(page, words.claim)
      await expect(mark(page)).toHaveText(MARK)
      await expect(marked(page)).toHaveText(words.claim)
      const place = await markAfterWords(page, language)
      expect(place.gap).toBeGreaterThanOrEqual(0)
      expect(place.gap).toBeLessThan(12)
      expect(place.drop).toBeLessThan(8)
      expect(await pageText(page)).toEqual(paragraphs(language))
      expect(await page.locator('.ed-statusbar-length').textContent()).toBe(count)
      await expect(mark(page)).toHaveAttribute('title', new RegExp(today()))
      await shot(page, `${language}-mark`)

      await page.getByRole('button', { name: 'Add a reason' }).click()
      const reason = need(page).getByRole('textbox', { name: /^Reason/ })
      await expect(reason).toBeFocused()
      await expect(need(page)).toContainText(today())
      await expect(need(page)).toContainText(words.claim)
      await reason.fill(words.reason)
      await page.keyboard.press('Enter')
      await expect(mark(page)).toHaveAttribute('title', new RegExp(`${words.reason.replace('?', '\\?')}.*\\(${today()}\\)`))
      expect(await reason.evaluate((field) => getComputedStyle(field).direction)).toBe(language === 'ar' ? 'rtl' : 'ltr')
      await need(page).scrollIntoViewIfNeeded()
      // The row and all in it keep to the panel's card, whatever width a browser gives a field.
      const past = await sources(page).evaluate((card) => {
        const edge = card.getBoundingClientRect().right
        return [...card.querySelectorAll('*')].filter((part) => part.getBoundingClientRect().right > edge + 0.5).map((part) => part.outerHTML.slice(0, 80))
      })
      expect(past).toEqual([])
      await shot(page, `${language}-row`)

      await page.keyboard.press('ControlOrMeta+s')
      await expect(page.getByText(/Saved/).first()).toBeVisible()
      await reloadInLibrary(page)
      await open(page, language)
      await expect(mark(page)).toHaveAttribute('title', new RegExp(words.reason.replace('?', '\\?')))
      // A press on it opens its row.
      await mark(page).click()
      await expect(need(page).getByRole('textbox', { name: /^Reason/ })).toHaveValue(words.reason)
    })

    test('at a line’s end what is typed after it stays out; over two paragraphs there is one mark, after the last', async ({ page }) => {
      await start(page, language)
      await markWords(page, words.last)
      await page.keyboard.press(language === 'ar' ? 'ArrowLeft' : 'ArrowRight')
      await page.waitForTimeout(100)
      await page.keyboard.insertText(` ${words.section}`)
      await expect.poll(async () => (await pageText(page))[1]).toBe(`${words.second}${words.last} ${words.section}`)
      await expect(marked(page)).toHaveText(words.last)
      const place = await markAfterWords(page, language)
      expect(place.gap).toBeGreaterThanOrEqual(0)
      expect(place.gap).toBeLessThan(12)
      await undo(page)
      await undo(page)
      await expect(mark(page)).toHaveCount(0)

      await page.locator('.ProseMirror').first().evaluate((root, [from, to]) => {
        const texts: Text[] = []
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) texts.push(walk.currentNode as Text)
        const first = texts.find((text) => text.data.includes(from))!
        const last = texts.find((text) => text.data.includes(to))!
        root.focus()
        const selection = getSelection()!
        selection.setBaseAndExtent(first, first.data.indexOf(from), last, last.data.indexOf(to) + to.length)
      }, [words.claim, words.second.trim()] as const)
      await page.waitForTimeout(150)
      await menu(page, 'Markers', /^Needs a source/)
      await expect(mark(page)).toHaveCount(1)
      await expect(marked(page)).toHaveText([words.claim + words.after, words.second.trim()])
      await expect(page.locator('.ProseMirror .pc-para').last().locator('.ed-needs-source')).toHaveCount(1)
      expect((await markAfterWords(page, language)).gap).toBeGreaterThanOrEqual(0)
      await shot(page, `${language}-two-paragraphs`)
    })

    test('linking a source there takes the mark off, and one Undo brings back what was', async ({ page }) => {
      await start(page, language)
      await markWords(page, words.claim)
      await mark(page).click()
      await act(need(page), /^Link source passage/).click()
      await finishLink(page, words.linked)
      await expect(mark(page)).toHaveCount(0)
      await expect(sources(page).locator('[data-passage-link-id]')).toHaveCount(3)
      await undo(page)
      await expect(mark(page)).toHaveCount(1)
      await expect(sources(page).locator('[data-passage-link-id]')).toHaveCount(2)
      expect(await pageText(page)).toEqual(paragraphs(language))
    })

    test('Remove takes it off; the words deleted a letter at a time take it with them; Undo brings back each', async ({ page }) => {
      await start(page, language)
      await markWords(page, words.claim)
      await mark(page).click()
      await act(need(page), /^Remove/).click()
      await expect(mark(page)).toHaveCount(0)
      await expect(need(page)).toHaveCount(0)
      await undo(page)
      await expect(mark(page)).toHaveCount(1)

      // A trim keeps the mark on what is left.
      await caretBefore(page, words.trim, true)
      await page.keyboard.press('Backspace')
      await expect(marked(page)).toHaveText(words.claim.slice(words.trim.length))
      await undo(page)
      await expect(marked(page)).toHaveText(words.claim)

      await caretBefore(page, words.after)
      for (let left = words.claim.length; left > 0; left -= 1) await page.keyboard.press('Backspace')
      await expect.poll(async () => (await pageText(page))[0]).toBe(words.linked + words.before + words.after)
      await expect(mark(page)).toHaveCount(0)
      await expect(need(page)).toHaveCount(0)
      for (let steps = 0; steps < 8 && (await pageText(page))[0] !== paragraphs(language)[0]; steps += 1) await undo(page)
      await expect(marked(page)).toHaveText(words.claim)
    })

    test('a material has a kind, and the selected words say what they rest on', async ({ page }) => {
      await start(page, language, { kinds: false })
      const rests = sources(page).getByText(/^Rests on/)
      await caretBefore(page, words.linked, true)
      // Isolated by the studio, and by WebKit's own list again; an Arabic name in its own marks (ADR 0243 point 7).
      await expect.poll(async () => (await rests.textContent())?.replace(/[\u2066-\u2069]/g, '')).toBe(language === 'ar' ? `Rests on «${words.materials.report}» and «${words.materials.interview}»` : `Rests on “${words.materials.report}” and “${words.materials.interview}”`)
      for (const id of ['report', 'interview'] as const) {
        await openMaterial(page, words.materials[id])
        const kind = page.getByRole('combobox', { name: 'Kind' }).first()
        await expect(kind).toHaveValue('')
        await kind.selectOption({ label: CLAIMS.en.kinds[id] })
        await expect(kind).toHaveValue(id)
      }
      await shot(page, `${language}-kind`)
      await treeRow(page, words.project).first().click()
      await caretBefore(page, words.linked, true)
      await expect(rests).toHaveText('Rests on a report and an interview')
      await rests.scrollIntoViewIfNeeded()
      await shot(page, `${language}-rests-on`)
      await caretBefore(page, words.claim, true)
      await expect(rests).toHaveCount(0)
    })

    test('Findings has the open marks, the Outline how many, and neither asks for anything', async ({ page }) => {
      await start(page, language)
      await review(page)
      await expect(shelf(page).getByRole('button', { name: 'Run again' })).toBeVisible()
      await expect(chip(page, 'Needs a source')).toHaveCount(0)
      await markWords(page, words.claim)
      await runAgain(page)
      await expect(chip(page, 'Needs a source')).toHaveText('Needs a source1')
      await chip(page, 'Needs a source').click()
      const row = shelf(page).locator('.ed-findings-item').filter({ hasText: today() })
      await expect(row).toHaveCount(1)
      await expect(row).toContainText(words.claim)
      await expect(row.getByRole('button', { name: /Ignore/ })).toHaveCount(0)
      await shot(page, `${language}-findings`)
      // The mark is the writer's own and no check of the words, so Do not check leaves it in the list.
      await caretBefore(page, words.claim, true)
      await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
      await page.getByRole('menuitemcheckbox', { name: 'Do not check', exact: true }).click()
      await runAgain(page)
      await expect(row).toHaveCount(1)
      await row.locator('.ed-findings-row').click()
      await expect.poll(async () => (await selectedWords(page)).words).toBe(words.claim)
      await page.locator('.ed-statusbar').getByRole('button', { name: 'Outline', exact: true }).click()
      await expect(page.locator('.ed-outline')).toContainText('1 needs a source')
      // Said before the names, so the cell's edge cuts off a name and never the count.
      const cell = page.locator('td').filter({ hasText: '1 needs a source' })
      const count = await cell.locator('.ed-outline-item').first().boundingBox()
      const within = await cell.boundingBox()
      await expect(cell.locator('.ed-outline-item').first()).toHaveText('1 needs a source')
      expect(count!.x).toBeGreaterThanOrEqual(within!.x)
      expect(count!.x + count!.width).toBeLessThanOrEqual(within!.x + within!.width)
      await expect(page.locator('.ed-outline')).toContainText(words.materials.report)
      await shot(page, `${language}-outline`)
    })

    test('the hand-off has the table only when there is a link or a mark, and the script’s files are the same', async ({ page }, info) => {
      await noPicker(page)
      await start(page, language, { links: false })
      const handOff = async (name: string) => {
        await page.getByRole('button', { name: /Hand off/ }).first().click()
        await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
        const into = info.outputPath(name)
        await saved(page, () => page.getByRole('button', { name: 'Make the folder', exact: true }).click(), `${into}.zip`)
        extractZip(`${into}.zip`, into)
        const files = readdirSync(into, { recursive: true, encoding: 'utf8' })
        return { files, read: (ending: string) => readFileSync(join(into, files.find((file) => file.endsWith(ending))!), 'utf8') }
      }
      const before = await handOff('before')
      expect(before.files.filter((file) => file.includes('sources-table'))).toEqual([])
      await treeRow(page, words.project).first().click()
      await markWords(page, words.claim)
      await mark(page).click()
      await need(page).getByRole('textbox', { name: /^Reason/ }).fill(words.reason)
      await page.keyboard.press('Enter')
      const after = await handOff('after')
      const csv = after.read('sources-table.csv')
      expect(csv).toContain(words.claim)
      expect(csv).toContain(words.reason)
      expect(after.read('sources-table.html')).toContain(words.claim)
      for (const file of ['script.md', 'captions-untimed.txt', 'editor-handoff.html', 'teleprompter.txt']) expect(after.read(file)).toBe(before.read(file))
      await shot(page, `${language}-hand-off`)
      await page.goto(`file://${join(info.outputPath('after'), after.files.find((file) => file.endsWith('sources-table.html'))!)}`)
      expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= window.innerWidth)).toBe(true)
      await shot(page, `${language}-table`)
    })

    test('in a project file and out of it; a file from before it opens with none', async ({ page, browser, baseURL }, info) => {
      await noPicker(page)
      await start(page, language)
      await markWords(page, words.claim)
      const file = await saved(page, () => menu(page, 'File', /Download a copy/), info.outputPath('project.ktb'))
      const older = info.outputPath('older.ktb')
      const job = JSON.parse(readFileSync(file, 'utf8')) as object
      writeFileSync(older, JSON.stringify(job, (key, value: unknown) => (key.startsWith('need:') || key === 'kind' ? undefined : value)))
      for (const [path, marks] of [[file, 1], [older, 0]] as const) {
        const context = await browser.newContext({ baseURL: baseURL!, viewport: { width: 1440, height: 900 } })
        const fresh = await context.newPage()
        await noPicker(fresh)
        await openLibrary(fresh)
        await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
        const input = fresh.locator('input[type="file"][accept=".ktb"]')
        await input.waitFor({ state: 'attached' })
        await input.setInputFiles(path)
        await expect(fresh.getByText(/Imported 1 document/)).toBeVisible()
        await open(fresh, language)
        expect(await pageText(fresh)).toEqual(paragraphs(language))
        await expect(mark(fresh)).toHaveCount(marks)
        if (marks) await expect(marked(fresh)).toHaveText(words.claim)
        await context.close()
      }
    })

    test('a shared project: it travels, holds while someone else types, and one Undo is its maker’s; a viewer’s acts are greyed', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const server = new ShareStandIn(baseURL)
      const [owner, editor, viewer] = ['maya', 'lina', 'omar'].map((name) => server.person(name)) as [StandInPerson, StandInPerson, StandInPerson]
      const { sections, ...parts } = claimsDocument(language, 's1')
      const id = await server.createProject(owner, projectSeed({ project: words.project, document: words.project, heading: words.section, body: sections[0]!.body }, { project: 'project-vd15', document: 'doc-vd15' }, parts))
      await server.share(id, owner, editor, 'editor')
      await server.share(id, owner, viewer, 'viewer')
      const desk = async (person: StandInPerson): Promise<Page> => {
        const context = await browser.newContext({ viewport: { width: 1680, height: 960 }, ...STAND_IN_BROWSER })
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        await page.goto(`/?project=${id}`)
        await expect(page.locator('.ProseMirror').first()).toContainText(words.claim)
        return page
      }
      const [mine, theirs, watching] = [await desk(owner), await desk(editor), await desk(viewer)]
      await markWords(mine, words.claim)
      for (const page of [theirs, watching]) await expect(marked(page)).toHaveText(words.claim)

      // Each marks words of the one section, and both marks stand.
      await markWords(theirs, words.last)
      for (const page of [mine, watching]) await expect(marked(page)).toHaveText([words.claim, words.last])

      // Words typed before it by one move it for all, and it stays on its own words.
      await caretBefore(theirs, words.linked)
      await theirs.keyboard.insertText(`${words.section} `)
      for (const page of [mine, theirs, watching]) await expect.poll(async () => (await pageText(page))[0]).toContain(`${words.section} ${words.linked}`)
      await caretBefore(mine, words.after)
      await mine.keyboard.insertText(` ${words.section}`)
      await expect.poll(async () => (await pageText(watching))[0]).toContain(`${words.claim} ${words.section}`)
      for (const page of [mine, theirs, watching]) await expect(marked(page)).toHaveText([words.claim, words.last])

      // The viewer reads the row, its acts greyed.
      await mark(watching).first().click()
      await expect(need(watching)).toHaveCount(2)
      await expectGreyed(act(need(watching).first(), /^(Remove|Link source passage)/))
      await expectGreyed(need(watching).getByRole('textbox'))
      await shot(watching, `${language}-viewer`)

      // Taken off by its maker, it is off for all; their Undo brings it back and leaves the other's.
      await mark(mine).first().click()
      await act(need(mine).first(), /^Remove/).click()
      for (const page of [theirs, watching]) await expect(marked(page)).toHaveText([words.last])
      await undo(mine)
      for (const page of [mine, theirs, watching]) await expect(marked(page)).toHaveText([words.claim, words.last])
      server.close()
      for (const page of [mine, theirs, watching]) await page.context().close()
    })
  })
}

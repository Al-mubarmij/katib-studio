/**
 * WORDS TO CHECK, ON THE DESK (VD-17, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/words-to-check.md`; the projects are `wordsToCheckSeed.ts`'s, in English and in
 * Arabic:
 *
 *  · a word put on the rack is found wherever the script uses it, with what Arabic attaches to it, each
 *    place with the writer's reason and nothing offered in its place, and the script is not changed;
 *  · a place set aside stays so after a reload, and comes back when its words change;
 *  · a script with no such list runs as it did, and the window's own part is not fetched;
 *  · another project's rules are copied in one act with one Undo, what is already here is not doubled,
 *    and what is changed here leaves the other project as it was;
 *  · a commenter and a viewer read the list, its controls greyed; an editor's copy reaches everyone;
 *  · it goes with a project file, and a file from before it opens as it did;
 *  · the hand-off holds it back, and carries it when it is ticked.
 *
 * The phone's checks are `phone-words-to-check.spec.ts`.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { keptCopies } from './accountHelpers'
import { expectGreyed } from './greyed'
import { extractZip } from './helpers'
import { selectedWords } from './namesPageSeed'
import { caretBefore } from './readAloudEngine'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { stored } from './shownNumeralsSeed'
import { bodyOf, CHECK, LANGUAGES, rulesOf, writeCheckProjects, type CheckLanguage, type CheckOptions } from './wordsToCheckSeed'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.VD17_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const NAME = 'Words to check'
const COPY = 'Copy rules from another project…'
const shelf = (page: Page) => page.getByRole('region', { name: 'Shelf' })
const chips = (page: Page) => shelf(page).getByRole('group', { name: 'Filter findings' })
const lines = (page: Page) => shelf(page).locator('.ed-findings-item').filter({ has: page.locator('.ed-findings-kind', { hasText: NAME }) })
const rack = (page: Page) => page.locator('.ed-craft-constraints')
const kind = (page: Page, name: string) => rack(page).locator('.ed-craft-constraint').filter({ has: page.locator('.ed-craft-constraint-name', { hasText: new RegExp(`^${name}$`) }) })
const rules = (page: Page, name: string = NAME) => kind(page, name).locator('fieldset')
const copy = (page: Page) => page.getByRole('button', { name: COPY })
const copyWindow = (page: Page) => page.getByRole('dialog', { name: 'Copy rules from another project' })
const paragraphs = (page: Page) => page.locator('.ProseMirror .pc-para').allTextContents()

async function menu(page: Page, name: string, item: RegExp): Promise<void> {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
const undo = (page: Page) => menu(page, 'Edit', /^Undo/)
const save = async (page: Page) => {
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.getByText(/^Saved/).first()).toBeVisible()
}

async function open(page: Page, project: string): Promise<void> {
  await page.locator('.project-card', { hasText: project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await page.waitForTimeout(300)
}
async function openRack(page: Page): Promise<void> {
  await page.getByRole('tab', { name: 'Craft', exact: true }).click()
  await page.getByRole('button', { name: /^Constraints/ }).first().click()
  await expect(rack(page)).toBeVisible()
}
async function start(page: Page, language: CheckLanguage, options?: CheckOptions): Promise<void> {
  await writeCheckProjects(page, language, options)
  await open(page, CHECK[language].project)
}
const review = (page: Page) => menu(page, 'View', /^Review writing/)
const noPicker = (page: Page) =>
  page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })
const choices = (page: Page) => copyWindow(page).getByRole('combobox', { name: 'Project' }).locator('option').allTextContents()
const tick = (page: Page, words: string): Locator => copyWindow(page).getByRole('checkbox', { name: new RegExp(`^\u2068?${words}`) })

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

for (const language of LANGUAGES) {
  const w = CHECK[language]

  test.describe(`words to check, desk, ${language === 'en' ? 'English' : 'Arabic'}`, () => {
    test('a word put on the rack is found with what attaches to it, with the reason and no replacement; set aside, it stays so', async ({ page }) => {
      await start(page, language, { alone: true })
      const before = await paragraphs(page)
      await openRack(page)
      await kind(page, NAME).getByRole('checkbox', { name: new RegExp(`^${NAME}`) }).click()
      const rule = rules(page)
      await expect(rule).toHaveCount(1)
      await expect(rule.getByRole('textbox')).toHaveCount(2)
      await rule.getByRole('textbox', { name: /^Words to check/ }).fill(w.word)
      await rule.getByRole('textbox', { name: 'Why' }).fill(w.reason)
      await expect(rules(page)).toHaveCount(1)
      await expect(rule.locator('legend')).toHaveText(`Check "${w.word}"`)
      for (const field of await rule.getByRole('textbox').all()) expect(await field.evaluate((el) => getComputedStyle(el).direction)).toBe(language === 'ar' ? 'rtl' : 'ltr')
      await rule.scrollIntoViewIfNeeded()
      await shot(page, `${language}-rack`)

      await review(page)
      await expect(lines(page)).toHaveCount(w.said.length)
      for (const [at, words] of w.said.entries()) {
        await expect(lines(page).nth(at).locator('.ed-findings-msg')).toHaveText(w.reason)
        await expect(lines(page).nth(at).locator('.ed-findings-snippet')).toContainText(words)
        // Its one answer is Ignore: nothing is offered in the word's place.
        await expect(lines(page).nth(at).getByRole('button', { name: /^(Replace|Change|Remove)/ })).toHaveCount(0)
      }
      await expect(chips(page).getByRole('button', { name: new RegExp(`^${NAME}`) })).toContainText(String(w.said.length))
      expect(await paragraphs(page)).toEqual(before)
      await shot(page, `${language}-findings`)

      // A press on a line goes to its words.
      await lines(page).last().locator('.ed-findings-row').click()
      await expect.poll(async () => (await selectedWords(page)).words).toBe(w.said.at(-1))

      // Set aside, it stays so, and only its own words changing brings it back.
      await lines(page).first().getByRole('button', { name: 'Ignore this finding' }).click()
      await expect(lines(page)).toHaveCount(w.said.length - 1)
      await save(page)
      await reloadInLibrary(page)
      await open(page, w.project)
      await review(page)
      await expect(lines(page)).toHaveCount(w.said.length - 1)
      await caretBefore(page, w.said[0])
      await page.keyboard.insertText('xx ')
      await shelf(page).getByRole('button', { name: 'Run again' }).click()
      await expect(lines(page)).toHaveCount(w.said.length)
    })

    test('a rule with no reason says the word is here; Undo takes the rule back', async ({ page }) => {
      await start(page, language, { alone: true })
      await openRack(page)
      await kind(page, NAME).getByRole('checkbox', { name: new RegExp(`^${NAME}`) }).click()
      await rules(page).getByRole('textbox', { name: /^Words to check/ }).fill(w.word)
      await review(page)
      await expect(lines(page).first().locator('.ed-findings-msg')).toHaveText(language === 'ar' ? `«\u2068${w.said[0]}\u2069» is here.` : `“${w.said[0]}” is here.`)
      await undo(page)
      await expect(rules(page)).toHaveCount(0)
      await shelf(page).getByRole('button', { name: 'Run again' }).click()
      await expect(lines(page)).toHaveCount(0)
    })

    test('another project’s rules are copied in one act, with one Undo, and the two projects stay apart', async ({ page }) => {
      await start(page, language, { list: true, wording: true })
      const theirs = await stored(page, 'projects', 'check-other')
      await openRack(page)
      await copy(page).scrollIntoViewIfNeeded()
      await shot(page, `${language}-rack-foot`)
      await copy(page).click()
      const dialog = copyWindow(page)
      await expect(dialog).toBeVisible()
      // The project changed last is shown first; one with no rules, and this one, are not there.
      expect(await choices(page)).toEqual([w.other, w.older])
      await expect(dialog.getByRole('group')).toHaveCount(2)
      await expect(tick(page, w.there.avoid[0])).toBeChecked()
      await expect(tick(page, w.fresh.avoid[0])).toBeChecked()
      await expect(tick(page, w.name.avoid[0])).toBeChecked()
      // Word for word the same: here already, and not to be ticked.
      await expect(tick(page, w.word)).toBeDisabled()
      await expect(tick(page, w.word)).not.toBeChecked()
      await expect(dialog).toContainText('Already here')
      // The same words with another word to say: it says what it takes the place of.
      await expect(dialog).toContainText(/Replaces the rule here:/)
      await expect(dialog).toContainText(w.here.reason)
      for (const text of [w.there.instead, w.there.reason, w.name.reason]) await expect(dialog).toContainText(text)
      await shot(page, `${language}-copy`)

      const all = dialog.getByRole('checkbox', { name: 'All rules' })
      await expect(all).toBeChecked()
      await all.click()
      await expect(tick(page, w.fresh.avoid[0])).not.toBeChecked()
      await expect(dialog.getByRole('button', { name: 'Copy', exact: true })).toBeDisabled()
      await all.click()
      await tick(page, w.fresh.avoid[0]).click()
      await expect(all).not.toBeChecked()
      await tick(page, w.fresh.avoid[0]).click()
      await dialog.getByRole('button', { name: 'Copy', exact: true }).click()
      await expect(dialog).toHaveCount(0)

      await expect(rules(page)).toHaveCount(2)
      const wording = rules(page, 'Words you say instead')
      await expect(wording).toHaveCount(2)
      await expect(wording.first().getByRole('textbox', { name: 'Say instead' })).toHaveValue(w.there.instead)
      await undo(page)
      await expect(rules(page)).toHaveCount(1)
      await expect(wording).toHaveCount(1)
      await expect(wording.first().getByRole('textbox', { name: 'Say instead' })).toHaveValue(w.here.instead)
      await menu(page, 'Edit', /^Redo/)
      await expect(rules(page)).toHaveCount(2)

      // Changed here, it is not changed there.
      await rules(page).last().getByRole('textbox', { name: 'Why' }).fill(w.reason)
      await save(page)
      expect(await stored(page, 'projects', 'check-one')).toContain(w.name.avoid[0])
      expect(await stored(page, 'projects', 'check-other')).toBe(theirs)
      await copy(page).click()
      await copyWindow(page).getByRole('combobox', { name: 'Project' }).selectOption({ label: w.older })
      await expect(tick(page, w.pilot.avoid[0])).toBeChecked()
      await expect(copyWindow(page).getByRole('group')).toHaveCount(1)
      await page.keyboard.press('Escape')
      await expect(copyWindow(page)).toHaveCount(0)
      await expect(copy(page)).toBeFocused()
    })

    test('it goes with a project file, and a file from before it opens as it did', async ({ page, browser, baseURL }, info) => {
      await noPicker(page)
      await start(page, language, { list: true, alone: true })
      const download = page.waitForEvent('download')
      await menu(page, 'File', /Download a copy/)
      const file = info.outputPath('project.ktb')
      await (await download).saveAs(file)
      const older = info.outputPath('older.ktb')
      writeFileSync(older, JSON.stringify(JSON.parse(readFileSync(file, 'utf8')) as object, (key, value: unknown) => (key === 'reviewList' ? undefined : value)))
      for (const [path, count] of [[file, w.said.length], [older, 0]] as const) {
        const context = await browser.newContext({ baseURL: baseURL!, viewport: { width: 1440, height: 900 } })
        const fresh = await context.newPage()
        await noPicker(fresh)
        await openLibrary(fresh)
        await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
        const input = fresh.locator('input[type="file"][accept=".ktb"]')
        await input.waitFor({ state: 'attached' })
        await input.setInputFiles(path)
        await expect(fresh.getByText(/Imported 1 document/)).toBeVisible()
        await open(fresh, w.project)
        await openRack(fresh)
        await expect(rules(fresh)).toHaveCount(count ? 1 : 0)
        await review(fresh)
        await expect(shelf(fresh).getByRole('button', { name: 'Run again' })).toBeVisible()
        await expect(lines(fresh)).toHaveCount(count)
        await context.close()
      }
    })

    test('a shared project: a commenter and a viewer read the list, greyed; what an editor copies reaches everyone', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const server = new ShareStandIn(baseURL)
      const [owner, editor, commenter, viewer] = ['maya', 'lina', 'omar', 'sara'].map((name) => server.person(name)) as [StandInPerson, StandInPerson, StandInPerson, StandInPerson]
      const id = await server.createProject(owner, projectSeed({ project: w.project, document: w.project, heading: w.section, body: bodyOf(language) }, { project: 'project-vd17', document: 'doc-vd17' }, {}, undefined, rulesOf(language, { list: true })))
      const other = await server.createProject(editor, projectSeed({ project: w.other, document: w.other, heading: w.section, body: w.second }, { project: 'project-vd17b', document: 'doc-vd17b' }, {}, undefined, { reviewList: [w.name] }))
      await server.share(id, owner, editor, 'editor')
      await server.share(id, owner, commenter, 'commenter')
      await server.share(id, owner, viewer, 'viewer')
      const desk = async (person: StandInPerson, first?: string): Promise<Page> => {
        const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, ...STAND_IN_BROWSER })
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        for (const project of [...(first ? [first] : []), id]) {
          await page.goto(`/?project=${project}`)
          await expect(page.locator('.ProseMirror').first()).toContainText(project === id ? w.first.slice(0, 20) : w.second.slice(0, 12))
          // Left only once this device has its copy.
          await expect.poll(async () => (await keptCopies(page)).map(({ sharedId }) => sharedId)).toContain(project)
        }
        await openRack(page)
        return page
      }
      // The editor's other project is one of the account's, held on this device since it was opened.
      const theirs = await desk(editor, other)
      const watching = [[await desk(commenter), 'commenter'], [await desk(viewer), 'viewer']] as const
      for (const [page, role] of watching) {
        await expect(rules(page)).toHaveCount(1)
        await expectGreyed(rules(page).getByRole('textbox'), role)
        await expectGreyed(kind(page, NAME).getByRole('checkbox'), role)
        await expectGreyed(kind(page, NAME).getByRole('button'), role)
        await rules(page).scrollIntoViewIfNeeded()
        await shot(page, `${language}-${role}`)
      }
      await copy(theirs).click()
      expect(await choices(theirs)).toEqual([w.other])
      await copyWindow(theirs).getByRole('button', { name: 'Copy', exact: true }).click()
      for (const page of [theirs, watching[0][0], watching[1][0]]) await expect(rules(page)).toHaveCount(2)
      await undo(theirs)
      for (const page of [theirs, watching[0][0], watching[1][0]]) await expect(rules(page)).toHaveCount(1)
      server.close()
      for (const page of [theirs, watching[0][0], watching[1][0]]) await page.context().close()
    })

    test('the hand-off holds the rules back, and carries them when they are ticked', async ({ page }, info) => {
      await noPicker(page)
      await start(page, language, { list: true, wording: true, alone: true })
      await page.getByRole('button', { name: /Hand off/ }).first().click()
      await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
      const folder = async (name: string) => {
        const download = page.waitForEvent('download')
        await page.getByRole('button', { name: 'Make the folder', exact: true }).click()
        const zip = info.outputPath(`${name}.zip`)
        await (await download).saveAs(zip)
        extractZip(zip, info.outputPath(name))
        return new Map(readdirSync(info.outputPath(name), { recursive: true, withFileTypes: true }).filter((file) => file.isFile()).map((file) => [file.name.normalize('NFC'), readFileSync(`${file.parentPath}/${file.name}`, 'utf8')]))
      }
      const box = page.getByRole('checkbox', { name: /^Wording rules/ })
      await expect(box).not.toBeChecked()
      expect([...(await folder('without')).values()].filter((text) => text.includes(w.reason))).toEqual([])
      await box.scrollIntoViewIfNeeded()
      await box.click()
      await shot(page, `${language}-hand-off`)
      const files = [...(await folder('with'))].filter(([name]) => name.includes('wording-rules'))
      expect(files).toHaveLength(1)
      for (const text of [w.word, w.reason, w.here.avoid[0], w.here.instead, w.here.reason, language === 'ar' ? 'كلمات للمراجعة' : NAME]) expect(files[0]![1]).toContain(text)
    })
  })
}

test('a project with no list, and no other project with rules: nothing more is fetched, and no window is offered', async ({ page }) => {
  const fetched: string[] = []
  page.on('request', (request) => fetched.push(request.url()))
  await start(page, 'en', { alone: true })
  await review(page)
  await expect(shelf(page).getByRole('button', { name: 'Run again' })).toBeVisible()
  await expect(chips(page).getByRole('button', { name: new RegExp(`^${NAME}`) })).toHaveCount(0)
  expect(fetched.filter((url) => /CopyRules/.test(url))).toEqual([])
  await openRack(page)
  await page.waitForTimeout(500)
  await expect(copy(page)).toHaveCount(0)
})

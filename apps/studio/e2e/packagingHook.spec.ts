/**
 * THE HOOK IN PACKAGING, AND THE A/B TEST, ON THE DESK (VD-12, ADR 0257; ADR 0246, the checks
 * first). The record is `reference/patterns/a-set-of-candidates-to-test.md`. The project is
 * `packagingHookSeed.ts`'s, in English and in Arabic, in the desk's three engines:
 *
 *  · Packaging lists every take of the hook with how long it runs, the one in the script Chosen;
 *    choosing another changes the page, and one Undo takes it back;
 *  · the time is at the writer's pace and moves with it; it says when YouTube's window is near and
 *    how far past it a take runs; an Arabic hook says whose pace it is timed at, and a kept read of
 *    the same words stands in place of the estimate;
 *  · up to three titles and three thumbnail texts take the A/B test mark, and a fourth is off with
 *    its reason; the hand-off lists the set under its own heading, the chosen one first;
 *  · a Short has neither; the marks are there after a save and a reload, in a project file, and in
 *    a shared project, where a viewer's marks are greyed.
 *
 * The phone's checks are `phone-packaging-hook.spec.ts`.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Browser, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { extractZip } from './helpers'
import { HOOK, REFUSED, TIMES, hookPackaging, hookParts, setPace, writeHookProject, type HookLanguage, type HookOptions } from './packagingHookSeed'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.VD12_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })
const hookGroup = (page: Page) => page.getByRole('region', { name: 'Hook', exact: true })
const takes = (page: Page) => hookGroup(page).locator('.pk-option')
const list = (page: Page, kind: 'Title' | 'Thumbnail text') => page.getByRole('region', { name: kind, exact: true })
const testMark = (page: Page, kind: 'Title' | 'Thumbnail text', number: number) => list(page, kind).getByRole('checkbox', { name: `A/B test, ${kind} ${number}`, exact: true })
const hookOnPage = (page: Page) => page.locator('.ProseMirror .pc-para').last()

async function open(page: Page, language: HookLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: HOOK[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}
async function packaging(page: Page): Promise<void> {
  await treeRow(page, 'Packaging').click()
  await expect(page.getByRole('heading', { level: 1, name: 'Packaging' })).toBeVisible()
}
const script = (page: Page, language: HookLanguage) => treeRow(page, HOOK[language].project).first().click()
async function start(page: Page, language: HookLanguage, options?: HookOptions): Promise<void> {
  await writeHookProject(page, language, options)
  await open(page, language)
  await packaging(page)
}
async function menu(page: Page, name: string, item: RegExp): Promise<void> {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
async function save(page: Page): Promise<void> {
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.getByText(/Saved/).first()).toBeVisible()
}
/** The hand-off's files, by name, unpacked. */
async function handOff(page: Page, into: string): Promise<(name: string) => string> {
  await page.getByRole('button', { name: /Hand off/ }).first().click()
  await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Make the folder' }).click()
  await (await download).saveAs(`${into}.zip`)
  extractZip(`${into}.zip`, into)
  // A file's name carries the project's, in its language, so it is found by how it ends.
  const files = readdirSync(into, { recursive: true, encoding: 'utf8' })
  return (ending) => {
    const found = files.filter((file) => file.endsWith(ending))
    expect(found, ending).toHaveLength(1)
    return readFileSync(join(into, found[0]!), 'utf8')
  }
}
const noPicker = (page: Page) =>
  page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })
/** A project file opened in a browser that has none of this. */
async function elsewhere(browser: Browser, baseURL: string, file: string, language: HookLanguage): Promise<Page> {
  const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } })
  const fresh = await context.newPage()
  await noPicker(fresh)
  await openLibrary(fresh)
  await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
  const input = fresh.locator('input[type="file"][accept=".ktb"]')
  await input.waitFor({ state: 'attached' })
  await input.setInputFiles(file)
  await expect(fresh.getByText(/Imported 1 document/)).toBeVisible()
  await open(fresh, language)
  await packaging(fresh)
  return fresh
}

test.use({ viewport: { width: 1440, height: 900 } })

for (const language of ['en', 'ar'] as const) {
  const words = HOOK[language]

  test.describe(`the hook in Packaging, desk, ${language === 'en' ? 'English' : 'Arabic'}`, () => {
    test('every take with its time, the one in the script Chosen; choosing another changes the page, and one Undo takes it back', async ({ page }) => {
      await start(page, language)
      await expect(takes(page)).toHaveCount(3)
      for (const [index, text] of words.takes.entries()) {
        await expect(takes(page).nth(index)).toContainText(text)
        await expect(takes(page).nth(index)).toContainText(TIMES[150][index]!)
      }
      await expect(takes(page).nth(2)).toContainText(words.named)
      const radio = (index: number) => takes(page).nth(index).getByRole('radio')
      await expect(radio(0)).toBeChecked()
      await expect(takes(page).nth(0)).toContainText('Chosen')
      await expect(takes(page).nth(1)).toContainText('Choose 2')
      await expect(radio(1)).toHaveAccessibleDescription(TIMES[150][1])
      // Each take in its own direction.
      const text = takes(page).nth(1).getByText(words.takes[1])
      expect(await text.evaluate((element) => getComputedStyle(element).direction)).toBe(language === 'ar' ? 'rtl' : 'ltr')
      await hookGroup(page).scrollIntoViewIfNeeded()
      await shot(page, `${language}-hook`)

      await radio(2).click()
      await expect(radio(2)).toBeChecked()
      // Nothing moves in the list, and the take that was in the script is still in it.
      await expect(takes(page)).toHaveCount(3)
      for (const [index, taken] of words.takes.entries()) await expect(takes(page).nth(index)).toContainText(taken)
      await script(page, language)
      await expect(hookOnPage(page)).toHaveText(words.takes[2])
      await menu(page, 'Edit', /^Undo/)
      await expect(hookOnPage(page)).toHaveText(words.takes[0])
      await packaging(page)
      await expect(radio(0)).toBeChecked()

      // The way to the section, where the takes are kept.
      await hookGroup(page).getByRole('button', { name: `Go to ${words.section}` }).click()
      await expect(hookOnPage(page)).toBeInViewport()
      await expect(page.getByRole('region', { name: 'Takes', exact: true })).toContainText('1 of 3')
    })

    test('the time is at the writer’s pace; an Arabic hook says whose pace it is until there is one', async ({ page }) => {
      await start(page, language)
      const own = hookGroup(page).getByRole('button', { name: 'Set your own pace' })
      if (language === 'ar') {
        await expect(hookGroup(page)).toContainText('an English pace')
        await own.click()
        await page.locator('#pw-pace-speaking').fill('120')
        await page.keyboard.press('Tab')
        await page.keyboard.press('Escape')
      } else {
        await expect(own).toHaveCount(0)
        await setPace(page, 120)
        await reloadInLibrary(page)
        await expect(page.locator('.ProseMirror, .project-card').first()).toBeVisible()
        if ((await page.locator('.ProseMirror').count()) === 0) await open(page, language)
        await packaging(page)
      }
      for (const [index, time] of TIMES[120].entries()) await expect(takes(page).nth(index)).toContainText(time)
      await expect(own).toHaveCount(0)
      await expect(hookGroup(page)).not.toContainText('an English pace')
      await hookGroup(page).scrollIntoViewIfNeeded()
      await shot(page, `${language}-pace`)
    })

    test('a kept read of the same words stands in place of the estimate, and only for those words', async ({ page }) => {
      // `mark` is `wordsMark` of the second take's words: read when it was in the script.
      const mark = (body: string) => {
        let sum = 0
        for (const word of body.split(/\s+/)) {
          let hash = 0x811c9dc5
          for (let i = 0; i < word.length; i += 1) hash = Math.imul(hash ^ word.charCodeAt(i), 0x01000193)
          sum = (sum + hash) >>> 0
        }
        return sum
      }
      await start(page, language, { hook: { read: { seconds: 34, words: 65, on: '2026-12-20', mark: mark(words.takes[1]) } } })
      await expect(takes(page).nth(0)).toContainText(TIMES[150][0])
      await expect(takes(page).nth(1)).toContainText('Your read: 34 seconds, 4 more than the 30 YouTube measures.')
      await expect(takes(page).nth(1)).not.toContainText('About')
      await expect(takes(page).nth(2)).toContainText(TIMES[150][2])
      await hookGroup(page).scrollIntoViewIfNeeded()
      await shot(page, `${language}-read`)
    })

    test('up to three titles and three thumbnail texts in the test; a fourth is off with its reason; the hand-off lists them, the chosen one first', async ({ page, browserName }, info) => {
      await noPicker(page)
      await start(page, language)
      for (const number of [1, 3, 4]) await testMark(page, 'Title', number).click()
      for (const number of [1, 3, 4]) await expect(testMark(page, 'Title', number)).toBeChecked()
      const fourth = testMark(page, 'Title', 2)
      await expect(fourth).toHaveAttribute('aria-disabled', 'true')
      const dimmed = (number: number) => testMark(page, 'Title', number).locator('xpath=..').evaluate((label) => Number(getComputedStyle(label).opacity))
      expect([await dimmed(1), await dimmed(2)], 'the mark that is refused is dimmer than one that is not').toEqual([1, 0.5])
      // By the keyboard, back from the title's own field. Safari's Tab stops at a check box with Option.
      await list(page, 'Title').getByRole('textbox', { name: 'Title 2' }).focus()
      await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab')
      await expect(fourth).toBeFocused()
      await expect(page.getByRole('tooltip')).toHaveText(REFUSED.title)
      await expect(fourth).toHaveAccessibleDescription(REFUSED.title)
      await shot(page, `${language}-fourth`)
      // Pressed with the pointer and with Space. Playwright waits for a greyed control unless it is told not to.
      await fourth.click({ force: true })
      await page.keyboard.press('Space')
      await expect(fourth).not.toBeChecked()
      // The other list has its own three.
      for (const number of [2, 3]) await testMark(page, 'Thumbnail text', number).click()
      await expect(testMark(page, 'Thumbnail text', 1)).not.toHaveAttribute('aria-disabled', 'true')
      await testMark(page, 'Thumbnail text', 4).click()
      await expect(testMark(page, 'Thumbnail text', 1)).toHaveAttribute('aria-disabled', 'true')
      // One taken out makes room.
      await testMark(page, 'Title', 3).click()
      await expect(fourth).not.toHaveAttribute('aria-disabled', 'true')
      await fourth.click()
      await expect(fourth).toBeChecked()
      // A mark is not a choice.
      await expect(list(page, 'Title').getByRole('radio').nth(0)).toBeChecked()
      await list(page, 'Title').getByRole('radio').nth(3).click()

      const read = await handOff(page, info.outputPath('packet'))
      const [one, two, , four] = words.titles
      expect(read('title-options.txt').trimEnd().endsWith(`\n\n${words.testHeading}\n${four}\n${one}\n${two}`)).toBe(true)
      expect(read('title-options.txt')).toContain(`${words.chosen}${four}\n`)
      expect(read('thumbnail-text.txt').trimEnd().endsWith(`\n\n${words.testHeading}\n${words.thumbs.slice(1).join('\n')}`)).toBe(true)
    })

    test('one Undo takes one mark back; a save and a reload keep them', async ({ page }) => {
      await start(page, language)
      await testMark(page, 'Title', 1).click()
      await testMark(page, 'Title', 2).click()
      await menu(page, 'Edit', /^Undo/)
      await expect(testMark(page, 'Title', 2)).not.toBeChecked()
      await expect(testMark(page, 'Title', 1)).toBeChecked()
      await menu(page, 'Edit', /^Redo/)
      await expect(testMark(page, 'Title', 2)).toBeChecked()
      // Its words can change; it is still in the test.
      await list(page, 'Title').getByRole('textbox', { name: 'Title 2' }).fill(words.titles[3])
      await expect(testMark(page, 'Title', 2)).toBeChecked()
      await save(page)
      await reloadInLibrary(page)
      await expect(page.locator('.project-card, .pk-view, .ProseMirror').first()).toBeAttached()
      if ((await page.locator('.project-card').count()) > 0) await open(page, language)
      await expect(page.locator('.pk-view, .ProseMirror').first()).toBeAttached()
      if ((await page.locator('.pk-view').count()) === 0) await packaging(page)
      await expect(testMark(page, 'Title', 1)).toBeChecked()
      await expect(testMark(page, 'Title', 2)).toBeChecked()
      await expect(testMark(page, 'Title', 3)).not.toBeChecked()
    })

    test('in a project file and out of it; a file from before the marks opens with none', async ({ page, browser, baseURL }, info) => {
      await noPicker(page)
      await start(page, language)
      await testMark(page, 'Title', 2).click()
      await testMark(page, 'Thumbnail text', 3).click()
      await takes(page).nth(1).getByRole('radio').click()
      await save(page)
      const download = page.waitForEvent('download')
      await menu(page, 'File', /Download a copy/)
      const file = info.outputPath('project.ktb')
      await (await download).saveAs(file)
      const fresh = await elsewhere(browser, baseURL!, file, language)
      await expect(testMark(fresh, 'Title', 2)).toBeChecked()
      await expect(testMark(fresh, 'Title', 1)).not.toBeChecked()
      await expect(testMark(fresh, 'Thumbnail text', 3)).toBeChecked()
      await expect(takes(fresh)).toHaveCount(3)
      await expect(takes(fresh).nth(1).getByRole('radio')).toBeChecked()
      await fresh.context().close()

      // The same file as a studio from before this unit writes it: no option has the key.
      const older = readFileSync(file, 'utf8').replace(/,\s*"test":\s*true/g, '')
      expect(older.length).toBeLessThan(readFileSync(file, 'utf8').length)
      const oldFile = info.outputPath('older.ktb')
      writeFileSync(oldFile, older)
      const old = await elsewhere(browser, baseURL!, oldFile, language)
      await expect(list(old, 'Title').getByRole('textbox', { name: 'Title 2' })).toHaveValue(words.titles[1])
      await expect(old.getByRole('checkbox', { name: /^A\/B test/, checked: true })).toHaveCount(0)
      await testMark(old, 'Title', 1).click()
      await expect(testMark(old, 'Title', 1)).toBeChecked()
      await old.context().close()
    })

    test('one take: its row and the way to its section', async ({ page }) => {
      await start(page, language, { takes: false })
      await expect(takes(page)).toHaveCount(1)
      await expect(takes(page).getByRole('radio')).toBeChecked()
      await expect(takes(page)).toContainText(TIMES[150][0])
      await hookGroup(page).scrollIntoViewIfNeeded()
      await shot(page, `${language}-one-take`)
      await hookGroup(page).getByRole('button', { name: `Go to ${words.section}` }).click()
      await page.getByRole('region', { name: 'Takes', exact: true }).getByRole('button', { name: 'Add take' }).click()
      await packaging(page)
      await expect(takes(page)).toHaveCount(2)
    })

    test('a Short has no hook group and no test', async ({ page }) => {
      await start(page, language, { formatId: 'format.short-video' })
      await expect(list(page, 'Title').getByRole('radio')).toHaveCount(4)
      await expect(hookGroup(page)).toHaveCount(0)
      await expect(page.getByRole('checkbox', { name: /^A\/B test/ })).toHaveCount(0)
    })

    test('from the keyboard alone', async ({ page }) => {
      await start(page, language)
      await testMark(page, 'Title', 1).focus()
      await page.keyboard.press('Space')
      await expect(testMark(page, 'Title', 1)).toBeChecked()
      await takes(page).nth(0).getByRole('radio').focus()
      await page.keyboard.press('ArrowDown')
      await expect(takes(page).nth(1).getByRole('radio')).toBeChecked()
      await expect(takes(page).nth(1).getByRole('radio')).toBeFocused()
      await page.keyboard.press('ArrowDown')
      await expect(takes(page).nth(2).getByRole('radio')).toBeChecked()
      await expect(takes(page).nth(2).getByRole('radio')).toBeFocused()
    })

    test('a shared project: an editor’s marks and take reach everyone, Undo sets back only their own, and a viewer’s marks are greyed', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const server = new ShareStandIn(baseURL)
      const [owner, editor, viewer] = ['maya', 'nour', 'omar'].map((name) => server.person(name)) as [StandInPerson, StandInPerson, StandInPerson]
      const { takes: filed } = hookParts(language)
      const id = await server.createProject(
        owner,
        projectSeed(
          { project: words.project, document: words.project, heading: words.section, body: words.takes[0] },
          { project: 'project-vd12', document: 'doc-vd12' },
          { sections: [{ id: 's1', title: words.section, body: words.takes[0], role: 'hook' }], packaging: hookPackaging(language) as never },
          { anchors: filed.anchors.map((anchor) => ({ ...anchor, sectionId: 's1' })), takes: filed.takes as never },
        ),
      )
      await server.share(id, owner, editor, 'editor')
      await server.share(id, owner, viewer, 'viewer')
      const desk = async (person: StandInPerson): Promise<Page> => {
        const context = await browser.newContext({ viewport: { width: 1680, height: 960 }, ...STAND_IN_BROWSER })
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        await page.goto(`/?project=${id}`)
        await expect(page.locator('.ProseMirror').first()).toContainText(words.takes[0])
        await packaging(page)
        await expect(takes(page)).toHaveCount(3)
        return page
      }
      const [theirs, hers, watching] = [await desk(editor), await desk(owner), await desk(viewer)]
      await testMark(theirs, 'Title', 1).click()
      for (const page of [hers, watching]) await expect(testMark(page, 'Title', 1)).toBeChecked()
      await testMark(hers, 'Title', 2).click()
      for (const page of [theirs, watching]) await expect(testMark(page, 'Title', 2)).toBeChecked()
      await takes(theirs).nth(1).getByRole('radio').click()
      for (const page of [hers, watching]) {
        await expect(takes(page).nth(1).getByRole('radio')).toBeChecked()
        await expect(takes(page)).toHaveCount(3)
      }
      await menu(theirs, 'Edit', /^Undo/)
      for (const page of [hers, watching, theirs]) {
        await expect(takes(page).nth(0).getByRole('radio')).toBeChecked()
        await expect(testMark(page, 'Title', 2)).toBeChecked()
      }

      // A viewer's marks are greyed, and a press on one changes nothing.
      const chosen = (page: Page) => list(page, 'Title').getByRole('radio')
      await expectGreyed(chosen(watching))
      await expectGreyed(list(watching, 'Title').getByRole('checkbox'))
      await expectGreyed(takes(watching).getByRole('radio'))
      await chosen(watching).nth(2).click({ force: true })
      await testMark(watching, 'Title', 3).click({ force: true })
      await takes(watching).nth(2).getByRole('radio').click({ force: true })
      // The editor's next mark arrives after all three, so what stands then is what is kept.
      await testMark(theirs, 'Title', 4).click()
      for (const page of [hers, watching]) await expect(testMark(page, 'Title', 4)).toBeChecked()
      await expect(chosen(watching).nth(0)).toBeChecked()
      await expect(testMark(watching, 'Title', 3)).not.toBeChecked()
      await expect(takes(watching).nth(0).getByRole('radio')).toBeChecked()
      await expect(takes(watching)).toHaveCount(3)
      await hookGroup(watching).scrollIntoViewIfNeeded()
      await shot(watching, `${language}-viewer`)
      await expect(testMark(theirs, 'Title', 3)).not.toBeChecked()
      await expect(takes(theirs).nth(0).getByRole('radio')).toBeChecked()
      server.close()
      for (const page of [theirs, hers, watching]) await page.context().close()
    })
  })
}

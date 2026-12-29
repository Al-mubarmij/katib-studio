/**
 * WHICH ARABIC THIS IS (VD-18, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/the-language-of-a-passage.md`; the phone's checks are
 * `phone-passage-variety.spec.ts`; the project is `passageVarietySeed.ts`'s.
 *
 *  · Edit ▸ Arabic says which Arabic a passage is in, with a ✓, and a second press takes it off; the
 *    word the standard writes another way is asked about in the standard paragraph alone;
 *  · Do not check stops every check on a passage, in either language;
 *  · File ▸ Language says it of the script, and a passage may say otherwise;
 *  · typing, Enter, Backspace, a copy, a paste, Undo, Save and a reload keep it;
 *  · every file says it as `lang`, and one of a script nobody said it of says nothing;
 *  · Read Aloud takes a voice of that Arabic where the device has one;
 *  · in a shared project the other person has it, and both go on writing.
 */
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { extractZip } from './helpers'
import { EGYPTIAN, IN_EGYPTIAN, LANGUAGES, NOTHING, PASSAGES, STANDARD, UNCHECKED, WORD, bodyOf, said, writePassages, type VarietyLanguage } from './passageVarietySeed'
import { VOICES, caretBefore, endStretch, lastSaid, placeEngine, said as spoken } from './readAloudEngine'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { reloadInLibrary } from './library'

const SHOTS = process.env.VD18_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const writing = (page: Page) => page.locator('.ProseMirror').first()
const shelf = (page: Page) => page.getByRole('region', { name: 'Shelf' })
/** The findings about a word or a phrase. */
const about = (page: Page, words: string) => shelf(page).locator('.ed-findings-msg', { hasText: words })
const menuRow = (page: Page, menu: string, name: string | RegExp) =>
  page.getByRole('menu', { name: menu, exact: true }).getByRole('menuitem', { name, exact: true }).or(page.getByRole('menu', { name: menu, exact: true }).getByRole('menuitemcheckbox', { name, exact: true }))

async function openMenu(page: Page, ...path: string[]): Promise<void> {
  await page.getByRole('menuitem', { name: path[0], exact: true }).click()
  for (const [index, name] of path.slice(1).entries()) await menuRow(page, path[index]!, name).click()
}
async function choose(page: Page, ...path: string[]): Promise<void> {
  await openMenu(page, ...path)
  await expect(page.getByRole('menu')).toHaveCount(0)
}
const arabic = (page: Page, name: string) => choose(page, 'Edit', 'Arabic', name)
const doNotCheck = (page: Page) => choose(page, 'Edit', 'Do not check')
const undo = async (page: Page) => {
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ }).click()
}
const review = async (page: Page) => {
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  await page.getByRole('menu', { name: 'View' }).getByRole('menuitem', { name: /^Review writing/ }).click()
}
async function open(page: Page, language: VarietyLanguage, more?: object): Promise<void> {
  await writePassages(page, language, more)
  await openCard(page, language)
}
async function openCard(page: Page, language: VarietyLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: PASSAGES[language].project }).locator('.project-open').click()
  await expect(writing(page)).toContainText(STANDARD)
}
async function save(page: Page): Promise<void> {
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.getByText('Unsaved changes')).toHaveCount(0)
  await expect(page.getByText('Saving…')).toHaveCount(0)
}

test.use({ viewport: { width: 1440, height: 900 } })

for (const language of LANGUAGES) {
  const words = PASSAGES[language]

  test.describe(`which Arabic a passage is in, desk, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
    test('an Egyptian passage keeps its spelling, and the standard one beside it is still asked', async ({ page }) => {
      await open(page, language)
      await review(page)
      await expect(about(page, WORD)).toHaveCount(2)
      await caretBefore(page, EGYPTIAN)
      await openMenu(page, 'Edit', 'Arabic')
      const menu = page.getByRole('menu', { name: 'Arabic', exact: true })
      await expect(menu.getByRole('menuitemcheckbox')).toHaveText(['Modern Standard (Fusha)', 'Egyptian', 'Levantine', 'Gulf', 'Moroccan / Maghrebi'])
      await expect(menu.getByRole('menuitemcheckbox', { checked: true })).toHaveCount(0)
      await shot(page, `${language}-menu`)
      await menuRow(page, 'Arabic', 'Egyptian').click()
      expect(await said(page)).toEqual([IN_EGYPTIAN, NOTHING, NOTHING])
      // Findings asks again by itself.
      await expect(about(page, WORD)).toHaveCount(1)
      await openMenu(page, 'Edit', 'Arabic')
      await expect(menu.getByRole('menuitemcheckbox', { checked: true })).toHaveAccessibleName('Egyptian')
      await shot(page, `${language}-ticked`)
      // A second press hands it back.
      await menuRow(page, 'Arabic', 'Egyptian').click()
      expect(await said(page)).toEqual([NOTHING, NOTHING, NOTHING])
      await expect(about(page, WORD)).toHaveCount(2)
    })

    test('Do not check stops every check on a passage, and Save, a reload and Undo keep it', async ({ page }) => {
      await open(page, language)
      await review(page)
      const all = shelf(page).locator('.ed-findings-msg')
      await expect(about(page, WORD)).toHaveCount(2)
      const before = await all.count()
      await caretBefore(page, words.own)
      await doNotCheck(page)
      expect(await said(page)).toEqual([NOTHING, NOTHING, UNCHECKED])
      await expect.poll(() => all.count()).toBeLessThanOrEqual(before - 2)
      const quiet = await all.count()
      await shot(page, `${language}-do-not-check`)
      await caretBefore(page, EGYPTIAN)
      await doNotCheck(page)
      await expect(about(page, WORD)).toHaveCount(1)
      await save(page)
      await reloadInLibrary(page)
      await openCard(page, language)
      expect(await said(page)).toEqual([UNCHECKED, NOTHING, UNCHECKED])
      await review(page)
      await expect(about(page, WORD)).toHaveCount(1)
      expect(await all.count()).toBeLessThan(quiet)

      // On, then Undo, one step each.
      await caretBefore(page, STANDARD)
      await arabic(page, 'Gulf')
      // The page puts half a second's changes to one paragraph into one step.
      await page.waitForTimeout(700)
      await doNotCheck(page)
      expect((await said(page))[1]).toEqual(['afb', true, false])
      await undo(page)
      expect((await said(page))[1]).toEqual(['afb', false, false])
      await undo(page)
      expect((await said(page))[1]).toEqual(NOTHING)
    })

    test('File ▸ Language says it of the script; a passage in the standard is still asked', async ({ page }) => {
      await open(page, language)
      await review(page)
      await expect(about(page, WORD)).toHaveCount(2)
      await choose(page, 'File', 'Language', 'Arabic (Egyptian)')
      await expect(about(page, WORD)).toHaveCount(0)
      // Nothing is written on the passages, and the browser checks no Arabic one.
      const own = [language === 'ar' ? ['', false, false] : NOTHING]
      expect(await said(page)).toEqual([['', false, false], ['', false, false], ...own])
      await caretBefore(page, STANDARD)
      await arabic(page, 'Modern Standard (Fusha)')
      await expect(about(page, WORD)).toHaveCount(1)
      expect(await said(page)).toEqual([['', false, false], ['ar', false, true], ...own])
    })

    test('typing, Enter, Backspace, a copy and a paste keep it', async ({ page, browserName }) => {
      await open(page, language)
      await caretBefore(page, EGYPTIAN)
      await arabic(page, 'Egyptian')
      await doNotCheck(page)
      const told = ['arz', true, false]
      // Copied before anything else, whole.
      await caretBefore(page, EGYPTIAN, true)
      await page.keyboard.press('ControlOrMeta+c')
      await caretBefore(page, 'جنب')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(80)
      expect(await said(page)).toEqual([told, told, NOTHING, NOTHING])
      await page.keyboard.press('Backspace')
      await expect.poll(() => said(page)).toEqual([told, NOTHING, NOTHING])
      await expect(writing(page).locator('p').first()).toHaveText(EGYPTIAN)
      await page.keyboard.type('هناك ')
      // An empty paragraph above the standard one, which nobody said anything of.
      await caretBefore(page, STANDARD)
      await page.keyboard.press('Enter')
      await page.keyboard.press('ArrowUp')
      await page.waitForTimeout(80)
      expect((await said(page))[1]).toEqual(NOTHING)
      // A step of Undo of its own: the page puts half a second of typing into one.
      await page.waitForTimeout(700)
      await page.keyboard.press('ControlOrMeta+v')
      await expect(writing(page).locator('p').nth(1), `${browserName} pastes`).toHaveText(EGYPTIAN)
      expect((await said(page)).slice(0, 3)).toEqual([told, told, NOTHING])
      await undo(page)
      await expect(writing(page).locator('p').nth(1)).toHaveText('')
      expect((await said(page))[1]).toEqual(NOTHING)
    })

    test('every file says it, and a script nobody said it of makes the files it made', async ({ page }, info) => {
      await page.addInitScript(() => delete (window as unknown as Record<string, unknown>).showSaveFilePicker)
      await open(page, language, { translations: [{ id: 'fr', language: 'French', code: 'fr', sections: { s1: 'Un.\n\nDeux.\n\nTrois.' } }] })
      const folder = async (name: string): Promise<Map<string, string>> => {
        await page.getByRole('button', { name: /Hand off/ }).first().click()
        await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
        const download = page.waitForEvent('download')
        await page.getByRole('button', { name: 'Make the folder', exact: true }).click()
        const zip = info.outputPath(`${name}.zip`)
        await (await download).saveAs(zip)
        const into = info.outputPath(name)
        extractZip(zip, into)
        const files = readdirSync(into, { recursive: true, withFileTypes: true }).filter((file) => file.isFile())
        return new Map(files.map((file) => [`${file.name.normalize('NFC')}`, readFileSync(`${file.parentPath}/${file.name}`, 'utf8')]))
      }
      const word = async (name: string): Promise<string> => {
        const download = page.waitForEvent('download')
        await openMenu(page, 'File', 'Export')
        await page.getByRole('menuitem', { name: 'Microsoft Word (.docx)' }).click()
        await (await download).saveAs(info.outputPath(`${name}.docx`))
        extractZip(info.outputPath(`${name}.docx`), info.outputPath(`${name}-docx`))
        return readFileSync(info.outputPath(`${name}-docx/word/document.xml`), 'utf8')
      }
      const back = async () => {
        await page.getByRole('treeitem', { name: words.section }).first().click()
        await expect(writing(page)).toBeVisible()
      }
      const plain = await folder('plain')
      for (const [name, text] of plain) expect(text, name).not.toMatch(/arz|Egyptian|ar-EG/)
      await back()
      expect(await word('plain')).not.toContain('w:lang w:bidi')
      await writing(page).locator('p').first().click()
      await arabic(page, 'Egyptian')
      const [xml, told] = [await word('told'), await folder('told')]
      expect([...xml.matchAll(/<w:lang w:bidi="([^"]+)"/g)].map(([, tag]) => tag)).toEqual(['ar-EG'])
      const of = (files: Map<string, string>, ending: string) => [...files].filter(([name]) => name.endsWith(ending)).map(([, text]) => text).join('\n')
      // The page's own file and the project's pages.html, each with the words once.
      const said = [...told].filter(([name, text]) => name.endsWith('.html') && text.includes(EGYPTIAN.slice(0, 10)))
      expect(said.length).toBeGreaterThan(1)
      for (const [name, text] of said) {
        expect(text, name).toMatch(new RegExp(`lang="arz"[^>]*>${EGYPTIAN.slice(0, 10)}`))
        expect(text.match(/lang="arz"/g), name).toHaveLength(1)
      }
      expect(of(told, '.html').match(/lang="arz"/g)).toHaveLength(said.length)
      expect(of(told, '.ttml')).toContain('daptm:langSrc="arz"')
      await back()
      await choose(page, 'File', 'Language', 'Arabic (Egyptian)')
      const whole = await folder('whole')
      expect(of(whole, '.html')).toContain('lang="arz"')
      if (language === 'ar') {
        expect([...whole].some(([name, text]) => name.endsWith('.txt') && text.split('\n')[0]!.includes('Egyptian'))).toBe(true)
        expect(of(whole, '.ttml')).toMatch(/<tt[^>]*daptm:langSrc="arz"/s)
      }
      await shot(page, `${language}-hand-off`)
    })
  })
}

test('Read Aloud takes a voice of that Arabic where the device has one, and says nothing where it has not', async ({ page }) => {
  const hoda = { name: 'Hoda', lang: 'ar-EG', localService: true }
  await placeEngine(page, { voices: [VOICES.majed!, hoda, VOICES.samantha!] })
  await open(page, 'ar')
  await caretBefore(page, EGYPTIAN)
  await arabic(page, 'Egyptian')
  await caretBefore(page, EGYPTIAN)
  await openMenu(page, 'View', 'Read Aloud')
  await expect.poll(() => lastSaid(page)).toBe(EGYPTIAN)
  await endStretch(page)
  await expect.poll(() => lastSaid(page)).toBe(STANDARD)
  expect((await spoken(page)).map(({ voice }) => voice)).toEqual(['Hoda', 'Majed'])
  await caretBefore(page, STANDARD)
  await arabic(page, 'Moroccan / Maghrebi')
  await expect(page.getByText(/voice/i).filter({ hasText: /Moroccan|dialect/ })).toHaveCount(0)
})

test('in a shared project the other person has it, and both go on writing', async ({ browser, baseURL }) => {
  test.setTimeout(120_000)
  const words = PASSAGES.ar
  const server = new ShareStandIn(baseURL)
  const [owner, editor] = [server.person('maya'), server.person('omar')]
  const id = await server.createProject(owner, projectSeed({ project: words.project, document: words.project, heading: words.section, body: bodyOf('ar') }, { project: 'project-vd18', document: 'doc-vd18' }))
  await server.share(id, owner, editor, 'editor')
  const pageOf = async (person: typeof owner) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...STAND_IN_BROWSER })
    server.signIn(context, person)
    await server.attach(context)
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await expect(writing(page)).toContainText(STANDARD)
    return page
  }
  const [mine, theirs] = [await pageOf(owner), await pageOf(editor)]
  await review(theirs)
  await expect(about(theirs, WORD)).toHaveCount(2)
  await caretBefore(mine, EGYPTIAN)
  await arabic(mine, 'Egyptian')
  await expect.poll(() => said(theirs)).toEqual([IN_EGYPTIAN, NOTHING, NOTHING])
  // Both write in the same paragraph, and another setting comes from the other side.
  await caretBefore(theirs, 'جنب')
  await theirs.keyboard.type('هناك ')
  await expect(writing(mine).locator('p').first()).toContainText('هناك')
  await caretBefore(theirs, STANDARD)
  await doNotCheck(theirs)
  await expect.poll(() => said(mine)).toEqual([IN_EGYPTIAN, UNCHECKED, NOTHING])
  await expect(about(theirs, WORD)).toHaveCount(0)
  // Mine is mine to undo, and leaves theirs.
  await undo(mine)
  await expect.poll(() => said(theirs)).toEqual([NOTHING, UNCHECKED, NOTHING])
  await reloadInLibrary(mine)
  await expect(writing(mine)).toContainText('هناك')
  expect(await said(mine)).toEqual([NOTHING, UNCHECKED, NOTHING])
  await shot(theirs, 'shared')
  server.close()
  await mine.context().close()
  await theirs.context().close()
})

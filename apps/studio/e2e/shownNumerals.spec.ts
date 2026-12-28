/**
 * HOW DIGITS AND DATES GO OUT (VD-19, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/how-numbers-and-dates-go-out.md`; the phone's checks are
 * `phone-shown-numerals.spec.ts`; the project is `shownNumeralsSeed.ts`'s.
 *
 *  · Hand off has Numerals and Dates, As typed and Gregorian, and with them every file is as it was;
 *  · By the words around, one prompter has ٣ in an Arabic line and 3 in an English one;
 *  · a number beside %, /, : and a minus reads in the order it was typed, under every choice;
 *  · links, addresses and file names never change, and a translation keeps its own digits;
 *  · the folder, the Word file and the captions have the choice; the stored script does not change;
 *  · a Hijri date, or both, in an English and an Arabic hand-off;
 *  · one Undo takes a choice back, and a reload keeps it;
 *  · in a shared project the other person has it, and a viewer's controls are greyed and say why.
 */
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { extractZip } from './helpers'
import { ARABIC, documentOf, ENGLISH, bodyOf, fromTheLeft, LANGUAGES, OPENING, PROJECTS, SHOWN, stored, writeProject, type NumeralsLanguage } from './shownNumeralsSeed'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { reloadInLibrary } from './library'

const SHOTS = process.env.VD19_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const writing = (page: Page) => page.locator('.ProseMirror').first()
const numerals = (page: Page) => page.getByRole('combobox', { name: 'Numerals' })
const dates = (page: Page) => page.getByRole('combobox', { name: 'Dates' })

async function openCard(page: Page, language: NumeralsLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: PROJECTS[language].project }).locator('.project-open').click()
  await expect(writing(page)).toContainText(OPENING)
}
async function open(page: Page, language: NumeralsLanguage): Promise<void> {
  await page.addInitScript(() => delete (window as unknown as Record<string, unknown>).showSaveFilePicker)
  await writeProject(page, language)
  await openCard(page, language)
}
async function handOff(page: Page): Promise<void> {
  await page.getByRole('button', { name: /Hand off/ }).first().click()
  await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
}
async function script(page: Page, language: NumeralsLanguage): Promise<void> {
  await page.getByRole('treeitem', { name: PROJECTS[language].section }).first().click()
  await expect(writing(page)).toBeVisible()
}
/** The folder's files, by name, with the day it was made at taken out. */
async function folder(page: Page, name: string): Promise<Map<string, string>> {
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Make the folder', exact: true }).click()
  const zip = test.info().outputPath(`${name}.zip`)
  await (await download).saveAs(zip)
  const into = test.info().outputPath(name)
  extractZip(zip, into)
  return new Map(
    readdirSync(into, { recursive: true, withFileTypes: true })
      .filter((file) => file.isFile())
      .map((file) => [file.name.normalize('NFC'), readFileSync(`${file.parentPath}/${file.name}`, 'utf8')]),
  )
}
const ending = (files: Map<string, string>, end: string) => [...files].find(([name]) => name.endsWith(end))?.[1] ?? ''

test.use({ viewport: { width: 1440, height: 900 } })

for (const language of LANGUAGES) {
  test.describe(`how digits and dates go out, desk, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
    test('the two controls, as typed until the writer chooses; one Undo; a reload keeps it', async ({ page }) => {
      await open(page, language)
      await handOff(page)
      await expect(numerals(page).locator('option')).toHaveText(['As typed', 'By the words around', 'Western', 'Arabic-Indic', 'Extended (Eastern)'])
      await expect(dates(page).locator('option')).toHaveText(['Gregorian', 'Hijri', 'Gregorian and Hijri'])
      await expect(numerals(page).locator('option:checked')).toHaveText('As typed')
      await expect(dates(page).locator('option:checked')).toHaveText('Gregorian')
      // The folder's name ends in a date, which an Arabic title used to turn round on the screen.
      const named = page.locator('.pb-run bdi', { hasText: '.zip' }).first()
      const date = /\d{4}-\d\d-\d\d\.zip/.exec(await named.innerText())![0]
      expect(await fromTheLeft(named, date)).toBe(date)
      await shot(page, `${language}-hand-off`)
      await numerals(page).selectOption('By the words around')
      await dates(page).selectOption('Hijri')
      await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
      await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ }).click()
      await expect(dates(page).locator('option:checked')).toHaveText('Gregorian')
      await expect(numerals(page).locator('option:checked')).toHaveText('By the words around')
      await expect.poll(() => stored(page, 'projects', 'numerals-project')).toContain('"numerals":"context"')
      await reloadInLibrary(page)
      await openCard(page, language)
      await handOff(page)
      await expect(numerals(page).locator('option:checked')).toHaveText('By the words around')
    })

    test('one prompter has ٣ in the Arabic line and 3 in the English one, each number in the order it was typed', async ({ page }) => {
      await open(page, language)
      const before = await stored(page, 'documents', 'numerals-doc')
      const words = await writing(page).innerText()
      const lines = page.locator('.tp-text, .tp-block').first()
      const prompter = async (open: boolean) => {
        await page.getByRole('button', { name: 'Teleprompter' }).click()
        await (open ? expect(page.locator('.tp-block').first()).toBeVisible() : expect(page.locator('.tp-block')).toHaveCount(0))
      }
      await prompter(true)
      await expect(lines).toContainText(ARABIC)
      const orders = ['24/12/2026', '-5', '1,250.50', '90%', '2020-2024', '10:30']
      const typed = await Promise.all(orders.map((one) => fromTheLeft(lines, one)))
      await prompter(false)

      for (const [choice, shown] of [['By the words around', SHOWN.context], ['Arabic-Indic', SHOWN.arab]] as const) {
        await handOff(page)
        await numerals(page).selectOption(choice)
        await script(page, language)
        await prompter(true)
        await expect(lines).toContainText(shown.ar)
        await expect(lines).toContainText(shown.en)
        for (const never of ['https://example.com/2020', 'sara.2020@example.com', 'clip_07.mp4']) await expect(lines).toContainText(never)
        await shot(page, `${language}-prompter-${choice === 'Arabic-Indic' ? 'arab' : 'context'}`)
        if (choice === 'By the words around') {
          // The digits are others and the places are the same.
          const now = await Promise.all(['٢٤/١٢/٢٠٢٦', '-٥', '١,٢٥٠.٥٠', '90%', '2020-2024', '10:30'].map((one) => fromTheLeft(lines, one)))
          const western = now.map((one) => one.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660)))
          expect(western).toEqual(typed)
        } else {
          expect(await fromTheLeft(lines, '٩٠%')).toBe('٩٠%')
          expect((await fromTheLeft(lines, '٢٠٢٠\u200E-٢٠٢٤')).replaceAll('\u200E', '')).toBe('٢٠٢٠-٢٠٢٤')
          expect(await fromTheLeft(lines, '١٠:٣٠')).toBe('١٠:٣٠')
        }
        await prompter(false)
      }
      // The page, and what is kept of it, are as they were.
      expect(await writing(page).innerText()).toBe(words)
      expect(await stored(page, 'documents', 'numerals-doc')).toBe(before)
    })

    test('the folder, the Word file, the captions and Preview have it; as typed, they are what they were', async ({ page }) => {
      await open(page, language)
      const word = async (name: string): Promise<string> => {
        const download = page.waitForEvent('download')
        await page.getByRole('menuitem', { name: 'File', exact: true }).click()
        await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Export', exact: true }).click()
        await page.getByRole('menuitem', { name: 'Microsoft Word (.docx)' }).click()
        const file = await download
        expect(file.suggestedFilename()).toContain('1956')
        await file.saveAs(test.info().outputPath(`${name}.docx`))
        extractZip(test.info().outputPath(`${name}.docx`), test.info().outputPath(`${name}-docx`))
        return readFileSync(test.info().outputPath(`${name}-docx/word/document.xml`), 'utf8')
      }
      const plainWord = await word('plain')
      await handOff(page)
      const plain = await folder(page, 'plain')
      await numerals(page).selectOption('By the words around')
      const shown = await folder(page, 'context')
      expect([...shown.keys()].sort()).toEqual([...plain.keys()].sort())
      const page_ = ending(shown, 'editor-handoff.html')
      expect(page_).toContain(SHOWN.context.ar)
      expect(page_).toContain(ENGLISH)
      expect(ending(shown, 'captions-untimed.txt')).toContain('٣ موانئ')
      expect([...shown].filter(([name]) => /captions-french/i.test(name)).map(([, text]) => text)).toEqual([...plain].filter(([name]) => /captions-french/i.test(name)).map(([, text]) => text))
      for (const [name, text] of shown) if (/description|chapters|tags|titles/.test(name)) expect(text, name).toBe(plain.get(name))
      await numerals(page).selectOption('As typed')
      const again = await folder(page, 'again')
      // The start page names the minute it was made at.
      for (const [name, text] of again) if (!name.includes('START')) expect(text, name).toBe(plain.get(name))
      await numerals(page).selectOption('By the words around')
      await script(page, language)
      const xml = await word('context')
      expect(plainWord).toContain('بقي 3')
      expect(xml).toContain('بقي ٣')
      expect(xml).toContain('In 1956')
      await page.locator('.ed-statusbar').getByRole('button', { name: 'Preview', exact: true }).click()
      await expect(page.locator('.pv-frame, .pv-stage').first()).toBeVisible()
      await shot(page, `${language}-preview`)
    })

    test('a Hijri date, or both, on what goes out', async ({ page }) => {
      await open(page, language)
      await handOff(page)
      const table = async (choice: string) => {
        await dates(page).selectOption(choice)
        const files = await folder(page, choice.replaceAll(' ', '-'))
        return { sources: [...files].find(([name, text]) => name.endsWith('.html') && text.includes('Who counted?'))?.[1] ?? '', start: ending(files, 'START-HERE.html') }
      }
      const hijri = await table('Hijri')
      const both = await table('Gregorian and Hijri')
      if (language === 'en') {
        expect(hijri.sources).toContain('15 Rajab 1448 AH')
        expect(both.sources).toContain('24 December 2026 (15 Rajab 1448 AH)')
        expect(hijri.start).toMatch(/\d+ \S+.* 14\d\d AH/)
      } else {
        expect(hijri.sources).toContain('١٥ رجب ١٤٤٨ هـ')
        expect(both.sources).toContain('١٥ رجب ١٤٤٨ هـ الموافق ٢٤ ديسمبر ٢٠٢٦')
        expect(hijri.start).toMatch(/١٤\S\S هـ/)
        expect(both.start).toMatch(/١٤\S\S هـ الموافق \S+ \S+ ٢٠\S\S/)
      }
      const drawn = await page.context().newPage()
      await drawn.setViewportSize({ width: 1000, height: 700 })
      for (const [name, html] of [['sources', both.sources], ['start', both.start], ['start-hijri', hijri.start]] as const) {
        await drawn.setContent(html)
        await shot(drawn, `${language}-${name}`)
      }
      await drawn.close()
    })
  })
}

test('in a shared project the other person has the choice, and a viewer’s controls are greyed and say why', async ({ browser, baseURL }) => {
  test.setTimeout(120_000)
  const words = PROJECTS.ar
  const server = new ShareStandIn(baseURL)
  const [owner, editor, viewer, commenter] = [server.person('maya'), server.person('omar'), server.person('lina'), server.person('sami')]
  const id = await server.createProject(owner, projectSeed({ project: words.project, document: words.project, heading: words.section, body: bodyOf('ar') }, { project: 'project-vd19', document: 'doc-vd19' }, documentOf('ar') as never))
  await server.share(id, owner, editor, 'editor')
  await server.share(id, owner, viewer, 'viewer')
  await server.share(id, owner, commenter, 'commenter')
  const pageOf = async (person: typeof owner) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...STAND_IN_BROWSER })
    server.signIn(context, person)
    await server.attach(context)
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await expect(writing(page)).toContainText(OPENING)
    await handOff(page)
    return page
  }
  const [mine, theirs, watching, telling] = [await pageOf(owner), await pageOf(editor), await pageOf(viewer), await pageOf(commenter)]
  await numerals(mine).selectOption('By the words around')
  await dates(theirs).selectOption('Hijri')
  for (const page of [mine, theirs, watching, telling]) {
    await expect(numerals(page).locator('option:checked')).toHaveText('By the words around')
    await expect(dates(page).locator('option:checked')).toHaveText('Hijri')
  }
  for (const [page, why] of [[watching, 'You can view this project but not change it.'], [telling, 'You can comment on this project but not change it.']] as const)
    for (const control of [numerals(page), dates(page)]) {
      await expect(control).toHaveAttribute('aria-disabled', 'true')
      await expect(control).toHaveAccessibleDescription(why)
      await control.focus()
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('a')
      await expect(numerals(page).locator('option:checked')).toHaveText('By the words around')
      await expect(dates(page).locator('option:checked')).toHaveText('Hijri')
      await control.hover()
      await expect(page.getByRole('tooltip')).toHaveText(why)
    }
  await expect(numerals(mine)).not.toHaveAttribute('aria-disabled')
  await shot(watching, 'viewer')
  server.close()
  for (const page of [mine, theirs, watching, telling]) await page.context().close()
})

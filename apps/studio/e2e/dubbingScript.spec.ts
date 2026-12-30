/**
 * THE DUBBING SCRIPT, ON THE DESK (VD-14, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/a-dubbing-script.md`. The project is `dubbingSeed.ts`'s, English into Arabic and
 * Arabic into English, in the desk's three engines:
 *
 *  · the table: each person's events, the times said to be estimates, the counts at the top, a cell
 *    left empty where there is no speaker or no translation, each line in its own direction;
 *  · a quote has its attested translation, and a draft is not there as the quote's words;
 *  · another language is shown by choosing it; a section's title goes to the section;
 *  · the CSV, the Word file and the DAPT file say the times are estimates and have no breath mark,
 *    and the DAPT file has no timecode; the hand-off folder has the CSV and a DAPT file a language;
 *  · in a shared project a viewer takes the files.
 *
 * The phone's checks are `phone-dubbing-script.spec.ts`. The DAPT file is held to the standard's own
 * requirements, one by one, in `dapt.test.ts`.
 */
import { copyFileSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { DUBBED, READ_SECONDS, csvRows, saidIn, sharedDubbedParts, writeDubbedProject, type DubbingLanguage } from './dubbingSeed'
import { extractZip } from './helpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const SHOTS = process.env.VD14_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}
/** The file itself, to open by hand. */
function keep(path: string, name: string): void {
  if (!SHOTS || test.info().project.name !== 'chromium') return
  mkdirSync(`${SHOTS}/files`, { recursive: true })
  copyFileSync(path, `${SHOTS}/files/${name}`)
}

const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })
const events = (page: Page) => page.locator('.dl-view tr[data-event]')
/** The cells of one event, less its number and its two times. */
const cell = (page: Page, event: number, at: number) => events(page).nth(event - 1).locator('td, th').nth(at)
const counts = (page: Page) => page.locator('.dl-head__meta')

async function open(page: Page, language: DubbingLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: DUBBED[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}
async function dubbing(page: Page): Promise<void> {
  if ((await treeRow(page, 'Dubbing script').count()) === 0) await treeRow(page, 'Deliverables').locator('.pt-twisty-hit').click()
  await treeRow(page, 'Dubbing script').click()
  await expect(page.getByRole('heading', { level: 1, name: /^Dubbing script/ })).toBeVisible()
}
async function start(page: Page, language: DubbingLanguage, options?: { translated?: boolean; declared?: boolean }): Promise<void> {
  await writeDubbedProject(page, language, options)
  await open(page, language)
  await dubbing(page)
  await expect(events(page).first()).toBeVisible()
}
async function saved(page: Page, press: string, into: (name: string) => string): Promise<string> {
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: press, exact: true }).click()
  const file = await download
  const path = into(file.suggestedFilename())
  await file.saveAs(path)
  keep(path, basename(path))
  return path
}
const noPicker = (page: Page) => page.addInitScript(() => delete (window as unknown as Record<string, unknown>).showSaveFilePicker)
/** A breath mark, in any form the studio draws or prints one. */
const BREATH = /[/|⌄‖]|breath|نفس/
const NO_TIMECODE = / (begin|end|dur)=/

test.use({ viewport: { width: 1440, height: 900 } })

for (const language of ['en', 'ar'] as const) {
  const words = DUBBED[language]
  const { says } = words

  test.describe(`the dubbing script, desk, ${language === 'en' ? 'English into Arabic' : 'Arabic into English'}`, () => {
    test('who says what, about when, in both languages; what is missing is empty, and counted once', async ({ page }) => {
      await start(page, language)
      await expect(page.locator('.dl-head__stamp')).toHaveText('Estimated times')
      await expect(page.locator('.dl-table thead th')).toHaveText([...says.heads])
      await expect(events(page)).toHaveCount(6)
      for (const [index, event] of saidIn(language).entries()) {
        await expect(cell(page, index + 1, 3)).toHaveText(event.speaker)
        await expect(cell(page, index + 1, 4)).toHaveText(event.original)
        await expect(cell(page, index + 1, 5)).toHaveText(event.words)
        await expect(cell(page, index + 1, 1)).toHaveText(/^~\d\d:\d\d$/)
      }
      // The section that was read is as long as the read.
      const seconds = async (at: number) => (await cell(page, 6, at).innerText()).slice(1).split(':').reduce((sum, part) => sum * 60 + Number(part), 0)
      expect(Math.abs((await seconds(2)) - (await seconds(1)) - READ_SECONDS)).toBeLessThanOrEqual(1)
      await expect(cell(page, 1, 6)).toHaveText('')
      await expect(cell(page, 4, 6)).toContainText(says.none)
      await expect(cell(page, 6, 6)).toContainText(says.several)
      for (const count of ['Events: 6', 'Without a speaker: 2', 'With more than one speaker: 1', `Without ${words.into.language}: 2`, `Quotes without an attested translation, ${words.into.language}: 1`, 'Whole sections, where the paragraphs do not line up: 1'])
        await expect(counts(page)).toContainText(count)
      expect(await page.locator('.dl-table').innerText()).not.toMatch(BREATH)

      // Each line starts from its own side, whatever stands beside it and whatever it has in it.
      const direction = (event: number, at: number) => cell(page, event, at).evaluate((element) => getComputedStyle(element.querySelector('[dir]') ?? element).direction)
      const [own, other] = language === 'en' ? ['ltr', 'rtl'] : ['rtl', 'ltr']
      for (const event of [1, 2, 3]) expect([await direction(event, 4), await direction(event, 5)], `event ${event}`).toEqual([own, other])
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
      // Every column is in view with both panels open.
      expect(await page.locator('.dl-table-scroll').evaluate((box) => box.scrollWidth - box.clientWidth)).toBeLessThanOrEqual(0)
      await shot(page, `${language}-table`)
      await page.setViewportSize({ width: 1024, height: 720 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
      // In a narrow panel the table scrolls in its box, and a word is never broken to fit.
      for (const at of [4, 5]) expect((await cell(page, 1, at).boundingBox())!.width).toBeGreaterThan(120)
      await shot(page, `${language}-table-1024`)
    })

    test('another language by choosing it; a section’s title goes to the section', async ({ page }) => {
      await start(page, language)
      await page.getByRole('combobox', { name: 'Language' }).selectOption({ label: 'French' })
      await expect(page.locator('.dl-table thead th').nth(5)).toHaveText('French')
      await expect(cell(page, 1, 5)).toHaveText('Personne n’a prévenu la ville.')
      await expect(cell(page, 1, 5)).toHaveAttribute('lang', 'fr')
      // Its quotes have no translation at all, and its counts are its own.
      await expect(cell(page, 4, 5)).toHaveText('')
      await expect(counts(page)).toContainText('Quotes without an attested translation, French: 2')
      await expect(counts(page)).not.toContainText(words.into.language)
      await page.getByRole('button', { name: words.sections[1], exact: true }).click()
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
      await expect(page.locator('.ProseMirror').first()).toContainText(words.after[0])
    })

    test('the CSV, the Word file and the DAPT file, each with its times said to be estimates', async ({ page }, info) => {
      await noPicker(page)
      await start(page, language)
      const into = (name: string) => info.outputPath(name)
      const csvPath = await saved(page, 'Download CSV', into)
      expect(csvPath).toMatch(/-dubbing-script\.csv$/)
      const csv = readFileSync(csvPath, 'utf8')
      expect(csv.startsWith('\uFEFF')).toBe(true)
      const [heads, ...rows] = csvRows(csv)
      // An Arabic file names its languages in Arabic (ADR 0243 point 7).
      const named = { en: ['Arabic', 'French'], ar: ['الإنجليزية', 'الفرنسية'] }[language]
      expect(heads).toEqual([says.heads[0], says.section, ...says.heads.slice(1, 5), ...named, says.heads[6]])
      expect(rows.map((row) => [row[4], row[5], row[6]])).toEqual(saidIn(language).map((event) => [event.speaker, event.original, event.words]))
      expect(rows[0]![0]).toBe(says.digit)
      expect(rows.every((row) => row[2]!.startsWith('~') && row[3]!.startsWith('~'))).toBe(true)
      expect(csv).not.toMatch(BREATH)
      expect(rows[3]!.at(-1)).toContain(says.none)

      const word = await saved(page, 'Download Word', into)
      expect(word).toMatch(/-dubbing-script\.docx$/)
      extractZip(word, into('word'))
      const docx = readFileSync(into('word/word/document.xml'), 'utf8')
      const text = await page.evaluate((xml) => {
        const found = new DOMParser().parseFromString(xml, 'application/xml')
        const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
        const said = (element: Element) => [...element.getElementsByTagNameNS(W, 'p')].map((p) => p.textContent).join('\n\n')
        return {
          broken: found.getElementsByTagName('parsererror').length,
          whole: found.documentElement.textContent ?? '',
          rows: [...found.getElementsByTagNameNS(W, 'tr')].map((row) => [...row.getElementsByTagNameNS(W, 'tc')].map(said)),
          turned: found.getElementsByTagNameNS(W, 'bidiVisual').length,
        }
      }, docx)
      expect(text.broken).toBe(0)
      expect(text.rows[0]).toEqual(heads)
      expect(text.rows.slice(1)).toEqual(rows)
      expect(text.turned).toBe(language === 'ar' ? 1 : 0)
      for (const said of [says.name, words.project, says.estimate, says.read]) expect(text.whole).toContain(said)
      if (says.english) expect(text.whole).toContain(says.english)
      expect(text.whole).not.toMatch(BREATH)

      const dapt = await saved(page, 'Download DAPT', into)
      expect(basename(dapt)).toMatch(new RegExp(`-dubbing-script-${words.into.language.toLowerCase()}\\.ttml$`))
      const ttml = readFileSync(dapt, 'utf8')
      const read = await page.evaluate((xml) => {
        const found = new DOMParser().parseFromString(xml, 'application/xml')
        const TT = 'http://www.w3.org/ns/ttml'
        const TTM = 'http://www.w3.org/ns/ttml#metadata'
        const names = new Map([...found.getElementsByTagNameNS(TTM, 'agent')].map((agent) => [agent.getAttribute('xml:id'), agent.textContent.trim()] as const))
        return {
          broken: found.getElementsByTagName('parsererror').length,
          about: found.querySelector('head')!.textContent,
          people: [...names.values()],
          events: [...found.getElementsByTagNameNS(TT, 'div')].map((div) => ({
            speaker: names.get(div.getAttributeNS(TTM, 'agent')) ?? '',
            told: [...div.getElementsByTagNameNS(TTM, 'desc')].map((desc) => desc.textContent),
            lines: [...div.getElementsByTagNameNS(TT, 'p')].map((p) => [p.getAttribute('xml:lang'), [...p.childNodes].map((node) => node.nodeName === 'br' ? ' ' : node.textContent).join('')]),
          })),
        }
      }, ttml)
      expect(read.broken).toBe(0)
      expect(read.people).toEqual([...words.people])
      const [from, to] = language === 'en' ? ['en', 'ar'] : ['ar', 'en']
      expect(read.events.map(({ speaker, lines }) => ({ speaker, lines }))).toEqual(
        saidIn(language).map((event) => ({ speaker: event.speaker, lines: [[from, event.original.replaceAll('\n\n', ' ')], ...(event.words ? [[to, event.words]] : [])] })),
      )
      expect(read.about).toContain(says.untimed)
      expect(read.about).toContain(says.estimate)
      for (const { told } of read.events) expect(told[0]).toContain('~')
      expect(read.events[3]!.told.join()).toContain(says.none)
      expect(ttml).not.toMatch(NO_TIMECODE)
      expect(JSON.stringify(read)).not.toMatch(BREATH)
    })

    test('the hand-off folder has the CSV and a DAPT file for each language', async ({ page }, info) => {
      await noPicker(page)
      await start(page, language)
      await page.getByRole('button', { name: /Hand off/ }).first().click()
      await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
      await expect(page.getByText('Dubbing script', { exact: true }).last()).toBeVisible()
      await shot(page, `${language}-hand-off`)
      const zip = await saved(page, 'Make the folder', () => info.outputPath('folder.zip'))
      extractZip(zip, info.outputPath('folder'))
      const files = readdirSync(info.outputPath('folder'), { recursive: true, encoding: 'utf8' }).map((name) => name.normalize('NFC'))
      const mine = files.filter((name) => /\.(csv|ttml)$/.test(name) && basename(join(name, '..')).endsWith('dubbing-script'))
      // Each has the document's own name before it, and in Arabic its Arabic name too, as every file in the folder has.
      expect(mine.every((name) => name.includes(says.folder))).toBe(true)
      const endings = ['dubbing-script.csv', `dubbing-script-${words.into.language.toLowerCase()}.ttml`, 'dubbing-script-french.ttml']
      expect(mine.map((name) => endings.find((ending) => name.endsWith(ending)) ?? name).sort()).toEqual(endings.sort())
      const read = (ending: string) => readFileSync(info.outputPath('folder', mine.find((name) => name.endsWith(ending))!), 'utf8')
      expect(csvRows(read('.csv')).slice(1).map((row) => row[6])).toEqual(saidIn(language).map((event) => event.words))
      expect(read('french.ttml')).toContain('Personne n’a prévenu la ville.')
      expect(read('french.ttml')).not.toMatch(NO_TIMECODE)
    })
  })
}

test('a script with no translation has its table and its CSV, and no DAPT file', async ({ page }, info) => {
  await noPicker(page)
  await start(page, 'en', { translated: false })
  await expect(page.locator('.dl-table thead th')).toHaveText(['#', 'Start (estimate)', 'End (estimate)', 'Speaker', 'Original'])
  await expect(events(page)).toHaveCount(7)
  await expect(page.getByRole('combobox', { name: 'Language' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Download DAPT' })).toHaveCount(0)
  expect(csvRows(readFileSync(await saved(page, 'Download CSV', () => info.outputPath('untranslated.csv')), 'utf8'))).toHaveLength(8)
  await shot(page, 'untranslated')
})

test('where no language was set for the project, the files are in the writing’s own, as the hand-off’s are', async ({ page }, info) => {
  await noPicker(page)
  await start(page, 'ar', { declared: false })
  const [heads] = csvRows(readFileSync(await saved(page, 'Download CSV', () => info.outputPath('automatic.csv')), 'utf8'))
  expect(heads!.slice(1, 6)).toEqual([DUBBED.ar.says.section, ...DUBBED.ar.says.heads.slice(1, 5)])
})

test('in a shared project a viewer reads it and takes its files', async ({ browser, baseURL }, info) => {
  test.setTimeout(120_000)
  const words = DUBBED.ar
  const server = new ShareStandIn(baseURL)
  const [owner, viewer] = [server.person('maya'), server.person('omar')]
  const id = await server.createProject(
    owner,
    projectSeed(
      { project: words.project, document: words.project, heading: words.sections[0], body: words.paragraphs.join('\n\n') },
      { project: 'project-vd14', document: 'doc-vd14' },
      sharedDubbedParts('ar'),
    ),
  )
  await server.share(id, owner, viewer, 'viewer')
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...STAND_IN_BROWSER })
  server.signIn(context, viewer)
  await server.attach(context)
  const page = await context.newPage()
  await noPicker(page)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toContainText(words.paragraphs[1])
  await dubbing(page)
  await expect(events(page)).toHaveCount(5)
  for (const [button, holds] of [['Download CSV', words.attested.line], ['Download DAPT', words.attested.line]] as const)
    expect(readFileSync(await saved(page, button, (name) => info.outputPath(name)), 'utf8')).toContain(holds)
  expect(readFileSync(await saved(page, 'Download Word', () => info.outputPath('viewer.docx'))).length).toBeGreaterThan(1000)
  await shot(page, 'ar-viewer')
  server.close()
  await context.close()
})

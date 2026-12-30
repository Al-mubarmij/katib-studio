/**
 * A QUOTE'S TRANSLATIONS, ON THE DESK (VD-6, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/a-translation-under-its-original.md`.
 *
 * The job: put a quote into another language, and have a person say the words are right. Read off the
 * screen, with an Arabic quote in English writing and an English one in Arabic writing, in the desk's
 * three engines:
 *
 *  · a language is added on the quote's link; its field has that language's direction; it is a draft
 *    until it is attested, with the name typed here or the account's, and the day; an edit makes it a
 *    draft again, and one Undo takes a run of typing back;
 *  · the quote card has the form and the drawing, original first; the hand-off has both, on the page
 *    and in the files;
 *  · the captions have the attested words, on the page and in the file, and never a draft's;
 *  · the original marked as edited makes it a draft; the mark off puts it away, and on brings it back;
 *  · it is there after a save and a reload, and in a project file; in a shared project an editor
 *    works on it, and a commenter and a viewer read it and have no act.
 *
 * The phone's checks are `phone-quote-translations.spec.ts`.
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { QUOTES, writeQuotesProject, type QuotesLanguage } from './exactQuotesSeed'
import { TRANSLATED, quoteOptions, shownDay, translatedParts } from './quoteTranslationsSeed'
import { caretBefore } from './readAloudEngine'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.VD6_SHOTS

async function shot(page: Page, name: string, area?: Locator): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(250)
  const path = `${SHOTS}/desk-${test.info().project.name}-${name}.png`
  if (area) await area.screenshot({ path })
  else await page.screenshot({ path })
}

/** The document's one source link; its id is another in a project added from a file. */
const linkCard = (page: Page) => page.getByRole('region', { name: 'Sources' }).locator('[data-passage-link-id]')
const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })
const tabKey = (page: Page) => (page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab')
const translation = (scope: Locator, language: string) => scope.getByRole('group', { name: new RegExp(`^${language} translation`) })
const field = (scope: Locator, language: string) => translation(scope, language).getByRole('textbox')
const attested = (scope: Locator, language: string) => translation(scope, language).getByRole('checkbox', { name: /^Attested/ })
const adding = (scope: Locator) => scope.getByRole('combobox', { name: /^Add a translation/ })
const yourName = (scope: Locator) => scope.getByRole('textbox', { name: 'Your name' })
/** The page's captions as one line of words: a caption breaks wherever its line is full,
 *  and has its number before it. */
const expectCaptions = (page: Page, has: string, hasNot: string) =>
  expect(async () => {
    const said = (await page.locator('.dl-view').innerText()).replace(/\s+\d+\s+/g, ' ').replace(/\s+/g, ' ')
    expect(said).toContain(has)
    expect(said).not.toContain(hasNot)
  }).toPass({ timeout: 5000 })
const plain = (text: string | null) => (text ?? '').replace(/[\u2066-\u2069]/g, '')

async function open(page: Page, language: QuotesLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: QUOTES[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}
async function menu(page: Page, name: string, item: RegExp): Promise<void> {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
const undo = (page: Page) => menu(page, 'Edit', /^Undo/)

async function start(page: Page, language: QuotesLanguage): Promise<void> {
  await writeQuotesProject(page, language, quoteOptions(language))
  await open(page, language)
}
async function save(page: Page): Promise<void> {
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.getByText(/Saved/).first()).toBeVisible()
}
/** On the link's card: the language added, its words typed, and attested by the name typed here. */
async function translate(page: Page, language: QuotesLanguage, { attest = true } = {}): Promise<void> {
  const words = TRANSLATED[language]
  const card = linkCard(page)
  await adding(card).selectOption(words.code)
  await field(card, words.language).fill(words.words)
  if (!attest) return
  await yourName(card).fill(words.name)
  await attested(card, words.language).click()
  await expect(translation(card, words.language)).toContainText(`Translation: ${words.name}`)
}
async function addCard(page: Page, language: QuotesLanguage): Promise<void> {
  await caretBefore(page, TRANSLATED[language].quote, true)
  await menu(page, 'Insert', /^Add quote card/)
}
async function deliverable(page: Page, name: string): Promise<void> {
  if ((await treeRow(page, name).count()) === 0) await treeRow(page, 'Deliverables').locator('.pt-twisty-hit').click()
  await treeRow(page, name).click()
}
async function saved(page: Page, press: () => Promise<void>, path: string): Promise<string> {
  const download = page.waitForEvent('download')
  await press()
  await (await download).saveAs(path)
  return readFileSync(path, 'utf8')
}

test.use({ viewport: { width: 1440, height: 900 } })

for (const language of ['en', 'ar'] as const) {
  const words = TRANSLATED[language]

  test.describe(`a quote's translations, desk, ${language === 'en' ? 'an Arabic quote in English writing' : 'an English quote in Arabic writing'}`, () => {
    test('a draft, attested by a name typed here, and a draft again after an edit; one Undo a run of typing', async ({ page }) => {
      await start(page, language)
      const card = linkCard(page)
      await expect(card.getByRole('textbox')).toHaveCount(0)
      await adding(card).selectOption(words.code)
      const box = field(card, words.language)
      await expect(box).toBeFocused()
      await expect(box).toHaveAttribute('dir', words.dir)
      await expect(box).toHaveAttribute('lang', words.code)
      await expect(translation(card, words.language)).toContainText('Draft')
      await expect(attested(card, words.language)).toBeDisabled()
      await page.keyboard.insertText(words.draft)
      await expect(box).toHaveValue(words.draft)
      // A name first: the studio has none for someone who is not signed in.
      await expect(attested(card, words.language)).toBeDisabled()
      await yourName(card).fill(words.name)
      await expect(attested(card, words.language)).toBeEnabled()
      await expect(attested(card, words.language)).not.toBeChecked()
      await attested(card, words.language).click()
      await expect(attested(card, words.language)).toBeChecked()
      const line = `Translation: ${words.name}, ${await shownDay(page)}`
      await expect(translation(card, words.language)).toContainText(line)
      await expect(translation(card, words.language)).not.toContainText('Draft')
      await card.scrollIntoViewIfNeeded()
      await shot(page, `${language}-inspector`)

      await box.focus()
      await page.keyboard.press('ControlOrMeta+ArrowDown')
      await page.waitForTimeout(100)
      for (const letter of words.words.slice(words.draft.length)) await page.keyboard.insertText(letter)
      await expect(box).toHaveValue(words.words)
      await expect(attested(card, words.language)).not.toBeChecked()
      await expect(translation(card, words.language)).toContainText('Draft')
      await expect(translation(card, words.language)).not.toContainText(words.name)

      await undo(page)
      await expect(box).toHaveValue(words.draft)
      await expect(translation(card, words.language)).toContainText(line)
      await undo(page)
      await expect(translation(card, words.language)).toContainText('Draft')
      await expect(box).toHaveValue(words.draft)
    })

    test('two languages, one removed; saved, reloaded, and in a project file', async ({ page, browser, baseURL }, info) => {
      await page.addInitScript(() => {
        delete (window as unknown as Record<string, unknown>).showSaveFilePicker
      })
      await start(page, language)
      await translate(page, language)
      const card = linkCard(page)
      await adding(card).selectOption(words.other.code)
      await field(card, words.other.language).fill(words.other.words)
      await adding(card).selectOption('de')
      await translation(card, 'German').getByRole('button', { name: /^Remove/ }).click()
      await expect(translation(card, 'German')).toHaveCount(0)
      await expect(adding(card)).toBeFocused()
      await expect(adding(card).locator('option')).not.toContainText([words.language, words.other.language])
      await save(page)
      await reloadInLibrary(page)
      await open(page, language)
      const held = async (where: Page) => {
        const there = linkCard(where)
        await expect(field(there, words.language)).toHaveValue(words.words)
        await expect(attested(there, words.language)).toBeChecked()
        await expect(translation(there, words.language)).toContainText(`Translation: ${words.name}, ${await shownDay(where)}`)
        await expect(field(there, words.other.language)).toHaveValue(words.other.words)
        await expect(translation(there, words.other.language)).toContainText('Draft')
        await expect(there.getByRole('group')).toHaveCount(2)
      }
      await held(page)
      // The name typed is kept on this device.
      await expect(yourName(linkCard(page))).toHaveValue(words.name)

      const download = page.waitForEvent('download')
      await menu(page, 'File', /Download a copy/)
      const file = info.outputPath('project.ktb')
      await (await download).saveAs(file)
      const elsewhere = await browser.newContext({ baseURL: baseURL!, viewport: { width: 1440, height: 900 } })
      const fresh = await elsewhere.newPage()
      await fresh.addInitScript(() => {
        delete (window as unknown as Record<string, unknown>).showOpenFilePicker
      })
      await openLibrary(fresh)
      await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
      const input = fresh.locator('input[type="file"][accept=".ktb"]')
      await input.waitFor({ state: 'attached' })
      await input.setInputFiles(file)
      await expect(fresh.getByText(/Imported 2 documents/)).toBeVisible()
      await open(fresh, language)
      await held(fresh)
      await elsewhere.close()
    })

    test('the original marked as edited makes it a draft and Restore attests it again; Exact quote off puts it away and on brings it back', async ({ page }) => {
      await start(page, language)
      await translate(page, language)
      const card = linkCard(page)
      const last = words.quote.slice(-3)
      await caretBefore(page, last)
      await page.keyboard.insertText(language === 'en' ? 'ن' : 'x')
      await expect(card.locator('ins')).toHaveCount(1)
      // A quote that drifted is Findings' to say; the words that were attested are still those.
      await expect(attested(card, words.language)).toBeChecked()
      await card.getByRole('button', { name: /^Mark as edited/ }).click()
      await expect(attested(card, words.language)).not.toBeChecked()
      await expect(field(card, words.language)).toHaveValue(words.words)
      await card.getByRole('button', { name: /^Restore the source’s words/ }).click()
      await expect(attested(card, words.language)).toBeChecked()

      const mark = card.getByRole('checkbox', { name: /^Exact quote/ })
      await mark.click()
      await expect(translation(card, words.language)).toHaveCount(0)
      await expect(adding(card)).toHaveCount(0)
      await mark.click()
      await expect(field(card, words.language)).toHaveValue(words.words)
      await expect(attested(card, words.language)).toBeChecked()
    })

    test('the quote card: the form, and the drawing with the original first and who attested it', async ({ page }) => {
      await start(page, language)
      await translate(page, language, { attest: false })
      await addCard(page, language)
      await deliverable(page, 'Quote cards')
      await page.getByRole('button', { name: 'Pull the source’s exact words' }).click()
      const form = page.locator('.dl-quote-edit').first()
      const drawing = page.locator('.dl-frame__card-text')
      await expect(field(form, words.language)).toHaveValue(words.words)
      await expect(drawing).toContainText(words.words)
      await expect(drawing).not.toContainText('Translation:')
      await yourName(form).fill(words.name)
      await attested(form, words.language).click()
      await expect(drawing).toContainText(`Translation: ${words.name}, ${await shownDay(page)}`)
      const lines = await drawing.innerText()
      expect(lines.indexOf(words.quote)).toBeLessThan(lines.indexOf(words.words))
      const own = drawing.locator(`[lang="${words.code}"]`).first()
      await expect(own).toHaveText(`“${words.words}”`)
      expect(await own.evaluate((element) => getComputedStyle(element).direction)).toBe(words.dir)
      const drawn = await drawing.evaluate((element) => {
        const stage = element.closest('.dl-frame__stage')!.getBoundingClientRect()
        const box = element.getBoundingClientRect()
        return box.top >= stage.top && box.bottom <= stage.bottom
      })
      await shot(page, `${language}-card`)
      expect(drawn).toBe(true)
      await page.getByRole('menuitem', { name: 'View', exact: true }).click()
      await page.getByRole('menu', { name: 'View' }).getByRole('menuitemcheckbox', { name: 'Preview', exact: true }).click()
      await page.getByRole('slider', { name: 'Seek through the preview' }).fill('1')
      const over = page.getByTestId('pv-quote-card').first()
      await expect(over).toContainText(words.words)
      await expect(over.locator(`[lang="${words.code}"]`).first()).toBeInViewport({ ratio: 1 })
      await shot(page, `${language}-preview`)
    })

    test('the hand-off has both, on the page and in the files; the captions have the attested words and never a draft’s', async ({ page }, info) => {
      await page.addInitScript(() => {
        delete (window as unknown as Record<string, unknown>).showSaveFilePicker
      })
      await start(page, language)
      await translate(page, language, { attest: false })
      await deliverable(page, 'Captions')
      await expectCaptions(page, words.quote, words.words)

      // On no card, the quote and its translation stand in their section.
      await deliverable(page, 'Editor handoff')
      const cue = page.locator('.dl-handoff__cue')
      await expect(cue).toHaveText(`“${words.quote}” “${words.words}” Draft`)
      await treeRow(page, QUOTES[language].project).first().click()
      await yourName(linkCard(page)).fill(words.name)
      await attested(linkCard(page), words.language).click()
      await deliverable(page, 'Captions')
      await expectCaptions(page, words.words, words.quote)
      await shot(page, `${language}-captions`)
      const file = plain(await saved(page, () => page.locator('.dl-view').getByRole('button', { name: /Download/ }).first().click(), info.outputPath('captions.txt'))).replace(/\s+/g, ' ')
      expect(file).toContain(words.words)
      expect(file).not.toContain(words.quote)

      await treeRow(page, QUOTES[language].project).first().click()
      await addCard(page, language)
      await deliverable(page, 'Quote cards')
      await page.getByRole('button', { name: 'Pull the source’s exact words' }).click()
      const list = plain(await saved(page, () => page.locator('.dl-view').getByRole('button', { name: /Download/ }).first().click(), info.outputPath('cards.txt')))
      // The file is in its project's own language, its date with it (ADR 0243 §2).
      const day = (locale: string) => new Date().toLocaleDateString(locale, { calendar: 'gregory', day: 'numeric', month: 'long', year: 'numeric' })
      const line = language === 'en' ? `Translation: ${words.name}, ${day('en-GB')}` : `الترجمة: ${words.name}، ${day('ar-u-nu-arab')}`
      // Each in the marks of its own language.
      expect(list).toContain(language === 'en' ? `«${words.quote}»\n   “${words.words}”\n   ${line}` : `“${words.quote}”\n   «${words.words}»\n   ${line}`)
      await deliverable(page, 'Editor handoff')
      await expect(cue).toHaveCount(2)
      await expect(cue.last()).toHaveText(`“${words.words}” Translation: ${words.name}, ${await shownDay(page)}`)
      await expect(cue.last().locator(`bdi[lang="${words.code}"]`).first()).toHaveAttribute('dir', words.dir)
      // The line reads as the line of the card above it does, whichever language comes first in it, and both stand
      // on the side of their section's title (ADR 0243 point 8).
      const from = (line: Locator) => line.evaluate((element, side) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        return [getComputedStyle(element).direction, Math.abs(Math.round(range.getBoundingClientRect()[side] - element.getBoundingClientRect()[side]))]
      }, language === 'ar' ? ('right' as const) : ('left' as const))
      expect(await from(cue.last())).toEqual(['ltr', 0])
      expect(await from(cue.first())).toEqual(['ltr', 0])
      await shot(page, `${language}-handoff`)
    })

    test('a language’s own captions, and its page beside the paragraph', async ({ page }) => {
      await start(page, language)
      await translate(page, language)
      await deliverable(page, 'Translations')
      await page.getByRole('combobox', { name: 'Add a language' }).selectOption(words.code)
      await deliverable(page, 'Captions')
      const view = page.locator('.dl-view')
      await view.locator('select').first().selectOption({ label: words.language })
      await expectCaptions(page, words.words, words.quote)
      await deliverable(page, 'Translations')
      await expect(view.getByText('attested:')).toHaveCount(0)
      const own = language === 'en' ? 'Something else was written here' : 'كتبنا هنا كلامًا آخر'
      await view.locator('textarea.dl-tr-field').first().fill(own)
      await expect(view.locator('.dl-tr-dnt')).toHaveText(`attested: ${words.words}`)
      await shot(page, `${language}-translations`)
      await view.locator('textarea.dl-tr-field').first().fill(`${own}: ${words.quote}`)
      await expect(view.getByText('attested:')).toHaveCount(0)
      await deliverable(page, 'Captions')
      await view.locator('select').first().selectOption({ label: words.language })
      await expectCaptions(page, words.words, words.quote)
    })

    test('from the keyboard alone', async ({ page }) => {
      await start(page, language)
      await translate(page, language, { attest: false })
      const card = linkCard(page)
      await yourName(card).fill(words.name)
      await field(card, words.language).focus()
      await page.keyboard.press(tabKey(page))
      await expect(attested(card, words.language)).toBeFocused()
      await page.keyboard.press('Space')
      await expect(attested(card, words.language)).toBeChecked()
      await page.keyboard.press(tabKey(page))
      await expect(translation(card, words.language).getByRole('button', { name: /^Remove/ })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(translation(card, words.language)).toHaveCount(0)
      await expect(adding(card)).toBeFocused()
    })

    test('a shared project: an editor attests in their own name, and a commenter and a viewer read it, its acts greyed', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const server = new ShareStandIn(baseURL)
      const [owner, editor, commenter, viewer] = ['maya', 'nour', 'lina', 'omar'].map((name) => server.person(name)) as [StandInPerson, StandInPerson, StandInPerson, StandInPerson]
      const parts = translatedParts(language, 's1')
      const id = await server.createProject(
        owner,
        projectSeed({ project: parts.title, document: parts.title, heading: QUOTES[language].section, body: parts.sections[0]!.body }, { project: 'project-vd6', document: 'doc-vd6' }, { materials: parts.materials, passageLinks: parts.passageLinks }),
      )
      await server.share(id, owner, editor, 'editor')
      await server.share(id, owner, commenter, 'commenter')
      await server.share(id, owner, viewer, 'viewer')
      const desk = async (person: StandInPerson): Promise<Page> => {
        const context = await browser.newContext({ viewport: { width: 1680, height: 960 }, ...STAND_IN_BROWSER })
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        await page.goto(`/?project=${id}`)
        await expect(page.locator('.ProseMirror').first()).toContainText(words.quote)
        return page
      }
      const [theirs, asking, watching] = [await desk(editor), await desk(commenter), await desk(viewer)]
      for (const [page, role] of [[asking, 'commenter'], [watching, 'viewer']] as const) {
        const there = translation(linkCard(page), words.language)
        await expect(there).toContainText(words.words)
        await expect(there).toContainText(`Translation: ${words.name}`)
        await expectGreyed(linkCard(page).getByRole('checkbox'), role)
        await expectGreyed(linkCard(page).getByRole('textbox'), role)
        await expectGreyed(adding(linkCard(page)), role)
        await expectGreyed(there.getByRole('button'), role)
      }
      await linkCard(watching).scrollIntoViewIfNeeded()
      await shot(watching, `${language}-viewer`)

      const card = linkCard(theirs)
      await field(card, words.language).fill(words.draft)
      await expect(translation(card, words.language)).toContainText('Draft')
      await expect(translation(linkCard(watching), words.language)).toContainText('Draft')
      await expect(translation(linkCard(watching), words.language)).not.toContainText(words.name)
      // Signed in, the name is the account's, and nothing is asked.
      await expect(yourName(card)).toHaveCount(0)
      await attested(card, words.language).click()
      const line = `Translation: ${editor.name}, ${await shownDay(theirs)}`
      await expect(translation(card, words.language)).toContainText(line)
      for (const page of [asking, watching]) {
        await expect(translation(linkCard(page), words.language)).toContainText(words.draft)
        await expect(translation(linkCard(page), words.language)).toContainText(line)
      }
      server.close()
      for (const page of [theirs, asking, watching]) await page.context().close()
    })
  })
}

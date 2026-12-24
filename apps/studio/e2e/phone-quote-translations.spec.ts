/**
 * A QUOTE'S TRANSLATIONS, ON A PHONE (VD-6, ADR 0257; ADR 0247). The record is
 * `reference/patterns/a-translation-under-its-original.md`; the desk's checks are
 * `quoteTranslations.spec.ts`; the project is `quoteTranslationsSeed.ts`.
 *
 *  · the link's page in Properties: a language from a searched list, its field in its own direction,
 *    Draft until Attested, each a full target, nothing scrolling sideways;
 *  · the quote card's own page has the same form, and the drawing both languages;
 *  · the captions and the hand-off have the attested words; a viewer reads them, their acts greyed.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { QUOTES, writeQuotesProject, type QuotesLanguage } from './exactQuotesSeed'
import { TRANSLATED, quoteOptions, shownDay, translatedParts } from './quoteTranslationsSeed'
import { openDocumentMore, tapWords, writing } from './phoneDocument'
import { PHONE_SIZES, currentDocumentRow, expectNoSidewaysScroll, expectRows, openDeliverable, openProjectByTouch, rows } from './phoneHelpers'
import { withKeyboard } from './onScreenKeyboard'
import { caretBefore } from './readAloudEngine'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const SHOTS = process.env.VD6_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const properties = (page: Page) => page.locator('.phone-properties')
const line = (scope: Locator, text: string | RegExp) => scope.locator('.phone-item').filter({ hasText: text })
const translation = (page: Page, language: string) => page.getByRole('group', { name: `${language} translation`, exact: true })
const attested = (page: Page, language: string) => translation(page, language).getByRole('switch', { name: /^Attested/ })
const blur = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())

async function start(page: Page, language: QuotesLanguage): Promise<void> {
  await writeQuotesProject(page, language, quoteOptions(language))
  await openProjectByTouch(page, QUOTES[language].project)
  await expect(writing(page)).toContainText(TRANSLATED[language].quote)
}
/** The page of the quote's link, in Properties. */
async function openLink(page: Page): Promise<Locator> {
  await tapWords(page.locator('.ProseMirror .pc-para').first())
  await page.waitForTimeout(200)
  await blur(page)
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
  const sheet = properties(page)
  await expect(sheet).toBeVisible()
  await page.waitForTimeout(400)
  await sheet.getByRole('button', { name: 'Drag handle' }).tap()
  await page.waitForTimeout(400)
  const link = line(sheet, 'Manuscript attached').first()
  await link.scrollIntoViewIfNeeded()
  await link.getByRole('button').tap()
  await expect(line(sheet, /^Manuscript/)).toBeVisible()
  await page.waitForTimeout(400)
  return sheet
}
/** Add a translation: the languages, searched, and the one chosen. */
async function addLanguage(page: Page, language: string): Promise<void> {
  await page.getByRole('button', { name: 'Add a translation', exact: true }).tap()
  await expect(page.getByRole('heading', { name: 'Add a translation' })).toBeVisible()
  await page.getByRole('searchbox', { name: 'Search languages' }).fill(language.slice(0, 4))
  await page.getByRole('button', { name: language, exact: true }).tap()
  await expect(translation(page, language)).toBeVisible()
}

for (const size of PHONE_SIZES) {
  for (const language of ['en', 'ar'] as const) {
    const words = TRANSLATED[language]

    test.describe(`a quote's translations at ${size.width}×${size.height}, ${language === 'en' ? 'an Arabic quote in English writing' : 'an English quote in Arabic writing'}`, () => {
      test.use({ viewport: size })

      test('on the link’s page: a language, its words, attested, and a draft again after an edit', async ({ page }) => {
        await start(page, language)
        const sheet = await openLink(page)
        await addLanguage(page, words.language)
        const field = translation(page, words.language).getByRole('textbox', { name: words.language })
        await expect(field).toHaveAttribute('dir', words.dir)
        await expect(field).toHaveAttribute('lang', words.code)
        await expect(translation(page, words.language)).toContainText('Draft')
        await expect(attested(page, words.language)).toBeDisabled()
        await field.fill(words.words)
        await page.getByRole('textbox', { name: 'Your name' }).fill(words.name)
        await blur(page)
        await attested(page, words.language).tap()
        await expect(attested(page, words.language)).toBeChecked()
        await expect(translation(page, words.language)).toContainText(`Translation: ${words.name}, ${await shownDay(page)}`)
        await translation(page, words.language).scrollIntoViewIfNeeded()
        await expectRows(translation(page, words.language).locator('.phone-item'), 44)
        await expectNoSidewaysScroll(page, 'a quote’s translation')
        await shot(page, `${language}-link`)
        await field.fill(words.draft)
        await expect(attested(page, words.language)).not.toBeChecked()
        await expect(translation(page, words.language)).toContainText('Draft')
        await blur(page)
        await translation(page, words.language).getByRole('button', { name: `Remove ${words.language} translation` }).tap()
        await expect(translation(page, words.language)).toHaveCount(0)
        await expect(sheet.getByRole('button', { name: 'Add a translation', exact: true })).toBeVisible()
      })

      test('on the quote card’s page, with the drawing; then the captions and the hand-off', async ({ page }) => {
        await withKeyboard(page)
        await start(page, language)
        await caretBefore(page, words.quote, true)
        await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
        await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: 'Add quote card' }).tap()
        await blur(page)
        await page.locator('.phone-document-bar').getByRole('button', { name: /^Back to/ }).tap()
        await openDeliverable(page, 'Quote cards')
        await rows(page).first().getByRole('button').first().tap()
        await page.getByRole('button', { name: /^Pull the source/ }).tap()
        await addLanguage(page, words.language)
        await translation(page, words.language).getByRole('textbox', { name: words.language }).fill(words.words)
        const drawing = page.locator('.dl-frame__card-text')
        await expect(drawing).toContainText(words.words)
        await page.getByRole('textbox', { name: 'Your name' }).fill(words.name)
        await blur(page)
        await attested(page, words.language).tap()
        await expect(drawing).toContainText(`Translation: ${words.name}, ${await shownDay(page)}`)
        await expectNoSidewaysScroll(page, 'a quote card with its translation')
        await translation(page, words.language).scrollIntoViewIfNeeded()
        await expectRows(translation(page, words.language).locator('.phone-item'), 44)
        await shot(page, `${language}-card-form`)
        await drawing.scrollIntoViewIfNeeded()
        const inside = await drawing.evaluate((element) => {
          const stage = element.closest('.dl-frame__stage')!.getBoundingClientRect()
          const box = element.getBoundingClientRect()
          return [box.top - stage.top, stage.bottom - box.bottom, box.left - stage.left, stage.right - box.right].every((room) => room >= 0)
        })
        await shot(page, `${language}-card`)
        expect(inside).toBe(true)
        await page.getByRole('button', { name: /^Back to/ }).last().tap()
        await page.getByRole('button', { name: /^Back to/ }).last().tap()
        await rows(page).filter({ hasText: 'Captions' }).first().locator('.phone-item__main').tap()
        await expect(page.locator('.phone-instrument')).toContainText(words.words.slice(0, 12))
        await expect(page.locator('.phone-instrument')).not.toContainText(words.quote.slice(0, 12))
        await page.getByRole('button', { name: /^Back to/ }).last().tap()
        await rows(page).filter({ hasText: 'Editor handoff' }).first().locator('.phone-item__main').tap()
        const cue = page.locator('.dl-handoff__cue').last()
        await expect(cue).toHaveText(`“${words.words}” Translation: ${words.name}, ${await shownDay(page)}`)
        await cue.scrollIntoViewIfNeeded()
        await expectNoSidewaysScroll(page, 'the hand-off')
        await shot(page, `${language}-handoff`)
      })
    })
  }
}

for (const language of ['en', 'ar'] as const) {
  const words = TRANSLATED[language]
  test(`a viewer reads the translation, its acts greyed, ${language}`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [owner, viewer] = [server.person('maya'), server.person('omar')]
    const parts = translatedParts(language, 's1')
    const id = await server.createProject(owner, projectSeed({ project: parts.title, document: parts.title, heading: QUOTES[language].section, body: parts.sections[0]!.body }, { project: 'project-vd6p', document: 'doc-vd6p' }, { materials: parts.materials, passageLinks: parts.passageLinks }))
    await server.share(id, owner, viewer, 'viewer')
    const context = await browser.newContext({ ...test.info().project.use, ...STAND_IN_BROWSER })
    server.signIn(context, viewer)
    await server.attach(context)
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await currentDocumentRow(page).tap()
    await expect(writing(page)).toContainText(words.quote)
    const sheet = await openLink(page)
    const row = translation(page, words.language)
    await expect(row.getByRole('textbox')).toHaveValue(words.words)
    await expect(row).toContainText(`Translation: ${words.name}`)
    await expectGreyed(row.getByRole('textbox'))
    await expectGreyed(sheet.getByRole('switch'))
    await expectGreyed(sheet.getByRole('button', { name: 'Add a translation' }))
    await row.scrollIntoViewIfNeeded()
    await expectNoSidewaysScroll(page, 'a viewer’s link')
    await shot(page, `${language}-viewer`)
    server.close()
    await context.close()
  })
}

/**
 * EXACT QUOTES, ON A PHONE (VD-5, ADR 0257; ADR 0247). The record is
 * `reference/patterns/an-exact-quote-against-its-source.md`; the desk's checks are
 * `exactQuotes.spec.ts`; the project is `exactQuotesSeed.ts`.
 *
 *  · Review writing's sheet has the finding; tapped, it stands at the page's foot with what differs,
 *    Restore the source's words and Mark as edited, each a full target, and nothing scrolls sideways;
 *  · the link's page in Properties has the mark, the difference and the same acts;
 *  · Find options has Include quotes, and Replace all leaves the quote without it;
 *  · the prompter's Hide diacritics keeps the quote's; a quote card says when its words changed;
 *  · words put in from a material are an exact quote; a viewer's acts are greyed.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { CHANGED, EDITED, QUOTES, RESTORE, firstParagraph, paragraphText, quotedDocument, writeQuotesProject, type QuotesLanguage } from './exactQuotesSeed'
import { openDocumentMore, tapWords, writing } from './phoneDocument'
import { PHONE_SIZES, currentDocumentRow, expectNoSidewaysScroll, expectRows, expectTargets, isMacDevice, openDeliverable, openProjectByTouch, rows, selectWordsIn } from './phoneHelpers'
import { withKeyboard } from './onScreenKeyboard'
import { caretBefore } from './readAloudEngine'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary } from './library'

const SHOTS = process.env.VD5_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const LETTER = { en: 'x', ar: 'ن' } as const
const slipped = (language: QuotesLanguage, text: string) => {
  const { word } = QUOTES[language]
  return text.replace(word, word[0] + LETTER[language] + word.slice(1))
}
async function slip(page: Page, language: QuotesLanguage): Promise<void> {
  await caretBefore(page, QUOTES[language].word.slice(1))
  await page.keyboard.insertText(LETTER[language])
  await expect.poll(() => paragraphText(page)).toBe(slipped(language, firstParagraph(language)))
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await page.waitForTimeout(300)
}

/** Every line of the words stands at the edge its language starts from. */
async function expectSetFrom(element: Locator, language: QuotesLanguage): Promise<void> {
  const gaps = await element.evaluate((node, side) => {
    const box = node.getBoundingClientRect()
    const style = getComputedStyle(node)
    const range = document.createRange()
    range.selectNodeContents(node)
    const lines = new Map<number, number>()
    for (const rect of range.getClientRects()) {
      if (rect.width === 0) continue
      const gap = side === 'ar' ? box.right - parseFloat(style.paddingRight) - rect.right : rect.left - box.left - parseFloat(style.paddingLeft)
      const middle = Math.round((rect.top + rect.height / 2 - box.top) / 10)
      lines.set(middle, Math.min(gap, lines.get(middle) ?? Infinity))
    }
    return [...lines.values()]
  }, language)
  expect(gaps.length).toBeGreaterThan(0)
  for (const gap of gaps) expect(Math.abs(gap)).toBeLessThan(6)
}

const review = (page: Page) => page.locator('.phone-review')
const findingBar = (page: Page) => page.locator('.phone-finding-bar')
const properties = (page: Page) => page.locator('.phone-properties')
const line = (scope: Locator, text: string | RegExp) => scope.locator('.phone-item').filter({ hasText: text })

async function openFrom(page: Page, item: string, sheet: Locator): Promise<void> {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: item, exact: true }).tap()
  await expect(sheet).toBeVisible()
  await page.waitForTimeout(400)
}
async function start(page: Page, language: QuotesLanguage, options?: { exact?: boolean }): Promise<void> {
  await writeQuotesProject(page, language, options)
  await openProjectByTouch(page, QUOTES[language].project)
  await expect(writing(page)).toContainText(QUOTES[language].quote)
}
async function undo(page: Page): Promise<void> {
  await tapWords(page.locator('.ProseMirror .pc-para').first())
  await page.keyboard.press((await isMacDevice(page)) ? 'Meta+z' : 'Control+z')
}
/** The first exact-quote finding, at the page's foot. */
async function openFinding(page: Page): Promise<void> {
  await openFrom(page, 'Review writing', review(page))
  await line(review(page), /^Exact quotes/).tap()
  await line(review(page), QUOTES.en.section).or(line(review(page), QUOTES.ar.section)).first().tap()
  await expect(findingBar(page)).toBeVisible()
}
/** The page of the exact quote's link, in Properties. */
async function openLink(page: Page): Promise<Locator> {
  await tapWords(page.locator('.ProseMirror .pc-para').first())
  await page.waitForTimeout(200)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await openFrom(page, 'Properties', properties(page))
  const sheet = properties(page)
  await sheet.getByRole('button', { name: 'Drag handle' }).tap()
  await page.waitForTimeout(400)
  const link = line(sheet, 'Manuscript attached').first()
  await link.scrollIntoViewIfNeeded()
  await link.getByRole('button').tap()
  await expect(line(sheet, /^Manuscript/)).toBeVisible()
  await page.waitForTimeout(400)
  return sheet
}

for (const size of PHONE_SIZES) {
  for (const language of ['en', 'ar'] as const) {
    const words = QUOTES[language]

    test.describe(`exact quotes at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      test.use({ viewport: size })

      test('the finding at the page’s foot: what differs, Restore, one Undo; then Mark as edited', async ({ page }) => {
        await start(page, language)
        await slip(page, language)
        await openFinding(page)
        await expect(findingBar(page)).toContainText(CHANGED)
        await expect(findingBar(page).locator('del')).toHaveText(words.word)
        await expect(findingBar(page).locator('ins')).toHaveText(slipped(language, words.word))
        await expectSetFrom(findingBar(page).locator('.phone-finding-bar__message').filter({ has: page.locator('del') }), language)
        await expect(findingBar(page).getByRole('button', { name: 'Ignore' })).toHaveCount(0)
        await expectTargets(findingBar(page))
        await expectNoSidewaysScroll(page, 'a changed quote at the page’s foot')
        for (const name of [RESTORE, EDITED]) {
          const box = (await findingBar(page).getByRole('button', { name, exact: true }).boundingBox())!
          expect(box.x).toBeGreaterThanOrEqual(0)
          expect(box.x + box.width).toBeLessThanOrEqual(size.width)
          expect(box.height).toBeLessThan(60)
        }
        await shot(page, `${language}-bar`)
        await findingBar(page).getByRole('button', { name: RESTORE, exact: true }).tap()
        await expect.poll(() => paragraphText(page)).toBe(firstParagraph(language))
        await expect(findingBar(page)).toHaveCount(0)
        await expect(line(review(page), /^Exact quotes/)).toHaveCount(0)
        await review(page).getByRole('button', { name: 'Hide shelf' }).tap()
        await undo(page)
        await expect.poll(() => paragraphText(page)).toBe(slipped(language, firstParagraph(language)))
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await openFinding(page)
        await findingBar(page).getByRole('button', { name: EDITED, exact: true }).tap()
        await expect(findingBar(page)).toHaveCount(0)
        await expect(line(review(page), /^Exact quotes/)).toHaveCount(0)
        // A phone saves by itself; the answer is there after a reload.
        await page.waitForTimeout(3_000)
        await openLibrary(page)
        await openProjectByTouch(page, words.project)
        await openFrom(page, 'Review writing', review(page))
        await expect(line(review(page), /^All/).first()).toBeVisible()
        await expect(line(review(page), /^Exact quotes/)).toHaveCount(0)
        expect(await paragraphText(page)).toBe(slipped(language, firstParagraph(language)))
      })

      test('the link’s page: the mark, the difference and the acts', async ({ page }) => {
        await start(page, language)
        await slip(page, language)
        const sheet = await openLink(page)
        const mark = sheet.getByRole('switch', { name: 'Exact quote' })
        await expect(mark).toBeChecked()
        await expect(line(sheet, /^Manuscript/).locator('del')).toHaveText(words.word)
        for (const row of [/^Source/, /^Manuscript/]) await expectSetFrom(line(sheet, row).locator('.phone-item__line2'), language)
        await expectRows(sheet.locator('.phone-item'))
        await expectNoSidewaysScroll(page, 'the link’s page')
        await shot(page, `${language}-link`)
        await mark.tap()
        await expect(mark).not.toBeChecked()
        await expect(line(sheet, RESTORE)).toHaveCount(0)
        await mark.tap()
        await line(sheet, RESTORE).getByRole('button').tap()
        await expect.poll(() => paragraphText(page)).toBe(firstParagraph(language))
        await expect(line(sheet, RESTORE)).toHaveCount(0)
        await expect(line(sheet, EDITED)).toHaveCount(0)
      })

      test('Replace all leaves the quote until Include quotes is on', async ({ page }) => {
        await withKeyboard(page)
        await start(page, language)
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Find and replace' }).tap()
        const bar = page.locator('.ed-find--phone')
        await bar.getByRole('searchbox', { name: 'Find in document' }).fill(words.find)
        const option = async (name: string) => {
          await bar.getByRole('button', { name: 'Find options' }).tap()
          await page.getByRole('menu', { name: 'Find options' }).getByRole('menuitemcheckbox', { name }).tap()
        }
        await option('Show replace')
        await bar.getByRole('textbox', { name: 'Replace with' }).fill(words.replacement)
        await bar.getByRole('button', { name: 'Replace all' }).tap()
        const after = words.after.replace(words.find, words.replacement)
        await expect.poll(() => paragraphText(page)).toBe(words.before + words.quote + after)
        await expect(bar.getByRole('button', { name: 'Replace all' })).toBeDisabled()
        await expectNoSidewaysScroll(page, 'Find with Replace')
        await option('Include quotes')
        await bar.getByRole('button', { name: 'Find options' }).tap()
        await expect(page.getByRole('menuitemcheckbox', { name: 'Include quotes' })).toBeChecked()
        await shot(page, `${language}-find-options`)
        // Every row of the menu stands over the Find row, not under it.
        for (const name of ['Match case', 'Show replace', 'Include quotes']) {
          const item = page.getByRole('menuitemcheckbox', { name })
          expect(await item.evaluate((element) => {
            const box = element.getBoundingClientRect()
            return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
          })).toBe(true)
        }
        await page.locator('.phone-sheet').getByRole('button', { name: 'Close menu' }).tap()
        await bar.getByRole('button', { name: 'Replace all' }).tap()
        const quote = words.quote.replace(language === 'en' ? words.find : 'الجـداول', words.replacement)
        await expect.poll(() => paragraphText(page)).toBe(words.before + quote + after)
      })
    })
  }
}

test.describe('the rest, on the phone’s own window', () => {
  for (const language of ['en', 'ar'] as const) {
    const words = QUOTES[language]

    test(`words put in from a material are an exact quote, ${language}`, async ({ page }) => {
      await start(page, language)
      const phrase = language === 'en' ? 'nobody told the office' : 'لا يخبر أحدًا'
      await tapWords(page.locator('.ProseMirror .pc-para').last())
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
      await page.locator('.phone-document-bar').getByRole('button', { name: /^Back to/ }).tap()
      await page.locator('.phone-project-screen .phone-item').filter({ hasText: 'Materials' }).locator('.phone-item__main').tap()
      await line(page.locator('.phone-materials'), words.material).locator('.phone-item__main').first().tap()
      await expect(page.locator('.phone-material .mr-page')).toBeVisible()
      await selectWordsIn(page, '.phone-material .mr-page', phrase)
      await page.getByRole('button', { name: 'Insert into the writing' }).tap()
      await expect(writing(page)).toContainText(phrase)
    })

    test(`a quote card says when its words changed, ${language}`, async ({ page }) => {
      await withKeyboard(page)
      await start(page, language)
      await caretBefore(page, words.quote, true)
      await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
      await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: 'Add quote card' }).tap()
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
      await page.locator('.phone-document-bar').getByRole('button', { name: /^Back to/ }).tap()
      await openDeliverable(page, 'Quote cards')
      await rows(page).first().getByRole('button').first().tap()
      const said = page.locator('.phone-passage__gone').filter({ hasText: CHANGED })
      const field = page.getByRole('textbox', { name: 'The quote' })
      await page.getByRole('button', { name: /^Pull the source/ }).tap()
      await expect(field).toHaveValue(words.quote)
      await expect(said).toHaveCount(0)
      await field.fill(slipped(language, words.quote))
      await expect(said.locator('del')).toHaveText(words.word)
      await expectSetFrom(said.locator('div').filter({ has: page.locator('del') }), language)
      await expectNoSidewaysScroll(page, 'a quote card')
      await said.scrollIntoViewIfNeeded()
      await shot(page, `${language}-card`)
    })

    test(`a viewer sees what differs, its acts greyed, ${language}`, async ({ browser, baseURL }) => {
      const server = new ShareStandIn(baseURL)
      const [owner, viewer] = [server.person('maya'), server.person('omar')]
      const parts = quotedDocument(language, 's1')
      const drifted = parts.sections[0]!.body.replace(words.quote, slipped(language, words.quote))
      const links = parts.passageLinks.slice(0, 1).map((link) => ({ ...link, manuscript: { ...link.manuscript, quote: slipped(language, words.quote), end: link.manuscript.end + 1 } }))
      const id = await server.createProject(owner, projectSeed({ project: words.project, document: words.project, heading: words.section, body: drifted }, { project: 'project-vd5p', document: 'doc-vd5p' }, { materials: parts.materials, passageLinks: links }))
      await server.share(id, owner, viewer, 'viewer')
      const context = await browser.newContext({ ...test.info().project.use, ...STAND_IN_BROWSER })
      server.signIn(context, viewer)
      await server.attach(context)
      const page = await context.newPage()
      await page.goto(`/?project=${id}`)
      await currentDocumentRow(page).tap()
      await expect(writing(page)).toContainText(slipped(language, words.quote))
      await openFinding(page)
      await expect(findingBar(page).locator('del')).toHaveText(words.word)
      await expectGreyed(findingBar(page).getByRole('button', { name: RESTORE }))
      await expectGreyed(findingBar(page).getByRole('button', { name: EDITED }))
      await shot(page, `${language}-viewer`)
      server.close()
      await context.close()
    })
  }

  test('Hide diacritics in the prompter keeps the quote’s', async ({ page }) => {
    await start(page, 'ar')
    const more = await openDocumentMore(page)
    let menu = more
    if ((await more.getByRole('menuitemcheckbox', { name: 'Teleprompter', exact: true }).count()) === 0) {
      await more.getByRole('menuitem', { name: 'View options', exact: true }).tap()
      menu = page.getByRole('menu', { name: 'View options' })
    }
    await menu.getByRole('menuitemcheckbox', { name: 'Teleprompter', exact: true }).tap()
    const stage = page.locator('.tp-scroll')
    await expect(stage).toContainText('مُبكّرًا')
    await page.getByRole('button', { name: 'Teleprompter settings' }).tap()
    await page.locator('button.phone-choice', { hasText: 'Diacritics' }).tap()
    await page.getByRole('group', { name: 'Diacritics' }).getByText('Hide', { exact: true }).tap()
    await expect(stage).toContainText('مبكرا')
    await expect(stage).not.toContainText('مُبكّرًا')
    await expect(stage).toContainText(QUOTES.ar.quote)
    // The quote's line stands above the sheet for the picture.
    await stage.locator('p', { hasText: 'التقرير' }).evaluate((line) => line.closest('.tp-scroll')!.scrollBy(0, line.getBoundingClientRect().top - 90))
    await shot(page, 'ar-prompter')
  })
})

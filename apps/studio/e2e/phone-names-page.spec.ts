/**
 * A NAME'S PLACES, ON A PHONE (VD-2, ADR 0257; ADR 0246, the checks first): the record of a name
 * in Names and terms (the phone design's §7.15) with its other spellings and every place the
 * project's documents write it. The records are `reference/patterns/a-names-own-page.md`,
 * `the-instruments-on-a-phone.md` and `the-navigation-stack.md`.
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium), in an English project
 * and an Arabic one: the places with their lines, Show more context, a spelling added and
 * removed, a place opening its document with those exact words marked and in view, and Back, the
 * bar's and the browser's, to the record with that place marked and in view. The desk's checks
 * are `namesPage.spec.ts`; the project is `namesPageSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { NAMES, writeNamesProject, type NamesLanguage } from './namesPageSeed'
import { documentBar } from './phoneDocument'
import { PHONE_SIZES, bar, expectBar, expectNoSidewaysScroll, expectTargets, openInstrument, openProjectByTouch, rows, toProjectScreen } from './phoneHelpers'

const SHOTS = process.env.VD2_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const places = (page: Page) => page.locator('.phone-terms__place')
const count = (page: Page) => page.locator('.phone-terms__count')
const marked = (page: Page) => page.locator('.ProseMirror .pc-find-current')

async function openRecord(page: Page, language: NamesLanguage, word: string = NAMES[language].word): Promise<void> {
  await writeNamesProject(page, language)
  await openProjectByTouch(page, NAMES[language].project)
  await toProjectScreen(page)
  await openInstrument(page, 'Names and terms')
  await rows(page).filter({ hasText: word }).locator('.phone-item__main').tap()
  await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText(word)
}

/** The text of the marked words' paragraph before them. */
const beforeMarked = (page: Page) =>
  marked(page)
    .first()
    .evaluate((element) => {
      const block = element.closest('.pc-heading-text, .pc-para')!
      const range = document.createRange()
      range.selectNodeContents(block)
      range.setEndBefore(element)
      return range.toString()
    })

/** Between the bar and the foot of the window. */
async function expectInView(page: Page, locator: Locator): Promise<void> {
  await expect
    .poll(async () => {
      const box = await locator.boundingBox()
      return box !== null && box.y >= 48 && box.y + box.height <= page.viewportSize()!.height
    })
    .toBe(true)
}

for (const size of PHONE_SIZES) {
  for (const language of ['en', 'ar'] as const) {
    const words = NAMES[language]

    test.describe(`a name's places at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      test.use({ viewport: size })

      test('the places with their lines, Show more context, and another spelling', async ({ page }) => {
        await openRecord(page, language)
        await expectBar(page, words.word, size)
        await expect(count(page)).toHaveText('4 places in 2 documents')
        await expect(places(page)).toHaveCount(4)
        await expect(page.locator('.phone-terms__place strong')).toHaveText([words.word, words.word, words.word, words.word])
        await expect(places(page).nth(1)).not.toContainText(words.tail)
        await shot(page, `${language}-record`)
        await expectNoSidewaysScroll(page, 'a name and its places')

        await page.getByRole('switch', { name: 'Show more context' }).tap()
        await expect(places(page).nth(1)).toContainText(words.first.paragraph)
        // The whole paragraph is on the screen, not cut at two lines.
        const line = places(page).nth(1).locator('.phone-item__line1')
        expect(await line.evaluate((element) => element.scrollHeight <= element.clientHeight + 1)).toBe(true)
        expect(await line.evaluate((element) => getComputedStyle(element).direction)).toBe(language === 'ar' ? 'rtl' : 'ltr')
        await places(page).nth(1).scrollIntoViewIfNeeded()
        await shot(page, `${language}-whole`)
        await expectNoSidewaysScroll(page, 'a name with whole paragraphs')
        await page.getByRole('switch', { name: 'Show more context' }).tap()
        await expect(places(page).nth(1)).not.toContainText(words.tail)

        await page.getByRole('button', { name: `Add a spelling of ${words.word}` }).tap()
        await page.locator('.ed-thread-input').fill(words.alias)
        await page.keyboard.press('Enter')
        await expect(count(page)).toHaveText('6 places in 2 documents')
        await expectTargets(page.locator('.phone-keywords'), 36)
        await shot(page, `${language}-spelling`)
        await page.getByRole('button', { name: `Remove the spelling ${words.alias}` }).tap()
        await expect(count(page)).toHaveText('4 places in 2 documents')
      })

      test('a place opens its document at those words; Back, the bar’s and the browser’s, returns to the record at that place', async ({ page }) => {
        await openRecord(page, language)

        // Further down the open document.
        await places(page).nth(2).locator('.phone-item__main').tap()
        await expect(marked(page)).toHaveText(words.word)
        expect((await beforeMarked(page)).endsWith(words.beforeSecond)).toBe(true)
        await expectInView(page, marked(page))
        await shot(page, `${language}-landed`)
        await documentBar(page).getByRole('button', { name: `Back to “${words.word}”` }).tap()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText(words.word)
        await expect(page.locator('.phone-terms__place.is-current')).toHaveCount(1)
        await expect(places(page).nth(2)).toHaveClass(/is-current/)
        await expectInView(page, places(page).nth(2))

        // The other document, and the browser's own Back.
        await places(page).nth(3).locator('.phone-item__main').tap()
        await expect(page.locator('.ProseMirror').first()).toContainText(words.second.body)
        await expect(marked(page)).toHaveText(words.word)
        expect(await beforeMarked(page)).toBe(words.beforeInSecond)
        await page.goBack()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText(words.word)
        await expect(places(page).nth(3)).toHaveClass(/is-current/)

        // Then up the stack as before: the list, the project.
        await bar(page).getByRole('button', { name: 'Back to Names and terms' }).tap()
        await expect(rows(page)).toHaveCount(2)
        await bar(page).getByRole('button', { name: `Back to “${words.project}”` }).tap()
        await expect(page.locator('.phone-project-screen')).toBeVisible()
        // A document opened from the project's own screen goes back there, not to a name.
        await page.locator('.phone-project-screen .phone-item.is-current .phone-item__main').tap()
        await expect(documentBar(page).getByRole('button', { name: `Back to “${words.project}”` })).toBeVisible()
        await expect(marked(page)).toHaveCount(0)
      })

      test('the word’s own title, and its Pronunciation list, each with Back to the record', async ({ page }) => {
        await openRecord(page, language)
        await places(page).nth(0).locator('.phone-item__main').tap()
        await expect(marked(page)).toHaveText(words.word)
        expect(await marked(page).evaluate((element) => element.closest('.pc-heading-text') !== null)).toBe(true)
        await documentBar(page).getByRole('button', { name: `Back to “${words.word}”` }).tap()

        const said = page.locator('.phone-item__main', { hasText: 'Pronunciation' })
        for (const goBack of [() => bar(page).getByRole('button', { name: `Back to “${words.word}”` }).tap(), () => page.goBack()]) {
          await said.tap()
          await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Pronunciation')
          await expect(rows(page).filter({ hasText: 'khar-TOOM' })).toHaveCount(1)
          await goBack()
          await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText(words.word)
        }
        await bar(page).getByRole('button', { name: 'Back to Names and terms' }).tap()
        await expect(rows(page)).toHaveCount(2)
      })

      test('a name in no document says so, with nothing to toggle', async ({ page }) => {
        await openRecord(page, language, words.absent)
        await expect(page.getByText(`“${words.absent}” is not in any document.`)).toBeVisible()
        await expect(places(page)).toHaveCount(0)
        await expect(page.getByRole('switch', { name: 'Show more context' })).toHaveCount(0)
        await expect(page.locator('.phone-item__main', { hasText: 'Pronunciation' })).toHaveCount(0)
        await shot(page, `${language}-none`)
      })
    })
  }
}

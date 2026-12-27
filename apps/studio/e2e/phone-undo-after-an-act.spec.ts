/**
 * UNDO AND REDO ACROSS AN ACT, ON A PHONE (ADR 0014, stage 3; ADR 0247; ADR 0246, the checks
 * first). The desk's checks, and the job, are `undoAfterAnAct.spec.ts`; the steps are
 * `undoSteps.ts`. Here Undo and Redo are the buttons of the bar over the keyboard, the acts are
 * reached by the phone's own routes, and the writing saves by itself.
 */
import { expect, test, type Page } from '@playwright/test'
import { documentBar, openDocumentMore, tapWords, writing } from './phoneDocument'
import { PHONE_SIZES, expectNoSidewaysScroll, openProjectByTouch, openProjectRow, toProjectScreen } from './phoneHelpers'
import { withKeyboard } from './onScreenKeyboard'
import { LANGUAGES, OPENING, PIECE, kept, phrase, start, thereAndBack, writePiece, type Hands, type PieceLanguage, type Step } from './undoSteps'

test.describe.configure({ timeout: 180_000 })

const bar = (page: Page) => page.locator('.pc-keyboard-bar')
const settled = (page: Page) => page.waitForTimeout(400)

const hands: Hands = {
  undo: (page) => bar(page).getByRole('button', { name: 'Undo', exact: true }).tap(),
  redo: (page) => bar(page).getByRole('button', { name: 'Redo', exact: true }).tap(),
  // A save comes two seconds after the last change, and later on a busy machine: 4 of 5 seconds, once.
  saved: (page, words) => expect.poll(() => kept(page), { timeout: 20_000 }).toEqual(words),
}

async function open(page: Page, language: PieceLanguage): Promise<void> {
  await withKeyboard(page)
  await writePiece(page, language)
  await openProjectByTouch(page, PIECE[language].project)
  await expect(writing(page)).toContainText(PIECE[language].quote, OPENING)
}

const typing = (text: string): Step => (page) => phrase(page, text)
const replaceAll = (find: string, replacement: string): Step => async (page) => {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Find and replace' }).tap()
  const row = page.locator('.ed-find--phone')
  await row.getByRole('searchbox', { name: 'Find in document' }).fill(find)
  await row.getByRole('button', { name: 'Find options' }).tap()
  await page.getByRole('menu', { name: 'Find options' }).getByRole('menuitemcheckbox', { name: 'Show replace' }).tap()
  await row.getByRole('textbox', { name: 'Replace with' }).fill(replacement)
  await row.getByRole('button', { name: 'Replace all' }).tap()
  await expect(row.getByRole('button', { name: 'Replace all' })).toBeDisabled()
  await documentBar(page).getByRole('button', { name: 'Done' }).tap()
  await settled(page)
  await row.getByRole('button', { name: 'Close find and replace' }).tap()
  await expect(row).toHaveCount(0)
}
const removeTatweel: Step = async (page) => {
  await bar(page).getByRole('button', { name: 'Format' }).tap()
  const sheet = page.locator('.pc-keyboard-place')
  await sheet.getByRole('button', { name: 'Arabic' }).scrollIntoViewIfNeeded()
  await sheet.getByRole('button', { name: 'Arabic' }).tap()
  await sheet.getByRole('menuitem', { name: 'Remove tatweel' }).tap()
  await settled(page)
}
const sectionAct = (index: number, name: string): Step => async (page) => {
  const section = writing(page).locator('.pc-section').nth(index)
  const more = section.locator('.ed-section-more')
  if (!(await more.isVisible())) await tapWords(section.locator('.pc-para').first())
  await more.tap()
  await page.getByRole('menuitem', { name, exact: true }).tap()
  await settled(page)
}
const putBack = (title: string): Step => async (page) => {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await toProjectScreen(page)
  await openProjectRow(page, 'Cuts')
  await page.locator('.phone-cuts').getByRole('button', { name: `More actions for ${title}` }).tap()
  await page.getByRole('menuitem', { name: 'Restore', exact: true }).tap()
  await expect(writing(page)).toBeVisible()
  await settled(page)
}
const swapTake = (take: string): Step => async (page) => {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
  const sheet = page.locator('.phone-properties')
  await settled(page)
  await sheet.getByRole('button', { name: 'Drag handle' }).tap()
  await settled(page)
  const row = sheet.locator('.phone-item').filter({ has: page.locator('.phone-item__line1', { hasText: /^Take$/ }) })
  await row.scrollIntoViewIfNeeded()
  await row.getByRole('button').tap()
  await settled(page)
  await sheet.locator('.phone-item__main').filter({ hasText: take.slice(0, 12) }).tap()
  await settled(page)
  await sheet.getByRole('button', { name: /^Back to / }).tap()
  await settled(page)
  await sheet.getByRole('button', { name: 'Hide properties' }).tap()
  await expect(sheet).toHaveCount(0)
}

for (const size of PHONE_SIZES) {
  for (const language of LANGUAGES) {
    const words = PIECE[language]
    const [first, second, after] = [typing(words.first), typing(words.then), typing(words.after)]

    test.describe(`undo across an act at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      test.use({ viewport: size })

      test('two phrases, Replace all over them, three Undo and three Redo', async ({ page }) => {
        await open(page, language)
        await start(page, language)
        await thereAndBack(page, [first, second, replaceAll(words.find, words.replacement)], hands)
        await expectNoSidewaysScroll(page, 'the page after three Redo')
      })

      test('a take put in place of the section', async ({ page }) => {
        await open(page, language)
        await start(page, language)
        await thereAndBack(page, [first, second, swapTake(words.take), after], hands)
      })

      test('a section moved, then cut and put back from Cuts', async ({ page }) => {
        await open(page, language)
        await start(page, language)
        await thereAndBack(page, [first, sectionAct(0, 'Move section down'), second, sectionAct(1, 'Remove section'), putBack(words.titles[0])], hands)
      })
    })
  }

  test.describe(`undo across an Arabic operation at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })
    test('Remove tatweel over the typing', async ({ page }) => {
      await open(page, 'ar')
      await start(page, 'ar')
      await thereAndBack(page, [typing(PIECE.ar.first), typing(PIECE.ar.then), removeTatweel], hands)
    })
  })
}

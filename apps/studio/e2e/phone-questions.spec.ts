/**
 * AN INTERVIEW'S QUESTIONS ON A PHONE (P-2a, ADR 0238, drawing 14): the numbers on the page, the
 * show's questions in a sheet over its lower half, one put in by a press, and where each was asked.
 * The desk's half is `questions.spec.ts`; the show is `podcastSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore } from './phoneDocument'
import { withKeyboard } from './onScreenKeyboard'
import { boxOf, expectInsideWindow, expectNoSidewaysScroll, MIN_TARGET, PHONE_SIZES } from './phoneHelpers'
import { ASKING, askingDocuments, LANGUAGES, SHOW, writeSeason, type ShowLanguage } from './podcastSeed'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const questions = (page: Page) => page.locator('.ProseMirror .ep-question')
const texts = (page: Page) => questions(page).evaluateAll((all) => all.map((one) => (one as HTMLElement).innerText))
const sheet = (page: Page) => page.getByRole('dialog', { name: 'Questions' })
const row = (page: Page, words: string) => sheet(page).getByRole('listitem').filter({ hasText: words })
const first = (text: string) => text.split('\n')[0]!
const openQuestions = async (page: Page) => {
  await (await openDocumentMore(page)).getByRole('menuitemcheckbox', { name: 'Questions', exact: true }).tap()
  await expect(sheet(page)).toBeVisible()
}
async function openEpisode(page: Page, language: ShowLanguage) {
  await writeSeason(page, language, askingDocuments(language))
  await page.getByText(SHOW[language].show, { exact: true }).first().tap()
  await page.locator('.phone-project-screen').getByText('All episodes', { exact: true }).tap()
  await page.locator('.phone-instrument .phone-item').last().tap()
  await expect(questions(page)).toHaveCount(4)
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = ASKING[language]
      const [one, two, three, four] = w.own
      const price = first(w.bank[2])
      const away = w.bank[3]

      test(`${language}: the show's questions over the page, and one put in by a press`, async ({ page }) => {
        await openEpisode(page, language)
        expect(await questions(page).evaluateAll((all) => all.map((each) => each.getAttribute('data-number')))).toEqual(['1', '2', '3', '4'])
        await expectNoSidewaysScroll(page, 'an interview')
        await shot(page, `${language}-${size.width}-questions-on-the-page`)
        const last = questions(page).nth(3)
        await last.tap({ position: { x: language === 'ar' ? (await last.boundingBox())!.width - 60 : 60, y: 14 } })
        await openQuestions(page)
        await expectInsideWindow(page)
        // Room for a finger; the numbers stand in a line of words, one beside another.
        for (const button of await sheet(page).getByRole('button', { name: /^Insert/ }).all()) expect((await boxOf(button)).height).toBeGreaterThanOrEqual(MIN_TARGET)
        for (const way of await sheet(page).locator('.ed-link').all()) {
          const { width, height } = await boxOf(way)
          expect(height).toBeGreaterThanOrEqual(MIN_TARGET - 4)
          expect(width).toBeGreaterThanOrEqual(24)
        }
        await expect(row(page, one)).toContainText('In this episode')
        await shot(page, `${language}-${size.width}-questions-sheet`)
        // Two, one after the other: the sheet stays, the keyboard stays down, each stands after the last.
        for (const [at, words] of [price, away].entries()) {
          await row(page, words).getByRole('button', { name: `Insert “${words}”` }).tap()
          await expect(row(page, words)).toContainText('In this episode')
          await expect.poll(() => questions(page).nth(4 + at).evaluate((each) => { const box = each.getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight / 2 + 60 })).toBe(true)
        }
        expect(await page.evaluate(() => document.activeElement?.classList.contains('ProseMirror'))).toBe(false)
        expect(await texts(page)).toEqual([`${one}\n${w.under}`, two, three, four, w.bank[2], away])
        await shot(page, `${language}-${size.width}-two-put-in`)
        const { violations } = await new AxeBuilder({ page }).include('.qb-sheet').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])

        await row(page, price).getByRole('button', { name: `1 ${w.before[0]}` }).tap()
        await expect(questions(page)).toHaveCount(2)
        await expect(questions(page).nth(1)).toHaveText(price)
        await expect(questions(page).nth(1)).toBeInViewport()
      })

      test(`${language}: a question written here is kept with the show's`, async ({ page }) => {
        await withKeyboard(page)
        await openEpisode(page, language)
        const third = questions(page).nth(2)
        await third.tap({ position: { x: language === 'ar' ? (await third.boundingBox())!.width - 60 : 60, y: 14 } })
        await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
        await page.getByRole('menuitem', { name: 'Add to Questions' }).tap()
        await shot(page, `${language}-${size.width}-add-to-questions`)
        await page.getByRole('menuitem', { name: w.themes[1], exact: true }).tap()
        await expect(page.getByText('Added to')).toBeVisible()
      })
    }
  })

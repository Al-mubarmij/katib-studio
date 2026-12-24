/**
 * READING AIDS, ON A PHONE (VD-11, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/reading-aids-over-a-word.md`; the desk's checks are `readingAids.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore, writing } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, openProjectByTouch } from './phoneHelpers'
import { expectSaying, markedWords, placeEngine, sayWord } from './readAloudEngine'
import { AIDED, PROJECT, QUOTED, TWICE, WITH_AIDS, WRITTEN, lineTexts, writeAidedPiece } from './readingAidsSeed'

test.use({ serviceWorkers: 'block' })

const SHOTS = process.env.VD11_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const screenOf = (page: Page) => page.getByRole('dialog', { name: 'Teleprompter', exact: true })
const sheet = (page: Page) => page.locator('.phone-full-sheet')
const lines = (page: Page) => expect.poll(() => lineTexts(page))
async function open(page: Page, language: 'en' | 'ar', width: number): Promise<void> {
  await page.setViewportSize({ width, height: 667 })
  await writeAidedPiece(page, language)
  await openProjectByTouch(page, PROJECT(language))
  await expect(writing(page)).toBeVisible()
}
async function set(page: Page, name: string, to: 'Show' | 'Hide'): Promise<void> {
  await screenOf(page).getByRole('button', { name: 'Teleprompter settings' }).tap()
  const row = sheet(page).locator('button.phone-choice', { hasText: name })
  await row.scrollIntoViewIfNeeded()
  expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await shot(page, `settings-${name.replace(' ', '-').toLowerCase()}`)
  await row.tap()
  await expect(sheet(page).locator('.phone-sheet__title')).toHaveText(name)
  await sheet(page).getByRole('group', { name, exact: true }).getByText(to, { exact: true }).tap()
  await expect(sheet(page).locator('.phone-sheet__title')).toHaveText('Teleprompter settings')
  await expect(row.locator('.phone-choice__answer')).toHaveText(to)
  await sheet(page).getByRole('button', { name: 'Close' }).tap()
  await expect(sheet(page)).toBeHidden()
}

for (const [language, width] of [['ar', 375], ['en', 320]] as const) {
  test(`${language} at ${width}: on, off, and with Diacritics hidden`, async ({ page }) => {
    await open(page, language, width)
    await (await openDocumentMore(page)).getByText('Teleprompter', { exact: true }).tap()
    await expect(screenOf(page).locator('.tp-scroll')).toBeVisible()
    await lines(page).toEqual(WRITTEN)
    await shot(page, `${language}-off`)
    await set(page, 'Reading aids', 'Show')
    await lines(page).toEqual(WITH_AIDS)
    await expect(page.locator('.tp-cue').first()).toHaveText(`[${AIDED.heading}]`)
    await expectNoSidewaysScroll(page, 'the prompter with its reading aids')
    await expectInsideWindow(page, [page.locator('.tp-line').nth(1)])
    await shot(page, `${language}-on`)
    await page.locator('.tp-line').nth(3).evaluate((line) => line.scrollIntoView({ block: 'center' }))
    await shot(page, `${language}-on-2`)
    await set(page, 'Diacritics', 'Hide')
    await expect.poll(async () => (await lineTexts(page))[5]).toBe(AIDED.hiddenOnly)
    expect((await lineTexts(page))[7]).toBe(QUOTED)
    await page.locator('.tp-scroll').evaluate((element) => element.scrollTo(0, element.scrollHeight * 0.5))
    await shot(page, `${language}-on-diacritics-hidden`)
    await set(page, 'Reading aids', 'Hide')
    await expect.poll(async () => (await lineTexts(page))[5]).toBe('إن الخرطوم جميلة.')
  })
}

test('Read Aloud says the vocalised form and marks the word as it is written', async ({ page }) => {
  await placeEngine(page, { loose: true })
  await open(page, 'ar', 375)
  await (await openDocumentMore(page)).getByText('Read Aloud', { exact: true }).tap()
  await expectSaying(page, AIDED.twice)
  const written = TWICE.replace('.', '').split(' ')
  for (const [at, word] of AIDED.twice.replace('.', '').split(' ').entries()) {
    expect(await sayWord(page)).toBe(word)
    await expect.poll(() => markedWords(page)).toBe(written[at])
  }
  await shot(page, 'read-aloud')
})

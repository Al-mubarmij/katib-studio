/**
 * READING AIDS, ON THE DESK (VD-11, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/reading-aids-over-a-word.md`.
 *
 * The job: show the presenter how a word is said, and hear it said that way, without changing what
 * is written. In the desk's three engines; the phone's checks are `phone-reading-aids.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { caretBefore, endStretch, expectSaying, markedWords, placeEngine, sayWord, said, strayCancels } from './readAloudEngine'
import { AIDED, ENGLISH, HEADING, LONGER, PROJECT, QUOTED, TWICE, WITH_AIDS, WRITTEN, lineTexts, writeAidedPiece } from './readingAidsSeed'
import { NASKH, worn } from './prompterTypeSeed'
import { openLibrary } from './library'

// As `prompterType.spec.ts` says: a fresh Firefox profile raises the new-version notice.
test.use({ serviceWorkers: 'block' })

const SHOTS = process.env.VD11_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const gear = (page: Page) => page.locator('.tp-gear')
const choice = (page: Page, name: string) => page.getByRole('radiogroup', { name, exact: true })
const lines = (page: Page) => expect.poll(() => lineTexts(page))
async function set(page: Page, name: string, to: 'Show' | 'Hide'): Promise<void> {
  if (!(await choice(page, 'Text alignment').isVisible())) await gear(page).click()
  await choice(page, name).getByText(to, { exact: true }).click()
  await gear(page).click()
  await expect(choice(page, name)).toHaveCount(0)
}
async function open(page: Page, options?: { guide: boolean }): Promise<void> {
  await writeAidedPiece(page, 'ar', options)
  await page.locator('.project-card', { hasText: PROJECT('ar') }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toContainText('غادرنا الخرطوم فجرا.')
}
const prompter = async (page: Page) => {
  await page.getByRole('button', { name: 'Teleprompter' }).click()
  await expect(page.locator('.tp-scroll')).toBeVisible()
}

test('on, every appearance of a term reads in its vocalised form; off, the script is as written', async ({ page }) => {
  await open(page)
  const written = await page.locator('.ProseMirror').first().innerText()
  await prompter(page)
  await lines(page).toEqual(WRITTEN)
  const pronouncers = page.locator('.tp-guide')
  await expect(pronouncers).toHaveText(['(الخُرْطُوم)', '(chur-NOH-bil)'])
  await shot(page, 'off')

  await set(page, 'Reading aids', 'Show')
  await lines(page).toEqual(WITH_AIDS)
  await expect(page.locator('.tp-cue').first()).toHaveText(`[${AIDED.heading}]`)
  // The word now says it itself; a respelling in other letters stays beside its word.
  await expect(pronouncers).toHaveText(['(chur-NOH-bil)'])
  // No element is put inside a word, so its letters stay joined.
  await expect(page.locator('.tp-line').nth(1).locator('span')).toHaveCount(1)
  await shot(page, 'on-1')
  await page.locator('.tp-line').nth(2).evaluate((line) => line.scrollIntoView({ block: 'center' }))
  await shot(page, 'on-2')

  await set(page, 'Reading aids', 'Hide')
  await lines(page).toEqual(WRITTEN)
  await expect(page.locator('.tp-cue').first()).toHaveText(`[${HEADING}]`)

  // The page never had the marks, and there is nothing to undo or save.
  await page.getByRole('button', { name: 'Teleprompter' }).click()
  expect(await page.locator('.ProseMirror').first().innerText()).toBe(written)
  await expect(page.getByText('Unsaved changes')).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await expect(page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ })).toHaveAttribute('aria-disabled', 'true')
})

test('with Diacritics hidden only the aids are marked, and an exact quote is its source’s', async ({ page }) => {
  await open(page)
  await prompter(page)
  const marked = async () => (await lineTexts(page))[5]
  expect(await marked()).toBe(WRITTEN[5])
  await set(page, 'Reading aids', 'Show')
  await expect.poll(marked).toBe(AIDED.marked)
  await set(page, 'Diacritics', 'Hide')
  await expect.poll(marked).toBe(AIDED.hiddenOnly)
  expect((await lineTexts(page))[7]).toBe(QUOTED)
  await page.locator('.tp-scroll').evaluate((element) => element.scrollTo(0, element.scrollHeight * 0.5))
  await shot(page, 'on-diacritics-hidden')
  await set(page, 'Reading aids', 'Hide')
  await expect.poll(marked).toBe('إن الخرطوم جميلة.')
})

test('the row stands under Diacritics, only for a script the guide has a vocalised word for', async ({ page }) => {
  await open(page)
  await prompter(page)
  await gear(page).click()
  const labels = page.locator('.ed-gear__card .ed-gear__row .w-label')
  expect((await labels.allInnerTexts()).slice(-2)).toEqual(['Diacritics', 'Reading aids'])
  await expect(choice(page, 'Reading aids').getByRole('radio', { name: 'Hide' })).toBeChecked()
  await shot(page, 'settings')
  await openLibrary(page)
  await open(page, { guide: false })
  await prompter(page)
  await gear(page).click()
  await expect(choice(page, 'Diacritics')).toBeVisible()
  await expect(choice(page, 'Reading aids')).toHaveCount(0)
})

test('in Noto Naskh Arabic, and while its timings are rehearsed', async ({ page }) => {
  await open(page)
  await prompter(page)
  await set(page, 'Reading aids', 'Show')
  await gear(page).click()
  await page.getByRole('combobox', { name: 'Arabic font' }).selectOption({ label: NASKH })
  await gear(page).click()
  expect(await worn(page.locator('.tp-line').first())).toMatchObject({ family: NASKH })
  await shot(page, 'on-naskh')
  await page.getByRole('button', { name: 'Rehearse timings' }).click()
  await expect(page.getByRole('group', { name: 'Rehearse timings' })).toBeVisible()
  await lines(page).toEqual(WITH_AIDS)
  await shot(page, 'on-rehearsing')
})

test('Read Aloud says the vocalised form and marks the word as it is written', async ({ page }) => {
  await placeEngine(page, { loose: true })
  await open(page)
  await caretBefore(page, 'وصلنا')
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  await page.getByRole('menu', { name: 'View' }).getByText('Read Aloud', { exact: true }).click()
  const hear = async (heard: string, written: string) => {
    await expectSaying(page, heard)
    const [spoken, onPage] = [heard, written].map((line) => line.replace(/[.:]/g, '').split(' '))
    for (const [at, word] of spoken!.entries()) {
      expect(await sayWord(page)).toBe(word)
      await expect.poll(() => markedWords(page)).toBe(onPage![at])
    }
  }
  await hear(AIDED.twice, TWICE)
  await shot(page, 'read-aloud')
  for (const at of [1, 2, 3]) {
    await endStretch(page)
    await hear(WITH_AIDS[at]!, WRITTEN[at]!)
  }
  await endStretch(page)
  await hear(LONGER, LONGER)
  await endStretch(page)
  await hear(AIDED.marked, WRITTEN[5]!)
  // An English voice takes the respelling written for it; the Arabic word has the Arabic voice.
  await endStretch(page)
  await hear('chur-NOH-bil is far from', ENGLISH.split(' الخرطوم')[0]!)
  await endStretch(page)
  await hear('الخُرْطُوم', 'الخرطوم')
  await endStretch(page)
  await hear('by road.', 'by road.')
  // A quote's spelling is its source's, and saying it changes none of it.
  await endStretch(page)
  await hear(AIDED.quoteSaid, QUOTED)
  expect((await said(page)).map(({ voice }) => voice)).toEqual(['Majed', 'Majed', 'Majed', 'Majed', 'Majed', 'Majed', 'Samantha', 'Majed', 'Samantha', 'Majed'])
  await expect(page.locator('.ProseMirror').first()).toContainText('غادرنا الخرطوم فجرا.')
  await expect(page.getByText('Unsaved changes')).toHaveCount(0)
  expect(await strayCancels(page)).toBe(0)
})

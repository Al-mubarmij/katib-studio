/**
 * WHICH ARABIC THIS IS, ON A PHONE (VD-18, ADR 0257; ADR 0247): the desk's acts
 * (`passageVariety.spec.ts`) from the keyboard's bar. The record is
 * `reference/patterns/the-language-of-a-passage.md`.
 *
 *  · Format ▸ Arabic has the five, with a tick on what the passage says, and the keyboard comes back;
 *  · "+" has Do not check, ticked once it is on;
 *  · Review writing asks nothing of either, and a reload keeps both;
 *  · the project's More ▸ Language says it of the script.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { EGYPTIAN, IN_EGYPTIAN, LANGUAGES, NOTHING, PASSAGES, STANDARD, UNCHECKED, WRITTEN, said, writePassages } from './passageVarietySeed'
import { openDocumentMore, writing } from './phoneDocument'
import { PHONE_SIZES, expectNoSidewaysScroll, expectRows, openProjectByTouch, openTheDocument, selectWordsIn, toProjectScreen } from './phoneHelpers'

const SHOTS = process.env.VD18_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const bar = (page: Page) => page.getByRole('toolbar', { name: 'Formatting' })
const place = (page: Page) => page.locator('.pc-keyboard-place')
const review = (page: Page) => page.locator('.phone-review')

/** The caret among `words`, the keyboard's bar up. */
async function writeAt(page: Page, words: string): Promise<void> {
  await writing(page).focus()
  await selectWordsIn(page, '.ProseMirror', words)
  await expect(bar(page)).toBeVisible()
}
async function openArabic(page: Page): Promise<void> {
  await bar(page).getByRole('button', { name: 'Format' }).tap()
  const row = place(page).getByRole('button', { name: 'Arabic' })
  await row.scrollIntoViewIfNeeded()
  await row.tap()
  await expect(place(page).getByRole('heading', { name: 'Arabic' })).toBeVisible()
}
const variety = (page: Page, name: string) => place(page).getByRole('menuitemcheckbox', { name, exact: true })
/** The tick itself, which the writer sees. */
const tick = (row: Locator) => row.locator('.phone-item__check')
const doNotCheck = (page: Page) => page.getByRole('menu', { name: 'Insert' }).getByRole('menuitemcheckbox', { name: 'Do not check', exact: true })
async function openInsert(page: Page): Promise<void> {
  await bar(page).getByRole('button', { name: 'Insert' }).tap()
  await doNotCheck(page).scrollIntoViewIfNeeded()
}
/** How many times Review writing asks about the word's spelling: a kind's rows are the words in their line. */
async function asked(page: Page): Promise<number> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Review writing', exact: true }).tap()
  await expect(review(page)).toBeVisible()
  // The word list is fetched the first time; the list stands still once it has been read.
  let last = ''
  await expect.poll(async () => {
    const now = await review(page).innerText()
    const still = now === last && !/Running|Checking/.test(now)
    last = now
    return still
  }, { intervals: [600] }).toBe(true)
  const kind = review(page).locator('.phone-item').filter({ hasText: /^Arabic/ })
  let count = 0
  if (await kind.count()) {
    await kind.first().tap()
    await page.waitForTimeout(500)
    count = await review(page).locator('.phone-item').filter({ hasText: WRITTEN }).count()
  }
  await review(page).getByRole('button', { name: 'Hide shelf' }).tap()
  await expect(review(page)).toHaveCount(0)
  return count
}

for (const size of PHONE_SIZES) {
  for (const language of LANGUAGES) {
    test.describe(`which Arabic a passage is in at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      test.use({ viewport: size })

      test('Format ▸ Arabic and Do not check, and what Review writing asks', async ({ page }) => {
        await writePassages(page, language)
        await openProjectByTouch(page, PASSAGES[language].project)
        await expect(writing(page)).toContainText(STANDARD)
        expect(await asked(page)).toBe(2)

        await writeAt(page, EGYPTIAN)
        await openArabic(page)
        await variety(page, 'Egyptian').scrollIntoViewIfNeeded()
        await expect(variety(page, 'Egyptian')).toHaveAttribute('aria-checked', 'false')
        await expect(tick(variety(page, 'Egyptian'))).toBeHidden()
        await expectRows(place(page).getByRole('menuitemcheckbox'))
        await expectNoSidewaysScroll(page, 'Format ▸ Arabic')
        await shot(page, `${language}-arabic`)
        await variety(page, 'Egyptian').tap()
        await expect.poll(() => said(page)).toEqual([IN_EGYPTIAN, NOTHING, NOTHING])
        // The place in the keyboard's room goes and the writing has the keyboard again.
        await expect(place(page)).toHaveCount(0)
        await expect(writing(page)).toBeFocused()
        await openArabic(page)
        await variety(page, 'Egyptian').scrollIntoViewIfNeeded()
        await expect(variety(page, 'Egyptian')).toHaveAttribute('aria-checked', 'true')
        await expect(tick(variety(page, 'Egyptian'))).toBeVisible()
        await expect(place(page).getByRole('menuitemcheckbox', { checked: true })).toHaveCount(1)
        await shot(page, `${language}-arabic-ticked`)
        await place(page).getByRole('button', { name: 'Show keyboard' }).tap()
        expect(await asked(page)).toBe(1)

        await writeAt(page, STANDARD)
        await openInsert(page)
        await expect(doNotCheck(page)).toHaveAttribute('aria-checked', 'false')
        await doNotCheck(page).tap()
        await expect.poll(() => said(page)).toEqual([IN_EGYPTIAN, UNCHECKED, NOTHING])
        await writeAt(page, STANDARD)
        await openInsert(page)
        await expect(doNotCheck(page)).toHaveAttribute('aria-checked', 'true')
        await expect(tick(doNotCheck(page))).toBeVisible()
        await expectNoSidewaysScroll(page, 'Insert')
        await shot(page, `${language}-insert`)
        await place(page).getByRole('button', { name: 'Show keyboard' }).tap()
        expect(await asked(page)).toBe(0)
      })

      test('the project’s More ▸ Language says it of the script', async ({ page }) => {
        await writePassages(page, language)
        await openProjectByTouch(page, PASSAGES[language].project)
        await expect(writing(page)).toContainText(STANDARD)
        await toProjectScreen(page)
        await page.locator('.phone-bar').first().getByRole('button', { name: 'More' }).tap()
        await page.getByRole('menuitem', { name: /^Language/ }).tap()
        await page.getByRole('menuitemcheckbox', { name: 'Arabic (Egyptian)', exact: true }).tap()
        await openTheDocument(page)
        await expect.poll(async () => (await said(page)).map(([, , checked]) => checked).slice(0, 2)).toEqual([false, false])
        expect(await asked(page)).toBe(0)
        await writeAt(page, STANDARD)
        await openArabic(page)
        await variety(page, 'Modern Standard (Fusha)').scrollIntoViewIfNeeded()
        await variety(page, 'Modern Standard (Fusha)').tap()
        await expect.poll(async () => (await said(page))[1]).toEqual(['ar', false, true])
        expect(await asked(page)).toBe(1)
      })
    })
  }
}

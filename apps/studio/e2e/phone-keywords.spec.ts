/**
 * KEYWORDS ON A PHONE, MEASURED ON SCREEN (ADR 0247 P3F; the phone design's §7.16, mocks 66,
 * 66b; ADR 0246, the checks first). A fresh Campaign, a keyword put on its first section
 * ("Proposition", the Message format's own structural label,
 * `packages/packs/src/formats.ts`) from the Inspector's own "+ keyword" row
 * (`phone-properties.spec.ts`'s own route). The Keywords list: no create button, a row's
 * count; a keyword's own record: the field, "Rename in every document" dimmed until it
 * changes, the merge said before the press, a standing PLACES card whose row opens the
 * section, and Previous/Next; More offers only Studio help, since removal is not here
 * (`KeywordBoardView.tsx`'s own stated limit).
 *
 * GROUNDED (the owner's rule, 2026-09-28): `PhoneKeywords.tsx`'s own header names the trace
 * — `onRead` is `readJobKeywords`, a plain read; `onRenameEverywhere` is
 * `renameKeywordEverywhere` (ADR 0229), the desk's own function, called unchanged. These
 * checks prove the PHONE'S OWN WIRING, not the doors themselves, which
 * `KeywordBoardView.test.tsx` and `renameKeywordEverywhere.test.ts` already hold.
 *
 * Records: `reference/patterns/the-instruments-on-a-phone.md`, `rows-and-lists-on-a-phone.md`,
 * `controls-on-a-phone.md`, `the-overflow-menu.md`.
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { openDocumentMore, writing } from './phoneDocument'
import {
  PHONE_SIZES,
  bar,
  docked,
  expectBar,
  expectDocked,
  expectNoSidewaysScroll,
  moreRows,
  newProjectByTouch,
  openInstrument,
  openStudio,
  openTheDocument,
  rows,
  toProjectScreen,
} from './phoneHelpers'

const SECTION = 'Proposition'

/** Every running animation done, the sheet settled (`phone-properties.spec.ts`'s own way). */
async function settled(page: Page): Promise<void> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  await page.waitForTimeout(250)
}

/** The caret in the named section, then the keyboard down. */
async function caretIn(page: Page): Promise<void> {
  await writing(page).locator('.pc-section').first().locator('.pc-para').first().tap()
  await page.waitForTimeout(200)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await settled(page)
}

/** More ▸ Properties, at its large height. */
async function openProperties(page: Page): Promise<Locator> {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
  const sheet = page.locator('.phone-properties')
  await expect(sheet).toBeVisible()
  await settled(page)
  await sheet.getByRole('button', { name: 'Drag handle' }).tap()
  await settled(page)
  return sheet
}

/** A keyword put on the project's first section, from the Inspector's own route
 *  (`phone-properties.spec.ts`'s own "+ keyword" flow, ADR 0046). */
async function markKeyword(page: Page, word: string): Promise<void> {
  await caretIn(page)
  const sheet = await openProperties(page)
  const keywords = sheet.locator('.phone-properties__keywords')
  await keywords.getByRole('button', { name: `Add a keyword to ${SECTION}` }).tap()
  await keywords
    .getByRole('combobox', { name: `Add a keyword to ${SECTION}` })
    .or(keywords.getByRole('textbox', { name: `Add a keyword to ${SECTION}` }))
    .fill(word)
  await page.keyboard.press('Enter')
  await settled(page)
  await sheet.getByRole('button', { name: 'Hide properties' }).tap()
  await expect(sheet).toHaveCount(0)
}

/** Another keyword, from wherever the writer is in the project: its screen, the document's
 *  page, the mark. */
async function markAnother(page: Page, word: string): Promise<void> {
  await toProjectScreen(page)
  await openTheDocument(page)
  await markKeyword(page, word)
}

async function openKeywords(page: Page, word = 'budget'): Promise<void> {
  await openStudio(page)
  await newProjectByTouch(page, 'Campaign')
  await markKeyword(page, word)
  await toProjectScreen(page)
  await openInstrument(page, 'Keywords')
}

for (const size of PHONE_SIZES) {
  test.describe(`keywords at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('the overview: nothing marked yet says so plainly, no create button (§7.16)', async ({ page }) => {
      await openStudio(page)
      await newProjectByTouch(page, 'Campaign')
      await toProjectScreen(page)
      await openInstrument(page, 'Keywords')
      await expectBar(page, 'Keywords', size)
      await expect(page.getByText('Nothing marked yet.')).toBeVisible()
      // Keywords are put on sections and passages, never made here: no create button.
      await expect(page.locator('.phone-instrument .phone-create')).toHaveCount(0)
      await expectNoSidewaysScroll(page, 'Keywords, empty')
    })

    test('a marked keyword is a row with its count; its record carries the field, the standing Places card, and Previous/Next; More offers only Studio help (§7.16)', async ({ page }) => {
      await openKeywords(page, 'budget')
      await expectBar(page, 'Keywords', size)
      await expect(rows(page)).toHaveCount(1)
      await expect(rows(page).first().locator('.phone-item__line1')).toHaveText('budget')
      await expect(rows(page).first().locator('.phone-item__line2')).toHaveText('one place in one document')

      await rows(page).first().locator('.phone-item__main').tap()
      await expectBar(page, 'budget', size)
      await expect(bar(page).getByRole('button', { name: 'Back to Keywords' })).toBeVisible()
      expect(await moreRows(page)).toEqual(['Studio help'])

      const places = page.locator('.phone-group').filter({ has: page.locator('.phone-group__heading', { hasText: 'Places' }) })
      await expect(places).toBeVisible()
      const place = places.locator('.phone-item')
      await expect(place).toHaveCount(1)
      await expect(place.locator('.phone-item__line1')).toContainText(SECTION)

      await expectNoSidewaysScroll(page, 'a keyword record')

      // The place opens the section on the document's page.
      await place.locator('.phone-item__main').tap()
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
    })

    test('renaming a keyword: dimmed until it changes, the outcome sentence once it runs, and a merge said before the press (§7.16)', async ({ page }) => {
      await openKeywords(page, 'budget')
      await rows(page).first().locator('.phone-item__main').tap()
      const field = page.locator('.phone-field').filter({ hasText: 'Keyword' }).first().locator('.phone-field__input')
      await expect(field).toHaveValue('budget')
      const renameRow = page.getByRole('button', { name: 'Rename in every document' })
      await expect(renameRow).toHaveAttribute('aria-disabled', 'true')

      await field.fill('spend')
      await expect(renameRow).not.toHaveAttribute('aria-disabled', 'true')
      await renameRow.tap()
      await expect(page.getByRole('status').filter({ hasText: /Changed in one document\./ })).toBeVisible()
      await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('spend')
      await expect(renameRow).toHaveAttribute('aria-disabled', 'true')

      // A second keyword, then a rename onto it says the two are about to become one.
      await bar(page).getByRole('button', { name: 'Back to Keywords' }).tap()
      await markAnother(page, 'cost')
      await toProjectScreen(page)
      await openInstrument(page, 'Keywords')
      await expect(rows(page)).toHaveCount(2)
      await rows(page).filter({ hasText: 'cost' }).locator('.phone-item__main').tap()
      const costField = page.locator('.phone-field').filter({ hasText: 'Keyword' }).first().locator('.phone-field__input')
      await costField.fill('spend')
      await expect(page.getByText('"spend" is already a keyword here, so the two become one.')).toBeVisible()
      await expectNoSidewaysScroll(page, 'a keyword record about to merge')
    })

    test('Previous and Next step between keywords in their own alphabetical order (§7.16)', async ({ page }) => {
      await openKeywords(page, 'zeta')
      await markAnother(page, 'alpha')
      await toProjectScreen(page)
      await openInstrument(page, 'Keywords')
      await expect(rows(page)).toHaveCount(2)
      await expect(rows(page).nth(0).locator('.phone-item__line1')).toHaveText('alpha')
      await expect(rows(page).nth(1).locator('.phone-item__line1')).toHaveText('zeta')

      await rows(page).nth(0).locator('.phone-item__main').tap()
      await expectDocked(page, 'Previous keyword', 'Next keyword', size)
      await expect(docked(page).getByRole('button', { name: 'Previous keyword' })).toHaveAttribute('aria-disabled', 'true')
      await docked(page).getByRole('button', { name: 'Next keyword' }).tap()
      await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('zeta')
      await expect(docked(page).getByRole('button', { name: 'Next keyword' })).toHaveAttribute('aria-disabled', 'true')
    })

    test('an Arabic keyword resolves to its own direction, no sideways scroll', async ({ page }) => {
      await openKeywords(page, 'أصول')
      await rows(page).first().locator('.phone-item__main').tap()
      const field = page.locator('.phone-field').filter({ hasText: 'Keyword' }).first().locator('.phone-field__input')
      expect(await field.evaluate((element) => getComputedStyle(element).direction)).toBe('rtl')
      await expectNoSidewaysScroll(page, 'a keyword record, Arabic')
    })
  })
}

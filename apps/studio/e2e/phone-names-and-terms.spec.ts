/**
 * NAMES AND TERMS ON A PHONE, MEASURED ON SCREEN (ADR 0247 P3F; the phone design's §7.15,
 * mock 65; ADR 0246, the checks first). A fresh Campaign's own list: a create button, "Add
 * a word" pushing a record that opens on "Word or name" and is dropped empty on Back
 * (`PhonePronunciation.tsx`'s own idiom, which this transcribes exactly, ADR 0046); "Rename
 * in every document" dimmed until the word changes, the desk's own outcome sentence and a
 * group of places once it has run; Remove in the record's own More (red), Undo offered.
 *
 * GROUNDED (the owner's rule, 2026-09-28): `PhoneTerms.tsx`'s own header names the trace —
 * `onEdit` is `editProjectTerms`, `onRenameEverywhere` is `renameTermEverywhere` (ADR 0225),
 * both the desk's own functions, called unchanged. These checks prove the PHONE'S OWN
 * WIRING to those two doors, not the doors themselves, which `TermsView.test.tsx` and
 * `renameTermEverywhere.test.ts` already hold.
 *
 * Records: `reference/patterns/the-instruments-on-a-phone.md`, `rows-and-lists-on-a-phone.md`,
 * `controls-on-a-phone.md`, `the-overflow-menu.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import {
  PHONE_SIZES,
  bar,
  docked,
  expectBar,
  expectDocked,
  expectField,
  expectNoSidewaysScroll,
  moreRows,
  newProjectByTouch,
  openInstrument,
  openStudio,
  rows,
  runMore,
  toProjectScreen,
  writeAndSave,
} from './phoneHelpers'

/** A fresh Campaign, a word already in the document's own text (so a rename has a place to
 *  land), on the Names and terms list. */
async function openTerms(page: Page, seedWord = 'Cordoba'): Promise<void> {
  await openStudio(page)
  await newProjectByTouch(page, 'Campaign')
  await writeAndSave(page, `A line about ${seedWord}, early on.`)
  await toProjectScreen(page)
  await openInstrument(page, 'Names and terms')
}

for (const size of PHONE_SIZES) {
  test.describe(`names and terms at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('the overview: rows of the project\'s words, a create button, More offers only Studio help while the list is empty (§7.15)', async ({ page }) => {
      await openStudio(page)
      await newProjectByTouch(page, 'Campaign')
      await toProjectScreen(page)
      await openInstrument(page, 'Names and terms')
      await expectBar(page, 'Names and terms', size)
      await expect(page.getByText('Nothing here yet.')).toBeVisible()
      const create = page.getByRole('button', { name: 'Add a word' })
      await expect(create).toBeVisible()
      expect(await moreRows(page)).toEqual(['Studio help'])
      await expectNoSidewaysScroll(page, 'Names and terms, empty')
    })

    test('Add a word opens on "Word or name" focused; empty is dropped on Back; a typed word carries over and can be renamed everywhere (§7.15)', async ({ page }) => {
      await openTerms(page)
      const create = page.getByRole('button', { name: 'Add a word' })

      // An empty new word is not kept on Back.
      await create.tap()
      await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('New word')
      await expect(page.locator('.phone-field').filter({ hasText: 'Word or name' }).first().locator('.phone-field__input')).toBeFocused()
      await bar(page).getByRole('button', { name: 'Back to Names and terms' }).tap()
      await expect(rows(page)).toHaveCount(0)

      // A typed word is kept, its own record carries both fields.
      await create.tap()
      await page.locator('.phone-field__input:focus').fill('Cordoba')
      const wordField = await expectField(page, 'Word or name')
      await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Cordoba')
      await (await expectField(page, 'What it is')).fill('The city in the opening line.')
      expect(await moreRows(page)).toEqual(['Remove Cordoba', 'Studio help'])

      // Nothing to rename until the word actually changes from what the documents spell.
      const renameRow = page.getByRole('button', { name: 'Rename in every document' })
      await expect(renameRow).toHaveAttribute('aria-disabled', 'true')

      await wordField.fill('Córdoba')
      await expect(renameRow).not.toHaveAttribute('aria-disabled', 'true')
      await renameRow.tap()
      await expect(page.getByRole('status').filter({ hasText: /Changed in one document\./ })).toBeVisible()
      const place = page.locator('.phone-items--plain .phone-item').filter({ hasText: /^Message/ })
      await expect(place).toBeVisible()

      // Renamed again to nothing new: the row dims again.
      await expect(renameRow).toHaveAttribute('aria-disabled', 'true')
      await expectNoSidewaysScroll(page, 'a term record with its outcome shown')

      // The place opens the document itself.
      await place.locator('.phone-item__main').tap()
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
    })

    test('a word not in any document says so plainly; Previous and Next step between two words; Remove offers Undo (§7.15)', async ({ page }) => {
      await openTerms(page, 'Seville')
      const create = page.getByRole('button', { name: 'Add a word' })
      await create.tap()
      await page.locator('.phone-field__input:focus').fill('Toledo')
      await bar(page).getByRole('button', { name: 'Back to Names and terms' }).tap()

      await create.tap()
      await page.locator('.phone-field__input:focus').fill('Granada')
      await bar(page).getByRole('button', { name: 'Back to Names and terms' }).tap()
      await expect(rows(page)).toHaveCount(2)

      await rows(page).nth(0).locator('.phone-item__main').tap()
      await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Toledo')
      await expectDocked(page, 'Previous word', 'Next word', size)
      await expect(docked(page).getByRole('button', { name: 'Previous word' })).toHaveAttribute('aria-disabled', 'true')

      // A word never spelled by any document renames silently and says so.
      const wordField = await expectField(page, 'Word or name')
      await wordField.fill('Tolède')
      await page.getByRole('button', { name: 'Rename in every document' }).tap()
      await expect(page.getByText('"Toledo" is not in any document.')).toBeVisible()

      await docked(page).getByRole('button', { name: 'Next word' }).tap()
      await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Granada')
      await expect(docked(page).getByRole('button', { name: 'Next word' })).toHaveAttribute('aria-disabled', 'true')

      await runMore(page, 'Remove Granada')
      await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Names and terms')
      await expect(rows(page)).toHaveCount(1)
      await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible()
    })

    test('mirrored as a right-to-left interface would lay it out, and a writer\'s own Arabic resolves to its own direction (chrome mirroring, phone-frames.spec.ts\'s own way)', async ({ page }) => {
      await openTerms(page)
      for (const direction of ['ltr', 'rtl'] as const) {
        await page.evaluate((dir) => {
          document.documentElement.dir = dir
        }, direction)
        await expectNoSidewaysScroll(page, `Names and terms, ${direction}`)
      }
      await page.evaluate(() => {
        document.documentElement.dir = 'ltr'
      })

      const create = page.getByRole('button', { name: 'Add a word' })
      await create.tap()
      const wordField = page.locator('.phone-field__input:focus')
      await wordField.fill('قرطبة')
      expect(await wordField.evaluate((element) => getComputedStyle(element).direction)).toBe('rtl')
      await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('قرطبة')
      await expectNoSidewaysScroll(page, 'a term record, Arabic typed')
    })
  })
}

/**
 * ON-SCREEN TEXT AND QUOTE CARDS ON A PHONE, MEASURED ON SCREEN (ADR 0247 P3B; the phone
 * design's §7.3, §7.4; ADR 0246, the checks first). The tutorial project's own lower third
 * and quote card, at both phone windows, in the iPhone and Pixel profiles, against the
 * design's numbers: a list row of 64 (48 with nothing but the words), the desk's frame
 * drawn in its card at the column's width, the passage row as the way to the page, the
 * pack's own field labels, "Hold on screen" as a stepper of 0.5 with "5 seconds" until set,
 * the docked toolbar 56 at the foot, and every More ending in Studio help. At 390×844 each
 * screen is also kept as a picture beside its mock (`e2e-shots/p3b/`, not committed).
 *
 * Records: `reference/patterns/the-instruments-on-a-phone.md`, `a-table-or-grid-on-a-phone.md`,
 * `rows-and-lists-on-a-phone.md`, `controls-on-a-phone.md`, `the-overflow-menu.md`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { withKeyboard } from './onScreenKeyboard'
import { openArabicProject } from './phoneDocument'
import {
  LANGUAGES,
  PHONE_SIZES,
  bar,
  boxOf,
  docked,
  expectBar,
  expectDocked,
  expectField,
  expectNoSidewaysScroll,
  moreRows,
  near,
  openDeliverable,
  openTutorial,
  rows,
  runInsertAct,
  styleOf,
  toProjectScreen,
} from './phoneHelpers'

const GUTTER = 16
const SECTION = 'Where the word starts'

for (const size of PHONE_SIZES) {
  test.describe(`on-screen text and quote cards at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of LANGUAGES) {
      test(`${language}: on-screen text is a list row of 64 with the passage in place of an empty Role; a lower third is a record with its frame, Name, Role and Hold on screen (§7.3)`, async ({ page }) => {
        await openTutorial(page)
        await openDeliverable(page, 'On-screen text')
        await expectBar(page, 'On-screen text', size)
        const list = rows(page)
        await expect(list).toHaveCount(1)
        near((await boxOf(list.first())).height, 64, 'the on-screen text row (Role is empty)')
        await expect(list.first().locator('.phone-item__line1')).toHaveText('Yemen, 15th century.')
        await expect(list.first().locator('.phone-item__line2')).toHaveText("“in Yemen's coffee houses”")
        await expect(list.locator('.phone-item__chevron')).toHaveCount(1)
        expect(await moreRows(page)).toEqual(['Download CSV', 'Studio help'])

        // The record.
        await list.first().locator('.phone-item__main').tap()
        await expectBar(page, 'Lower third', size)
        await expect(bar(page).getByRole('button', { name: 'Back to On-screen text' })).toBeVisible()

        const card = page.locator('.phone-frame-card')
        near((await boxOf(card)).width, size.width - 2 * GUTTER, 'the frame card at the column width')
        await expect(card.locator('.dl-frame__line1')).toHaveText('Yemen, 15th century.')
        await expect(card.locator('.dl-frame__line2')).toHaveText('Role')

        const passage = page.locator('.phone-note__passage .phone-item')
        await expect(passage.locator('.phone-item__line1')).toHaveText("“in Yemen's coffee houses”")
        await expect(passage.locator('.phone-item__line2')).toHaveText(SECTION)
        await expect(passage.locator('.phone-item__chevron')).toBeVisible()
        expect(await styleOf(passage.locator('.phone-item__line1'), 'font-size')).toBe('17px')
        await expect(page.locator('.phone-passage__gone')).toHaveCount(0)

        const name = await expectField(page, 'Name')
        await expect(name).toHaveValue('Yemen, 15th century.')
        const role = await expectField(page, 'Role')
        await expect(role).toHaveValue('')

        const hold = page.locator('.phone-item').filter({ hasText: 'Hold on screen' })
        await expect(hold.locator('.phone-stepper__value')).toHaveText('5 seconds')

        await expectDocked(page, 'Previous lower third', 'Next lower third', size)
        await expect(docked(page).getByRole('button', { name: 'Previous lower third' })).toHaveAttribute('aria-disabled', 'true')
        await expect(docked(page).getByRole('button', { name: 'Next lower third' })).toHaveAttribute('aria-disabled', 'true')
        expect(await moreRows(page)).toEqual(['Remove', 'Studio help'])

        // The stepper moves by 0.5 and the count follows.
        await hold.getByRole('button', { name: 'Longer hold' }).tap()
        await expect(hold.locator('.phone-stepper__value')).toHaveText('5.5 seconds')
        await hold.getByRole('button', { name: 'Shorter hold' }).tap()
        await hold.getByRole('button', { name: 'Shorter hold' }).tap()
        await expect(hold.locator('.phone-stepper__value')).toHaveText('4.5 seconds')

        // Typing redraws the frame; the field takes the words' own direction; no sideways scroll.
        await role.fill('Historian')
        await expect(card.locator('.dl-frame__line2')).toHaveText('Historian')
        await expectNoSidewaysScroll(page, 'the lower third after typing')
        await role.fill('')

        // The passage goes to the page.
        await passage.locator('.phone-item__main').tap()
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
      })

      test(`${language}: quote cards is a list row of 48 with only the words when nothing else is set; a quote card is a record with its frame, the quote field, a Link source passage act row, Speaker and Source (§7.4)`, async ({ page }) => {
        await openTutorial(page)
        await openDeliverable(page, 'Quote cards')
        await expectBar(page, 'Quote cards', size)
        const list = rows(page)
        await expect(list).toHaveCount(1)
        near((await boxOf(list.first())).height, 48, 'the quote card row (Speaker and Source are both empty)')
        await expect(list.first().locator('.phone-item__line1')).toHaveText("“It inherited somebody else's.”")
        await expect(list.first().locator('.phone-item__line2')).toHaveCount(0)
        expect(await moreRows(page)).toEqual(['Download the text list', 'Studio help'])

        // The record.
        await list.first().locator('.phone-item__main').tap()
        await expectBar(page, 'Quote card', size)
        await expect(bar(page).getByRole('button', { name: 'Back to Quote cards' })).toBeVisible()

        const card = page.locator('.phone-frame-card')
        near((await boxOf(card)).width, size.width - 2 * GUTTER, 'the frame card at the column width')
        await expect(card.locator('.dl-frame__slot')).toHaveText('Photo')
        await expect(card.locator('.dl-frame__quote')).toHaveText("“It inherited somebody else's.”")
        await expect(card.locator('.dl-frame__speaker')).toHaveCount(0)
        await expect(card.locator('.dl-frame__source')).toHaveCount(0)

        const passage = page.locator('.phone-note__passage .phone-item')
        await expect(passage.locator('.phone-item__line1')).toHaveText("“It inherited somebody else's.”")
        await expect(passage.locator('.phone-item__line2')).toHaveText(SECTION)

        const quote = await expectField(page, 'The quote')
        await expect(quote).toHaveValue("It inherited somebody else's.")

        await expect(page.locator('.phone-item').filter({ hasText: 'Link source passage' })).toBeVisible()

        const speaker = await expectField(page, 'Speaker')
        await expect(speaker).toHaveValue('')
        const source = await expectField(page, 'Source')
        await expect(source).toHaveValue('')
        await expect(page.locator('.phone-field__help')).toHaveCount(0)
        await source.focus()
        await expect(page.locator('.phone-field__help')).toHaveText(
          'The script records no source for these words. Link the passage to a material, or write the source here.',
        )
        await source.blur()

        const hold = page.locator('.phone-item').filter({ hasText: 'Hold on screen' })
        await expect(hold.locator('.phone-stepper__value')).toHaveText('5 seconds')

        await expectDocked(page, 'Previous quote card', 'Next quote card', size)
        await expect(docked(page).getByRole('button', { name: 'Previous quote card' })).toHaveAttribute('aria-disabled', 'true')
        await expect(docked(page).getByRole('button', { name: 'Next quote card' })).toHaveAttribute('aria-disabled', 'true')
        expect(await moreRows(page)).toEqual(['Remove', 'Studio help'])

        // Typing the quote redraws the frame, in the words' own direction.
        await quote.fill('A borrowed word, not a new one.')
        await expect(card.locator('.dl-frame__quote')).toHaveText('“A borrowed word, not a new one.”')
        await expectNoSidewaysScroll(page, 'the quote card after typing')
      })
    }
  })
}

/** Each screen at 390×844, beside its mock (not committed). */
test.describe('pictures at 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  const dir = 'e2e-shots/p3b'

  for (const language of LANGUAGES) {
    test(`${language}: every screen`, async ({ page }, info) => {
      mkdirSync(dir, { recursive: true })
      const shot = (name: string) => page.screenshot({ path: `${dir}/${name}-${language}-${info.project.name}.png`, fullPage: false })
      // A phone's keyboard: the Insert sheet below stands in its place (`runInsertAct`).
      await withKeyboard(page)
      if (language === 'ar') {
        // The tutorial's own script is English; mock 41 shows a genuinely Arabic passage row,
        // so the "-ar" pictures come from a project whose words really are Arabic (the
        // coordinator's finding, 2026-09-27, against `41-lower-third-ar-mobile-webkit.png`).
        await openArabicProject(page)
        await runInsertAct(page, 'Add on-screen text')
        await runInsertAct(page, 'Add quote card')
        await toProjectScreen(page)
      } else {
        await openTutorial(page)
      }
      await openDeliverable(page, 'On-screen text')
      await shot('40-on-screen-text')
      await rows(page).first().locator('.phone-item__main').tap()
      await shot('41-lower-third')
      await toProjectScreen(page)
      await openDeliverable(page, 'Quote cards')
      await shot('42-quote-cards')
      await rows(page).first().locator('.phone-item__main').tap()
      await shot('43-quote-card')
    })
  }
})

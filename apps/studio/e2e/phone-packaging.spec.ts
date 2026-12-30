/**
 * PACKAGING ON A PHONE, MEASURED ON SCREEN (ADR 0247 P3C; the phone design's §7.11; ADR 0246,
 * the checks first). The tutorial project's own packaging, at both phone windows, in the
 * iPhone and Pixel profiles: the frame in its card, the Title and Thumbnail text candidates as
 * rows with the chosen one ticked, a candidate's own screen with its cut shown while typing,
 * the description, the chapters, tags, the pinned comment, the premiere time, the two checks,
 * and the preview pushed from More. Chrome mirroring and a writer's own Arabic text are
 * checked directly (`phone-frames.spec.ts`'s own way: the document's own direction, and real
 * Arabic typed into a field), since the tutorial's packaging fields are themselves English.
 * At 390×844 each screen is also kept as a picture beside its mock (`e2e-shots/p3c/`, not
 * committed).
 *
 * Records: `reference/patterns/the-instruments-on-a-phone.md`, `a-table-or-grid-on-a-phone.md`,
 * `rows-and-lists-on-a-phone.md`, `controls-on-a-phone.md`, `the-overflow-menu.md`,
 * `previewing-and-exporting-on-a-phone.md`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import {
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
  openInstrument,
  openTutorial,
} from './phoneHelpers'

const TITLES = [
  "The Word 'Coffee' Is Older Than English",
  "How 'Coffee' Got Its Sound, Language by Language",
  'Why Half the World Says the Same Word for Coffee',
] as const
const THUMBS = ['Older Than English', 'Same Word, Four Languages', "It's Not Even English"] as const
const DESCRIPTION_FIRST_LINE = 'The English word "coffee" came from Dutch koffie, which came from Ottoman Turkish kahve, which came from Arabic qahwa. This video follows that one word across four languages and a few hundred years of trade. Arabic qahwa first named wine, not coffee, before the meaning shifted in Yemen in the 1400s. This is about the word, not the drink\'s own history.'
const TAGS = 'etymology, word origins, coffee, language history, linguistics, Arabic, Ottoman history, Dutch trade'
const PINNED = "If you want to hear the four words back to back: qahwa, kahve, koffie, coffee. That's the whole video in four words."

const group = (page: Page, heading: string) => page.locator('.phone-group').filter({ has: page.locator('.phone-group__heading', { hasText: heading }) }).first()

async function openPackaging(page: Page): Promise<void> {
  await openTutorial(page)
  await openInstrument(page, 'Packaging')
}

for (const size of PHONE_SIZES) {
  test.describe(`packaging at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('the overview: the frame in its card, Title and Thumbnail text as candidate rows with the chosen one ticked, the other parts, the two checks (§7.11)', async ({ page }) => {
      await openPackaging(page)
      await expectBar(page, 'Packaging', size)
      expect(await moreRows(page)).toEqual(['Preview', 'Studio help'])

      const frame = page.locator('.phone-frame-card')
      near((await boxOf(frame)).width, size.width - 32, 'the frame card at the column width')
      await expect(frame.locator('.pk-thumb__text')).toHaveText(THUMBS[0])

      const titleGroup = group(page, 'Title')
      const titleRows = titleGroup.locator('.pk-candidate')
      await expect(titleRows).toHaveCount(3)
      for (let i = 0; i < 3; i++) await expect(titleRows.nth(i).locator('.phone-item__line1')).toHaveText(TITLES[i]!)
      await expect(titleRows.nth(0).locator('.phone-item__check')).not.toHaveClass(/is-off/)
      await expect(titleRows.nth(1).locator('.phone-item__check')).toHaveClass(/is-off/)
      await expect(titleRows.nth(2).locator('.phone-item__check')).toHaveClass(/is-off/)
      await expect(titleGroup.getByText('Add another title')).toBeVisible()
      await expect(titleGroup.locator('.phone-group__footer')).toHaveText('About 60 characters usually show — an estimate.')

      const thumbGroup = group(page, 'Thumbnail text')
      const thumbRows = thumbGroup.locator('.pk-candidate')
      await expect(thumbRows).toHaveCount(3)
      for (let i = 0; i < 3; i++) await expect(thumbRows.nth(i).locator('.phone-item__line1')).toHaveText(THUMBS[i]!)
      await expect(thumbRows.nth(0).locator('.phone-item__check')).not.toHaveClass(/is-off/)
      await expect(thumbRows.nth(1).locator('.phone-item__line2')).toHaveText('4 words')
      await expect(thumbGroup.getByText('Add another thumbnail text')).toBeVisible()
      await expect(thumbGroup.locator('.phone-group__footer')).toHaveText('3–5 words is the convention.')

      await expect(page.getByText(DESCRIPTION_FIRST_LINE)).toBeVisible()
      await expect(page.getByText('6 · Met')).toBeVisible()
      await expect(page.getByText(TAGS)).toBeVisible()
      await expect(page.getByText(PINNED)).toBeVisible()
      const premiereWord = await page.evaluate(() => new Date(2026, 8, 15, 18, 0).toLocaleString([], { dateStyle: 'long', timeStyle: 'short' }))
      await expect(page.getByText(premiereWord)).toBeVisible()

      const checks = group(page, 'Checks')
      await expect(checks.getByText('Arabic rendering check')).toBeVisible()
      await expect(checks.locator('.phone-item__value')).toHaveText(['None found', ''].filter(Boolean))
      await expect(checks.getByText('Story spine')).toBeVisible()
      await expectNoSidewaysScroll(page, 'the Packaging overview')
    })

    test('a title\'s own screen: the frame drawing just this candidate, the growing field, the count quiet under the cap and the cap\'s source, Previous and Next, Choose (§7.11)', async ({ page }) => {
      await openPackaging(page)
      await group(page, 'Title').locator('.pk-candidate').nth(1).locator('.phone-item__main').tap()
      await expectBar(page, 'Title 2', size)
      await expect(bar(page).getByRole('button', { name: 'Back to Packaging' })).toBeVisible()
      const choose = bar(page).getByRole('button', { name: 'Choose' })
      await expect(choose).toBeVisible()

      const card = page.locator('.phone-frame-card')
      await expect(card.getByText(TITLES[1])).toBeVisible()

      const field = await expectField(page, 'Title')
      await expect(field).toHaveValue(TITLES[1])
      // Under the 75% threshold (49 of 100): the count stays quiet.
      await expect(page.locator('.pk-count').first()).toHaveText('')
      await expect(page.getByText('YouTube Help: video titles have a limit of 100 characters.')).toBeVisible()

      await expectDocked(page, 'Previous title', 'Next title', size)
      await expect(docked(page).getByRole('button', { name: 'Previous title' })).not.toHaveAttribute('aria-disabled', 'true')
      await expect(docked(page).getByRole('button', { name: 'Next title' })).not.toHaveAttribute('aria-disabled', 'true')

      await choose.click()
      await expect(bar(page).getByRole('button', { name: 'Chosen' })).toHaveAttribute('aria-disabled', 'true')

      await docked(page).getByRole('button', { name: 'Next title' }).tap()
      await expectBar(page, 'Title 3', size)
      await expect(docked(page).getByRole('button', { name: 'Next title' })).toHaveAttribute('aria-disabled', 'true')
      await expectNoSidewaysScroll(page, "a title's own screen")
    })

    test('a thumbnail text\'s own screen: the "Thumbnail only" frame and its word count (§7.11)', async ({ page }) => {
      await openPackaging(page)
      await group(page, 'Thumbnail text').locator('.pk-candidate').first().locator('.phone-item__main').tap()
      await expectBar(page, 'Thumbnail text 1', size)
      await expect(bar(page).getByRole('button', { name: 'Chosen' })).toHaveAttribute('aria-disabled', 'true')
      const field = await expectField(page, 'Thumbnail text')
      await expect(field).toHaveValue(THUMBS[0])
      await expect(page.getByText('3 words')).toBeVisible()
      await expectDocked(page, 'Previous thumbnail text', 'Next thumbnail text', size)
      await expect(docked(page).getByRole('button', { name: 'Previous thumbnail text' })).toHaveAttribute('aria-disabled', 'true')
    })

    test('description: the text view, "Done" last in the bar, the "Add" pull-down with its dimmed rows, both running counts (§7.11)', async ({ page }) => {
      await openPackaging(page)
      await page.locator('.phone-item').filter({ hasText: 'Description' }).first().locator('.phone-item__main').tap()
      await expectBar(page, 'Description', size)
      await expect(bar(page).getByRole('button', { name: 'Done' })).toBeVisible()
      const field = await expectField(page, 'Description')
      await expect(field).toHaveValue(DESCRIPTION_FIRST_LINE)

      await expect(page.getByText('353 characters')).toBeVisible()
      await expect(page.getByText('353 UTF-8 bytes')).toBeVisible()

      await page.getByRole('button', { name: 'Add' }).tap()
      const menu = page.getByRole('menu', { name: 'Add' })
      await expect(menu).toBeVisible()
      await expect(menu.getByRole('menuitem', { name: 'Add the chapters' })).toBeVisible()
      // The tutorial has one Material, so its sources are not held back.
      await expect(menu.getByRole('menuitem', { name: 'Add the sources' })).not.toHaveAttribute('aria-disabled', 'true')
      await expect(menu.getByRole('menuitem', { name: 'Add a sponsorship line' })).toBeVisible()
      await menu.getByRole('menuitem', { name: 'Add a sponsorship line' }).tap()

      const window = page.getByRole('dialog', { name: 'Sponsorship line' })
      await expect(window).toBeVisible()
      await expect(window.getByRole('textbox', { name: 'Who funded or supplied this' })).toHaveValue('Wordtrail paid for this video.')
      await expect(window.getByRole('textbox', { name: 'What they restricted, if anything' })).toHaveValue('They had no say over the script.')
      await expect(window.getByText("This script marks a sponsor read: A word from today's sponsor.")).toBeVisible()
      await window.getByRole('button', { name: 'Cancel' }).tap()
      await expect(window).toBeHidden()
      await expectNoSidewaysScroll(page, 'the Description screen')
    })

    test('chapters: the destination\'s three rules Met, a field per chapter with its stamp and length, the writer\'s own override kept (§7.11)', async ({ page }) => {
      await openPackaging(page)
      await page.locator('.phone-item').filter({ hasText: 'Chapters' }).first().locator('.phone-item__main').tap()
      await expectBar(page, 'Chapters', size)
      // Scoped to `.phone-instrument`, the pushed screen's own root (`bar()`'s and `rows()`'s
      // own way, `phoneHelpers.ts`): the project screen underneath keeps its own "Documents"
      // group mounted-but-hidden, which an unscoped `.phone-group` would reach first.
      const findings = page.locator('.phone-instrument .phone-group').first().locator('.phone-item')
      await expect(findings).toHaveCount(3)
      for (let i = 0; i < 3; i++) await expect(findings.nth(i).locator('.phone-item__value')).toHaveText('Met')
      await expect(findings.nth(0)).toContainText('The first chapter is 00:00.')
      await expect(findings.nth(1)).toContainText('6 chapters — at least 3 are needed.')
      await expect(findings.nth(2)).toContainText('Every chapter runs at least 10 seconds.')

      const fields = page.locator('.pk-chapter-field')
      await expect(fields).toHaveCount(6)
      await expect(fields.nth(0).locator('.phone-field__label')).toHaveText('00:00 · 25s')
      await expect(fields.nth(0).locator('.phone-field__input')).toHaveValue('A word you already know')
      await expect(fields.nth(3).locator('.phone-field__input')).toHaveValue('The trade route')
      await expect(page.getByText('The times are estimates.')).toBeVisible()
      await expectNoSidewaysScroll(page, 'the Chapters screen')
    })

    test('tags, pinned comment and premiere time each push their own screen (§7.11)', async ({ page }) => {
      await openPackaging(page)
      await page.locator('.phone-item').filter({ hasText: 'Tags' }).first().locator('.phone-item__main').tap()
      await expectBar(page, 'Tags', size)
      await expect((await expectField(page, 'Tags'))).toHaveValue(TAGS)
      await expect(page.getByText('Separated by commas.')).toBeVisible()
      await bar(page).getByRole('button', { name: 'Back to Packaging' }).tap()

      await page.locator('.phone-item').filter({ hasText: 'Pinned comment' }).first().locator('.phone-item__main').tap()
      await expectBar(page, 'Pinned comment', size)
      await expect((await expectField(page, 'Pinned comment'))).toHaveValue(PINNED)
      await bar(page).getByRole('button', { name: 'Back to Packaging' }).tap()

      const premiereWord = await page.evaluate(() => new Date(2026, 8, 15, 18, 0).toLocaleString([], { dateStyle: 'long', timeStyle: 'short' }))
      await page.locator('.phone-item').filter({ hasText: 'Premiere time' }).first().locator('.phone-item__main').tap()
      await expectBar(page, 'Premiere time', size)
      const input = page.locator('#pk-phone-premiere')
      await expect(input).toHaveValue('2026-09-15T18:00')
      await expect(page.getByText(premiereWord)).toHaveCount(0)
    })

    test('the two checks: none found, and the story spine as a read-only list (§7.11)', async ({ page }) => {
      await openPackaging(page)
      await page.locator('.phone-item').filter({ hasText: 'Arabic rendering check' }).first().locator('.phone-item__main').tap()
      await expectBar(page, 'Arabic rendering check', size)
      await expect(page.getByText('None found')).toBeVisible()
      await expect(page.getByText('No hidden characters and no number that readers see turned round in your packaging text.')).toBeVisible()
      await bar(page).getByRole('button', { name: 'Back to Packaging' }).tap()

      await page.locator('.phone-item').filter({ hasText: 'Story spine' }).first().locator('.phone-item__main').tap()
      await expectBar(page, 'Story spine', size)
      await expect(page.locator('.phone-instrument .phone-group .phone-item').first()).toBeVisible()
      await expectNoSidewaysScroll(page, 'the Story spine screen')
    })

    test('the preview, pushed from More: the surfaces one under another, the writer\'s own screen first (§7.11)', async ({ page }) => {
      await openPackaging(page)
      await bar(page).getByRole('button', { name: 'More' }).tap()
      await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Preview' }).tap()
      await expectBar(page, 'Preview', size, { noMore: true })
      const headings = page.locator('.phone-instrument .phone-group__heading')
      const words = await headings.allInnerTexts()
      // Footnote 13: a group's heading is shown in capitals in English (rows.tsx).
      expect(words.slice(0, 3)).toEqual(['MOBILE', 'THUMBNAIL ONLY', 'SEARCH'])
      await expect(page.locator('.pk-frame').first()).toBeVisible()
      await expectNoSidewaysScroll(page, 'the Preview screen')
    })

    test('mirrored as a right-to-left interface would lay it out, the overview holds what it shows (chrome mirroring, phone-frames.spec.ts\'s own way)', async ({ page }) => {
      await openPackaging(page)
      for (const direction of ['ltr', 'rtl'] as const) {
        await page.evaluate((dir) => {
          document.documentElement.dir = dir
        }, direction)
        await expectNoSidewaysScroll(page, `the Packaging overview, ${direction}`)
        near((await boxOf(bar(page))).x, 0, `the bar starts at the edge, ${direction}`)
      }
      await page.evaluate(() => {
        document.documentElement.dir = 'ltr'
      })
    })

    test('a writer\'s own Arabic in a title redraws the frame in its own direction, no sideways scroll', async ({ page }) => {
      await openPackaging(page)
      await group(page, 'Title').locator('.pk-candidate').nth(1).locator('.phone-item__main').tap()
      const field = await expectField(page, 'Title')
      await field.fill('كلمة عربية قديمة')
      await expect(page.locator('.phone-frame-card').getByText('كلمة عربية قديمة')).toBeVisible()
      expect(await field.evaluate((element) => getComputedStyle(element).direction)).toBe('rtl')
      await expectNoSidewaysScroll(page, "a title's own screen, Arabic typed")
    })
  })
}

/** Each screen at 390×844, beside its mock (not committed). */
test.describe('pictures at 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  const dir = 'e2e-shots/p3c'

  test('every screen', async ({ page }, info) => {
    mkdirSync(dir, { recursive: true })
    const shot = (name: string) => page.screenshot({ path: `${dir}/${name}-${info.project.name}.png`, fullPage: false })
    await openPackaging(page)
    await shot('53-packaging')
    await group(page, 'Title').locator('.pk-candidate').nth(1).locator('.phone-item__main').tap()
    await shot('54-title-typing')
    await page.getByRole('button', { name: 'Back to Packaging' }).tap()
    await page.locator('.phone-item').filter({ hasText: 'Description' }).first().locator('.phone-item__main').tap()
    await shot('55-description')
    await page.getByRole('button', { name: 'Back to Packaging' }).tap()
    await page.locator('.phone-item').filter({ hasText: 'Chapters' }).first().locator('.phone-item__main').tap()
    await shot('56-chapters')
    await page.getByRole('button', { name: 'Back to Packaging' }).tap()
    await bar(page).getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Preview' }).tap()
    await shot('57-preview')
  })
})

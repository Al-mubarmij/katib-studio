/**
 * THE SMALL FORMS, ON A PHONE (ADR 0259 point 11): the message's count stands under its words as they are typed,
 * Preview is the phone or the inbox, Properties has the day, the hour, the names and the room, and another page
 * of the kind opens over the one being written. The desk's half is `smallForms.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { shot as both } from './approveHelpers'
import { openDocumentMore, tapWords } from './phoneDocument'
import { boxOf, expectInsideWindow, expectNoSidewaysScroll, MIN_TARGET, openProjectByTouch, openProjectRow, PHONE_SIZES, toProjectScreen } from './phoneHelpers'
import { LANGUAGES, SMALL, writeSmall, type Language } from './smallFormsSeed'

const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await both(page, name, undefined, 'C9-10')
}
async function open(page: Page, language: Language, title: string) {
  page.setDefaultTimeout(15_000)
  await writeSmall(page, language)
  await openProjectByTouch(page, SMALL[language].project)
  await toProjectScreen(page)
  await openProjectRow(page, title)
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  // A finger that opened the page is not back on it at once: the two would be one double tap.
  await page.waitForTimeout(600)
}
const more = async (page: Page, row: string) => {
  const menu = await openDocumentMore(page)
  const own = (within: Page | typeof menu) => within.getByRole('menuitemcheckbox', { name: row, exact: true }).or(within.getByRole('menuitem', { name: row, exact: true }))
  if ((await own(menu).count()) === 0) await menu.getByRole('menuitem', { name: 'View options', exact: true }).tap()
  await own(page).first().tap()
}
const done = (page: Page) => page.getByRole('dialog').last().getByRole('button', { name: /^(Done|Close|Hide)/ }).last().tap()
/** A row of Properties, its page, what is typed there, and back. */
async function answer(page: Page, label: string, words: string) {
  await page.getByRole('dialog').last().locator('.phone-item__main').filter({ hasText: label }).last().tap()
  await page.getByRole('dialog').last().getByRole('textbox', { name: label }).last().fill(words)
  await page.getByRole('dialog').last().getByRole('button', { name: /^Back/ }).last().tap()
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = SMALL[language]

      test(`${language}: a message by phone, its count and its phone`, async ({ page }) => {
        await open(page, language, w.text.title)
        await page.locator('.ProseMirror [data-section-id="w0"] p').last().tap()
        await page.waitForTimeout(200)
        await page.keyboard.insertText(w.text.long)
        const count = page.locator('.ProseMirror .tv-under')
        await expect(count).toHaveText(w.counts.long)
        await expectInsideWindow(page)
        await expectNoSidewaysScroll(page, 'a message and its count')
        await shot(page, `${language}-${size.width}-message`)
        await more(page, 'Properties')
        await answer(page, 'From', w.from)
        await answer(page, 'Goes to', w.list)
        await shot(page, `${language}-${size.width}-message-properties`)
        await done(page)
        await more(page, 'Preview')
        const seen = page.getByRole('dialog').last()
        await expect(seen.locator('.sent-from')).toHaveText(w.from)
        await expect(seen.locator('.sent-second').first()).toBeVisible()
        await shot(page, `${language}-${size.width}-message-phone`)
      })

      test(`${language}: an email's inbox, with a name and without`, async ({ page }) => {
        await open(page, language, w.emails[0][0])
        await tapWords(page.locator('.ProseMirror p').first())
        await page.waitForTimeout(200)
        await more(page, 'Properties')
        const sheet = page.getByRole('dialog').last()
        await sheet.getByLabel('Example', { exact: true }).fill(w.example)
        await sheet.getByLabel('If missing', { exact: true }).fill(w.missing)
        expect((await boxOf(sheet.getByLabel('If missing', { exact: true }))).height).toBeGreaterThanOrEqual(MIN_TARGET)
        await shot(page, `${language}-${size.width}-inbox-properties`)
        await done(page)
        await more(page, 'Preview')
        const seen = page.getByRole('dialog').last()
        await expect(seen.locator('.sent-subject')).toHaveText([w.seen.known, w.seen.unknown])
        await expectInsideWindow(page)
        await expectNoSidewaysScroll(page, 'the inbox')
        await shot(page, `${language}-${size.width}-inbox`)
      })

      test(`${language}: the picture's words, its other version, and a string's room`, async ({ page }) => {
        await open(page, language, 'B-1')
        await more(page, 'Preview')
        const seen = page.getByRole('dialog').last()
        await expect(seen.locator('.ad-card__image')).toHaveText(w.picture[0])
        await shot(page, `${language}-${size.width}-ad`)
        await done(page)
        await more(page, 'Compare with another page')
        await expect(page.getByRole('dialog').last().locator('.cmp-other')).not.toHaveCount(0)
        await expectNoSidewaysScroll(page, 'two versions')
        await shot(page, `${language}-${size.width}-versions`)
        await done(page)

        await toProjectScreen(page)
        await openProjectRow(page, 'Checkout')
        await page.waitForTimeout(600)
        await tapWords(page.locator('.ProseMirror [data-section-id="s0"] p').first())
        await page.waitForTimeout(200)
        await more(page, 'Properties')
        await answer(page, 'Room', '18')
        await expect(page.getByRole('dialog').last()).toContainText(w.room)
        await expect(page.getByRole('dialog').last()).toContainText(w.over)
        await shot(page, `${language}-${size.width}-room`)
        await done(page)
        await expect(page.locator('.ProseMirror .tv-under')).toHaveText(`${w.otherLanguage.language}: ${w.over}`)
        await expectNoSidewaysScroll(page, 'a string over its room')
      })
    }
  })

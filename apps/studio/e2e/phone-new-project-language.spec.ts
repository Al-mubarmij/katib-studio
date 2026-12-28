/**
 * A PROJECT'S LANGUAGE IS CHOSEN WHEN THE PROJECT IS MADE, ON A PHONE (the owner's ruling of
 * 2026-09-26). The desk's half is `new-project-language.spec.ts`.
 *
 * The create button's New menu opens the New project window, a full-height sheet (the phone
 * design's §4.3, mock 06; `reference/patterns/a-create-button-and-its-menu.md`,
 * `a-window-on-a-phone.md`): Cancel and Create in its top bar, the kinds as rows, each its name
 * over its line from the pack, with a tick on the picked one, and Language as one row showing the
 * choice, which pushes File ▸ Language's rows inside the window with Back. It opens on the last
 * language chosen or, before any, the device's.
 *
 * Each check runs at 375×812 and 430×932, in the Pixel (Chromium) and iPhone (WebKit)
 * profiles, and makes an Arabic project and an English one.
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { seedStructure, wordInLanguage } from '@katib/core'
import { PROJECT_LANGUAGE_CHOICES, formatFor, landingSeed, listOfferedProjectTypes, projectTypeFor } from '@katib/packs'
import { MIN_TARGET, PHONE_SIZES, boxOf, expectInsideWindow, expectRows, openStudio, openTheDocument, topBarOf } from './phoneHelpers'

const LANGUAGES = PROJECT_LANGUAGE_CHOICES.map((choice) => choice.label)
// The kinds of piece; what starts from material has a list of its own under them (ADR 0261).
const PIECES = listOfferedProjectTypes().filter((type) => !type.fromMaterial)
const TYPES = PIECES.map((type) => type.label)

function pageWordsIn(language: string) {
  const seed = landingSeed(projectTypeFor('project.long-video'))
  if (!seed) throw new Error('the video type has no landing document')
  return {
    title: wordInLanguage({ label: seed.title, labels: seed.titleLabels }, language),
    sections: seedStructure(formatFor('format.long-video'), language).map((part) => part.title),
  }
}

/** The window, whichever page of it shows (its name is the page's: "New project", "Language"). */
const newProjectSheet = (page: Page) => page.locator('.phone-new-project[role="dialog"]')
const languageRow = (sheet: Locator) => sheet.locator('button.phone-choice')
const languageAnswer = (sheet: Locator) => languageRow(sheet).locator('.phone-choice__answer')
/** A row of the kinds or of the languages, by its first line. */
const rowNamed = (list: Locator, label: string) =>
  list.locator('label.phone-option').filter({ has: list.page().locator('.phone-item__line1', { hasText: new RegExp(`^${label}$`) }) })

/** The create button, its New menu, then the window it opens. */
async function openSheet(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: 'New project' }).tap()
  await page.getByRole('menu', { name: 'New' }).getByRole('menuitem', { name: 'New project…' }).tap()
  const sheet = newProjectSheet(page)
  await expect(sheet).toBeVisible()
  await expect(sheet).toHaveAccessibleName('New project')
  return sheet
}

/** Language's row, then a language, then back on the window's form with it chosen. */
async function chooseLanguage(sheet: Locator, label: string): Promise<void> {
  await languageRow(sheet).tap()
  const languages = sheet.getByRole('group', { name: 'Language' })
  await expect(languages).toBeVisible()
  await rowNamed(languages, label).tap()
  await expect(languages).toBeHidden()
  await expect(languageAnswer(sheet)).toHaveText(label)
}

async function expectPageIn(page: Page, language: 'ar' | 'en'): Promise<void> {
  const words = pageWordsIn(language)
  // The document's name is the top bar's title (the page draws no line for it).
  await expect(topBarOf(page).getByRole('heading', { level: 1 })).toHaveText(words.title)
  await expect(page.locator('.ProseMirror .pc-heading-text')).toHaveText(words.sections)
  const direction = language === 'ar' ? 'rtl' : 'ltr'
  const lines = page.locator('.ProseMirror .pc-heading-line')
  for (let i = 0; i < words.sections.length; i++) {
    if (!words.sections[i]) continue
    expect(await lines.nth(i).evaluate((el) => getComputedStyle(el).direction)).toBe(direction)
  }
  const first = page.locator('.ProseMirror .pc-para').first()
  await first.tap()
  await page.waitForTimeout(120)
  await page.keyboard.insertText(language === 'ar' ? 'هذه أول فقرة في الحلقة.' : 'The first line of the episode.')
  expect(await first.evaluate((el) => getComputedStyle(el).direction)).toBe(direction)
}

for (const size of PHONE_SIZES) {
  test.describe(`at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('the New menu opens the window as a full-height sheet: Cancel and Create on top, the kinds with a tick, Language one row', async ({
      page,
    }) => {
      await openStudio(page)
      const sheet = await openSheet(page)
      // Full width and full height, its foot on the window's foot.
      const box = await boxOf(sheet)
      expect(box.x).toBeLessThanOrEqual(0.5)
      expect(box.width).toBeGreaterThanOrEqual(size.width - 0.5)
      expect(Math.abs(box.y + box.height - size.height)).toBeLessThanOrEqual(1)
      expect(box.height).toBeGreaterThan(size.height * 0.85)
      // Cancel at the top bar's leading edge, the title, Create at the trailing edge.
      const cancel = await boxOf(sheet.getByRole('button', { name: 'Cancel' }))
      const title = await boxOf(sheet.getByRole('heading', { name: 'New project' }))
      const create = await boxOf(sheet.getByRole('button', { name: 'Create' }))
      expect(cancel.x + cancel.width).toBeLessThanOrEqual(title.x + 0.5)
      expect(title.x + title.width).toBeLessThanOrEqual(create.x + 0.5)
      for (const target of [cancel, create]) expect(target.height).toBeGreaterThanOrEqual(MIN_TARGET)
      await expect(sheet.getByRole('button', { name: 'Close' })).toHaveCount(0)
      // The kinds as rows, each its name over the pack's line, the first ticked; no pop-up menu.
      const kinds = sheet.getByRole('group', { name: 'Project type' })
      for (const [index, type] of TYPES.entries()) {
        await expect(rowNamed(kinds, type).locator('input')).toBeChecked({ checked: index === 0 })
        await expect(rowNamed(kinds, type).locator('.phone-item__check')).toBeVisible({ visible: index === 0 })
        await expect(rowNamed(kinds, type).locator('.phone-item__line2')).toHaveText(PIECES[index]!.blurb)
      }
      await expectRows(kinds.locator('label.phone-option'))
      await expect(sheet.getByRole('combobox')).toHaveCount(0)
      // Language: one row showing the device's language, which pushes its list inside the window.
      await expect(languageAnswer(sheet)).toHaveText('English')
      await languageRow(sheet).tap()
      await expect(sheet).toHaveAccessibleName('Language')
      const languages = sheet.getByRole('group', { name: 'Language' })
      await expect(languages.locator('.phone-item__line1')).toHaveText(LANGUAGES)
      await expect(rowNamed(languages, 'English').locator('input')).toBeChecked()
      await expect(sheet.getByRole('button', { name: 'Back to New project' })).toBeVisible()
      await expectRows(languages.locator('label.phone-option'))
      await expectInsideWindow(page, [sheet])
      await sheet.getByRole('button', { name: 'Back to New project' }).tap()
      await expect(languages).toBeHidden()
      await expect(kinds).toBeVisible()
    })

    test('Arabic, then Create, makes an Arabic project; the next sheet opens on Arabic, and English makes an English one', async ({
      page,
    }) => {
      await openStudio(page)
      let sheet = await openSheet(page)
      await chooseLanguage(sheet, 'Arabic')
      await sheet.getByRole('button', { name: 'Create' }).tap()
      await expect(sheet).toBeHidden()
      await openTheDocument(page)
      await expectPageIn(page, 'ar')

      await openStudio(page)
      sheet = await openSheet(page)
      await expect(languageAnswer(sheet)).toHaveText('Arabic')
      await chooseLanguage(sheet, 'English')
      await sheet.getByRole('button', { name: 'Create' }).tap()
      await openTheDocument(page)
      await expectPageIn(page, 'en')
    })

    test('Cancel closes the sheet and makes nothing; so does the browser\'s Back', async ({ page }) => {
      await openStudio(page)
      let sheet = await openSheet(page)
      await chooseLanguage(sheet, 'Arabic')
      await sheet.getByRole('button', { name: 'Cancel' }).tap()
      await expect(sheet).toBeHidden()
      await expect(page.getByText('No projects yet.', { exact: true })).toBeVisible()
      sheet = await openSheet(page)
      // Cancel remembered nothing.
      await expect(languageAnswer(sheet)).toHaveText('English')
      await page.goBack()
      await expect(sheet).toBeHidden()
      await expect(page.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
    })
  })
}

test.describe('on a device whose first language is Arabic', () => {
  test.use({ locale: 'ar-EG', viewport: PHONE_SIZES[0] })

  test('the sheet opens on Arabic, and Create makes an Arabic project', async ({ page }) => {
    await openStudio(page)
    const sheet = await openSheet(page)
    await expect(languageAnswer(sheet)).toHaveText('Arabic')
    await sheet.getByRole('button', { name: 'Create' }).tap()
    await openTheDocument(page)
    await expectPageIn(page, 'ar')
  })
})

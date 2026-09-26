/**
 * A PROJECT'S LANGUAGE IS CHOSEN WHEN THE PROJECT IS MADE, ON A PHONE (the owner's ruling of
 * 2026-09-26). The desk's half is `new-project-language.spec.ts`.
 *
 * The create button opens the New project window as a full-height sheet
 * (`reference/patterns/a-create-button-and-its-menu.md`, `a-window-on-a-phone.md`): Cancel and
 * Create in its top bar, the kinds as rows with a tick on the picked one, and Language as one
 * row showing the choice, which opens File ▸ Language's rows in place with Back. It opens on the
 * last language chosen or, before any, the device's.
 *
 * Each check runs at 375×812 and 430×932, in the Pixel (Chromium) and iPhone (WebKit)
 * profiles, and makes an Arabic project and an English one.
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { seedStructure, wordInLanguage } from '@katib/core'
import { PROJECT_LANGUAGE_CHOICES, formatFor, landingSeed, listOfferedProjectTypes, projectTypeFor } from '@katib/packs'
import { MIN_TARGET, PHONE_SIZES, boxOf, expectInsideWindow, expectRows, openStudio, topBarOf } from './phoneHelpers'

const LANGUAGES = PROJECT_LANGUAGE_CHOICES.map((choice) => choice.label)
const TYPES = listOfferedProjectTypes().map((type) => type.label)

function pageWordsIn(language: string) {
  const seed = landingSeed(projectTypeFor('project.long-video'))
  if (!seed) throw new Error('the video type has no landing document')
  return {
    title: wordInLanguage({ label: seed.title, labels: seed.titleLabels }, language),
    sections: seedStructure(formatFor('format.long-video'), language).map((part) => part.title),
  }
}

const newProjectSheet = (page: Page) => page.getByRole('dialog', { name: 'New project' })
const languageRow = (sheet: Locator) => sheet.locator('#np-language-row')
/** A row of the kinds or of the languages, by its words. */
const rowNamed = (list: Locator, label: string) => list.locator('label.np-choice').filter({ hasText: new RegExp(`^${label}$`) })

/** The create button, then the sheet it opens. */
async function openSheet(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: 'New project' }).tap()
  const sheet = newProjectSheet(page)
  await expect(sheet).toBeVisible()
  return sheet
}

/** Language's row, then a language, then back on the sheet's first list with it chosen. */
async function chooseLanguage(sheet: Locator, label: string): Promise<void> {
  await languageRow(sheet).tap()
  const languages = sheet.getByRole('radiogroup', { name: 'Language' })
  await expect(languages).toBeVisible()
  await rowNamed(languages, label).tap()
  await expect(languages).toBeHidden()
  await expect(languageRow(sheet)).toHaveText(`Language ${label}`)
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

    test('the create button opens the window as a full-height sheet: Cancel and Create on top, the kinds with a tick, Language one row', async ({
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
      // The kinds as rows, the first ticked; no pop-up menu.
      const kinds = sheet.getByRole('radiogroup', { name: 'Project type' })
      for (const [index, type] of TYPES.entries()) {
        await expect(sheet.getByRole('radio', { name: type, exact: true })).toBeChecked({ checked: index === 0 })
        await expect(rowNamed(kinds, type).locator('.np-choice__tick')).toBeVisible({ visible: index === 0 })
      }
      await expectRows(kinds.locator('label.np-choice'))
      await expect(sheet.getByRole('combobox')).toHaveCount(0)
      // Language: one row showing the device's language, which opens its list in place.
      await expect(languageRow(sheet)).toHaveText('Language English')
      await languageRow(sheet).tap()
      const languages = sheet.getByRole('radiogroup', { name: 'Language' })
      await expect(languages.locator('.np-choice__name')).toHaveText(LANGUAGES)
      await expect(sheet.getByRole('radio', { name: 'English', exact: true })).toBeChecked()
      await expect(sheet.getByRole('button', { name: 'Back to New project' })).toBeVisible()
      await expectRows(languages.locator('label.np-choice'))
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
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
      await expectPageIn(page, 'ar')

      await openStudio(page)
      sheet = await openSheet(page)
      await expect(languageRow(sheet)).toHaveText('Language Arabic')
      await chooseLanguage(sheet, 'English')
      await sheet.getByRole('button', { name: 'Create' }).tap()
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
      await expectPageIn(page, 'en')
    })

    test('Cancel closes the sheet and makes nothing; so does the browser\'s Back', async ({ page }) => {
      await openStudio(page)
      let sheet = await openSheet(page)
      await chooseLanguage(sheet, 'Arabic')
      await sheet.getByRole('button', { name: 'Cancel' }).tap()
      await expect(sheet).toBeHidden()
      await expect(page.getByText('No projects yet — make your first one.', { exact: true })).toBeVisible()
      sheet = await openSheet(page)
      // Cancel remembered nothing.
      await expect(languageRow(sheet)).toHaveText('Language English')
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
    await expect(languageRow(sheet)).toHaveText('Language Arabic')
    await sheet.getByRole('button', { name: 'Create' }).tap()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    await expectPageIn(page, 'ar')
  })
})

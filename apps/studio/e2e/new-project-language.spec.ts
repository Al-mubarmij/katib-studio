/**
 * A PROJECT'S LANGUAGE IS CHOSEN WHEN THE PROJECT IS MADE (the owner's ruling of 2026-09-26:
 * "language should be chosen when the project is created ... it's just an option to be
 * selected before creating the project"), on the desk. The phone's half is
 * `phone-new-project-language.spec.ts`.
 *
 * The precedent is Pages' template chooser, with Xcode's, Android Studio's and Final Cut's New
 * Project (`reference/patterns/a-create-button-and-its-menu.md`): the library's New project
 * button and File ▸ New project… open one window, the kinds with the first picked, a Language
 * pop-up of File ▸ Language's rows at its foot, then Cancel and Create. It opens on the last
 * language chosen or, before any, the device's: Arabic when the device's first language is
 * Arabic, English otherwise. Enter creates and Escape cancels.
 *
 * Keyboard only, as a writer with no mouse makes a project. Each check makes a project in
 * Arabic and one in English and reads both off the screen.
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { seedStructure, wordInLanguage } from '@katib/core'
import { PROJECT_LANGUAGE_CHOICES, formatFor, landingSeed, listOfferedProjectTypes, projectTypeFor } from '@katib/packs'
import { openLibrary } from './library'

const LANGUAGES = PROJECT_LANGUAGE_CHOICES.map((choice) => choice.label)
const TYPES = listOfferedProjectTypes().map((type) => type.label)

/** What a new video project's page says, in `language`, from the records the app reads. */
function pageWordsIn(language: string) {
  const seed = landingSeed(projectTypeFor('project.long-video'))
  if (!seed) throw new Error('the video type has no landing document')
  return {
    title: wordInLanguage({ label: seed.title, labels: seed.titleLabels }, language),
    sections: seedStructure(formatFor('format.long-video'), language).map((part) => part.title),
  }
}

const newProjectWindow = (page: Page) => page.getByRole('dialog', { name: 'New project' })
const languagePopUp = (window: Locator) => window.getByRole('combobox', { name: 'Language' })
const languageButton = (page: Page) => page.locator('.ed-statusbar .ed-statusbar-language')

/** Safari moves Tab only between text fields unless Option is held; Option+Tab is its own
 *  way to every control (`tooltip.spec.ts`, ADR 0142). */
const tabKey = (page: Page) => (page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab')
async function tab(page: Page, back = false): Promise<void> {
  const key = tabKey(page)
  await page.keyboard.press(back ? key.replace('Tab', 'Shift+Tab') : key)
}

/** The label of the menu row that has the keyboard. */
const focusedRow = (page: Page) =>
  page.evaluate(() => document.activeElement?.querySelector('.ed-menu-label')?.textContent ?? '')

async function arrowDownTo(page: Page, label: string): Promise<void> {
  for (let i = 0; i < 30 && (await focusedRow(page)) !== label; i++) await page.keyboard.press('ArrowDown')
  expect(await focusedRow(page)).toBe(label)
}

/** The library's New project button, pressed from the keyboard. */
async function openFromLibrary(page: Page): Promise<Locator> {
  const button = page.getByRole('button', { name: 'New project' })
  await button.focus()
  await page.keyboard.press('Enter')
  const window = newProjectWindow(page)
  await expect(window).toBeVisible()
  return window
}

/**
 * Pick a language in the pop-up from the keyboard, by type-ahead, as a closed pop-up takes it:
 * typing a row's first letters selects it, and one letter typed again moves to the next row
 * that begins with it. "English" begins one row. "Arabic" begins four, so the writer types
 * "Au" (Automatic, the first row), lets the type-ahead's second pass, and types "A" once more,
 * which moves to the next row: Arabic.
 */
async function typeLanguage(page: Page, window: Locator, label: 'Arabic' | 'English', id: string): Promise<void> {
  await expect(languagePopUp(window)).toBeFocused()
  if (label === 'Arabic') {
    await page.keyboard.type('Au')
    await expect(languagePopUp(window)).toHaveValue('automatic')
    await page.waitForTimeout(1100)
    await page.keyboard.type('A')
  } else {
    await page.keyboard.type(label)
  }
  await expect(languagePopUp(window)).toHaveValue(id)
}

/** The open document's name, in the bar above the page (the page draws no line for it). */
const documentName = (page: Page) => page.locator('.ed-topbar .ed-document-name')

/** The page reads in `language`'s words and runs in its direction. */
async function expectPageIn(page: Page, language: 'ar' | 'en'): Promise<void> {
  const words = pageWordsIn(language)
  await expect(documentName(page)).toHaveText(words.title)
  await expect(page.locator('.ProseMirror .pc-heading-text')).toHaveText(words.sections)
  const direction = language === 'ar' ? 'rtl' : 'ltr'
  const lines = page.locator('.ProseMirror .pc-heading-line')
  for (let i = 0; i < words.sections.length; i++) {
    if (!words.sections[i]) continue
    expect(await lines.nth(i).evaluate((el) => getComputedStyle(el).direction)).toBe(direction)
  }
  // The caret is already in the first line (Help's first page): the writer types.
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.keyboard.insertText(language === 'ar' ? 'هذه أول فقرة في الحلقة.' : 'The first line of the episode.')
  const first = page.locator('.ProseMirror .pc-para').first()
  expect(await first.evaluate((el) => getComputedStyle(el).direction)).toBe(direction)
  await expect(languageButton(page)).toHaveText(language === 'ar' ? 'Arabic' : 'English')
}

test.describe('the New project window, on the desk, by keyboard', () => {
  test('the library\'s New project: the kinds, the first picked, and the Language on the device\'s English; Arabic, then Create, makes an Arabic project', async ({
    page,
  }) => {
    await openLibrary(page)
    const window = await openFromLibrary(page)
    // The kinds, the first picked, with the keyboard on it.
    const kinds = window.getByRole('radio')
    await expect(kinds).toHaveCount(TYPES.length)
    for (const [index, type] of TYPES.entries()) {
      await expect(window.getByRole('radio', { name: type, exact: true })).toBeChecked({ checked: index === 0 })
    }
    await expect(window.getByRole('radio', { name: TYPES[0]!, exact: true })).toBeFocused()
    // File ▸ Language's own rows, in its words and order, on the device's language.
    await expect(languagePopUp(window).locator('option')).toHaveText(LANGUAGES)
    await expect(languagePopUp(window)).toHaveValue('en')
    // The chrome stays English.
    await expect(window).not.toContainText(/\p{Script=Arabic}/u)
    // Pages' layout: the pop-up at the foot's leading edge, Cancel then Create at the trailing edge.
    const popUp = (await languagePopUp(window).boundingBox())!
    const cancel = (await window.getByRole('button', { name: 'Cancel' }).boundingBox())!
    const create = (await window.getByRole('button', { name: 'Create' }).boundingBox())!
    const lastKind = (await kinds.last().boundingBox())!
    expect(popUp.x + popUp.width).toBeLessThanOrEqual(cancel.x)
    expect(cancel.x + cancel.width).toBeLessThanOrEqual(create.x)
    expect(popUp.y).toBeGreaterThan(lastKind.y + lastKind.height)
    await expect(window.getByRole('button', { name: 'Close' })).toHaveCount(0)

    // Tab to the Language, type Arabic; Tab past Cancel to Create, Enter.
    await tab(page)
    await typeLanguage(page, window, 'Arabic', 'ar')
    await tab(page)
    await expect(window.getByRole('button', { name: 'Cancel' })).toBeFocused()
    await tab(page)
    await expect(window.getByRole('button', { name: 'Create' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(window).toBeHidden()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    await expectPageIn(page, 'ar')
  })

  test('File ▸ New project… opens the same window on the last choice; the arrows pick the kind and Enter on it makes it in English', async ({
    page,
  }) => {
    await openLibrary(page)
    const first = await openFromLibrary(page)
    await tab(page)
    await typeLanguage(page, first, 'Arabic', 'ar')
    await tab(page, true)
    await expect(first.getByRole('radio', { name: TYPES[0]!, exact: true })).toBeFocused()
    await page.keyboard.press('Enter')
    await expectPageIn(page, 'ar')

    // The menu bar, by keyboard: File, down to New project…, Enter.
    const file = page.getByRole('menuitem', { name: 'File', exact: true })
    await file.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('menu', { name: 'File' })).toBeVisible()
    await arrowDownTo(page, 'New project…')
    await page.keyboard.press('Enter')
    const window = newProjectWindow(page)
    await expect(window).toBeVisible()
    await expect(page.getByRole('menu', { name: 'File' })).toBeHidden()
    // The last choice, remembered.
    await expect(languagePopUp(window)).toHaveValue('ar')
    await tab(page)
    await typeLanguage(page, window, 'English', 'en')
    await tab(page, true)
    // The arrows move the pick between the kinds.
    const [firstType, secondType] = [TYPES[0]!, TYPES[1]!]
    await page.keyboard.press('ArrowDown')
    await expect(window.getByRole('radio', { name: secondType, exact: true })).toBeChecked()
    await page.keyboard.press('ArrowUp')
    await expect(window.getByRole('radio', { name: firstType, exact: true })).toBeChecked()
    await expect(window.getByRole('radio', { name: firstType, exact: true })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(window).toBeHidden()
    await expectPageIn(page, 'en')
  })

  test('Escape closes the window and makes nothing; the keyboard goes back to New project', async ({ page }) => {
    await openLibrary(page)
    const window = await openFromLibrary(page)
    await tab(page)
    await typeLanguage(page, window, 'Arabic', 'ar')
    await page.keyboard.press('Escape')
    await expect(window).toBeHidden()
    await expect(page.getByRole('button', { name: 'New project' })).toBeFocused()
    await expect(page.getByText('No projects yet', { exact: false })).toBeVisible()
    // Nothing was remembered: the next window opens on the device's language.
    await page.keyboard.press('Enter')
    await expect(languagePopUp(newProjectWindow(page))).toHaveValue('en')
  })

  test('after it is made, File ▸ Language and the status bar still change it', async ({ page }) => {
    await openLibrary(page)
    await openFromLibrary(page)
    await page.keyboard.press('Enter')
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    const status = languageButton(page)
    await expect(status).toHaveText('English')
    await status.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('menu', { name: 'Language' })).toBeVisible()
    await arrowDownTo(page, 'Arabic')
    await page.keyboard.press('Enter')
    await expect(status).toHaveText('Arabic')
    const words = pageWordsIn('ar')
    await expect(documentName(page)).toHaveText(words.title)
    await expect(page.locator('.ProseMirror .pc-heading-text')).toHaveText(words.sections)
  })
})

test.describe('on a device whose first language is Arabic', () => {
  test.use({ locale: 'ar-EG' })

  test('the window opens on Arabic, and Enter makes an Arabic project', async ({ page }) => {
    expect(await page.evaluate(() => navigator.languages[0])).toMatch(/^ar/)
    await openLibrary(page)
    const window = await openFromLibrary(page)
    await expect(languagePopUp(window)).toHaveValue('ar')
    await page.keyboard.press('Enter')
    await expect(window).toBeHidden()
    await expectPageIn(page, 'ar')
  })
})

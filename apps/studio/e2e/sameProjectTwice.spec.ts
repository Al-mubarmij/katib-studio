/**
 * THE SAME PROJECT OPEN TWICE (T0, ADR 0256), in a real browser: two pages of one context are
 * two tabs over the same IndexedDB, `localStorage` and Web Locks, which the unit tests' two doors
 * in one page cannot prove (`sameProjectTwice.test.tsx`). The second tab is told the project is
 * open in another tab; a Save over work the other tab saved since stops and asks, and Save
 * anyway and Revert each do what they say. An English project and an Arabic one.
 */
import { expect, test, type Page } from '@playwright/test'
import { focusCanvas } from './helpers'
import { openLibrary } from './library'

const WORDS = {
  en: { language: 'English', first: 'The first line.', here: 'Written in the first tab.', there: 'Written in the second tab.', again: 'The first tab again.', thereAgain: 'The second tab again.' },
  ar: { language: 'Arabic', first: 'هذا أول سطر.', here: 'كُتب هذا في النافذة الأولى.', there: 'كُتب هذا في النافذة الثانية.', again: 'النافذة الأولى مرة أخرى.', thereAgain: 'النافذة الثانية مرة أخرى.' },
} as const

const OPEN_ELSEWHERE = 'This project is open in another tab.'

// The studio has one toast. In Firefox the service worker's first install in the second tab
// raises "A new version of Katib Studio is ready." over it, a fact of a fresh browser profile,
// so the worker is kept out, as `phone-windows.spec.ts` keeps it out.
test.use({ serviceWorkers: 'block' })

/** A new video project in `language`, open on the page. */
async function newProjectIn(page: Page, language: 'en' | 'ar'): Promise<void> {
  await openLibrary(page)
  await page.getByRole('button', { name: 'New project' }).click()
  const window = page.getByRole('dialog', { name: 'New project' })
  await window.getByRole('combobox', { name: 'Language' }).selectOption({ label: WORDS[language].language })
  await window.getByRole('button', { name: 'Create' }).click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

/** Words put in at the caret, whole, as a keyboard's composed text arrives (`anotherTab.spec.ts`). */
async function write(page: Page, words: string): Promise<void> {
  await focusCanvas(page)
  await page.keyboard.press('ControlOrMeta+End')
  await page.keyboard.insertText(` ${words}`)
}

const save = (page: Page) => page.keyboard.press('ControlOrMeta+S')
/** The Save has written: the status bar has passed "Unsaved changes" and "Saving…". */
async function saved(page: Page): Promise<void> {
  await expect(page.getByText('Unsaved changes')).toHaveCount(0)
  await expect(page.getByText('Saving…')).toHaveCount(0)
}
const page$ = (page: Page) => page.locator('.ProseMirror').first()
const question = (page: Page) => page.getByRole('dialog', { name: 'Document changed' })

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]

  test(`the same project open twice (${language}): the second tab is told, and a Save over newer work asks`, async ({ page }) => {
    await newProjectIn(page, language)
    await write(page, words.first)
    await save(page)
    await saved(page)

    // The second tab opens the same project and is told; the first is not.
    const there = await page.context().newPage()
    await openLibrary(there)
    await there.locator('.project-card .project-open').first().click()
    await expect(page$(there)).toContainText(words.first)
    await expect(there.getByText(OPEN_ELSEWHERE)).toBeVisible()
    await expect(page.getByText(OPEN_ELSEWHERE)).toHaveCount(0)

    // Both write; the second saves first. The first tab's Save stops and asks, and writes nothing.
    await write(page, words.here)
    await write(there, words.there)
    await save(there)
    await saved(there)
    await page.bringToFront()
    await save(page)
    const asked = question(page)
    await expect(asked).toBeVisible()
    await expect(asked).toContainText('This document has been changed in another tab since you opened or saved it.')
    await expect(asked.getByRole('button')).toHaveText(['Close', 'Cancel', 'Revert', 'Save anyway'])
    // The keyboard is on Cancel, so Enter loses nothing; Escape is Cancel too.
    await expect(asked.getByRole('button', { name: 'Cancel' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(asked).toHaveCount(0)
    await expect(page$(page)).toContainText(words.here)

    // Asked again, Save anyway: the first tab's page is saved, and the second, with nothing
    // waiting for Save, shows it.
    await save(page)
    await question(page).getByRole('button', { name: 'Save anyway' }).click()
    await expect(question(page)).toHaveCount(0)
    await saved(page)
    await expect(page$(there)).toContainText(words.here)
    await expect(page$(there)).not.toContainText(words.there)

    // The other way round: the first tab saves its own page without being asked, and the
    // second tab's Save over it asks; Revert shows the first tab's words there.
    await write(there, words.thereAgain)
    await page.bringToFront()
    await write(page, words.again)
    await save(page)
    await saved(page)
    await expect(question(page)).toHaveCount(0)
    await there.bringToFront()
    await save(there)
    await expect(question(there)).toBeVisible()
    await question(there).getByRole('button', { name: 'Revert' }).click()
    await expect(question(there)).toHaveCount(0)
    await expect(page$(there)).toContainText(words.again)
    await expect(page$(there)).not.toContainText(words.thereAgain)
    await saved(there)
    await there.close()
  })
}

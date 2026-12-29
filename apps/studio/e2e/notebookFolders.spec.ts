/**
 * THE NOTEBOOK'S FOLDERS, AT THE DESK (ADR 0259 point 12): made from the list's menu, a note started in one, one
 * put in from its own menu and several at once, and a folder taken away with its notes kept. The phone's are in
 * `phone-folders.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'
import { errorsOf, pageOf, seedNotes, typeLines } from './notebookSeed'
import { shot } from './shots'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const side = (page: Page) => page.getByRole('region', { name: 'Notebook' })
const note = (page: Page, name: string) => side(page).locator('.nb-row').filter({ has: page.getByText(name, { exact: true }) }).first()
const press = (page: Page, name: string) => page.getByRole('menuitem', { name }).click()

for (const [language, name, line] of [
  ['en', 'Taxi', 'He never asked where I was going'],
  ['ar', 'تاكسي', 'لم يسألني إلى أين'],
] as const)
  test(`${language}: a folder made, a note started in it, others put in, and it taken away`, async ({ page }) => {
    // Arabic on paper, English on ink.
    if (language === 'ar') await page.addInitScript(() => localStorage.setItem('katib.preferences', JSON.stringify({ theme: 'paper' })))
    const errors = errorsOf(page)
    page.setDefaultTimeout(15_000)
    await openLibrary(page)
    await seedNotes(page, 8)
    await reloadInLibrary(page)
    await page.getByRole('button', { name: /^Notebook/ }).click()
    await expect(note(page, 'Note 0 about the city')).toBeVisible()
    await page.getByRole('button', { name: 'More actions for the Notebook' }).click()
    await press(page, 'New folder…')
    await expect(page.getByRole('dialog', { name: 'New folder' }).getByRole('textbox', { name: 'Name' })).toBeFocused()
    await page.keyboard.insertText(name)
    await page.keyboard.press('Enter')
    const folder = side(page).getByRole('list', { name: 'Folders' }).getByRole('button', { name })
    await expect(folder).toBeVisible()
    await shot(page, `notebook-${language}`)

    // Into it, and a note started there stands in it.
    await folder.click()
    await expect(note(page, 'Note 0 about the city')).toHaveCount(0)
    await side(page).getByRole('button', { name: 'New note' }).click()
    await expect(pageOf(page)).toBeFocused()
    await typeLines(page, [line])
    await expect(note(page, line)).toBeVisible()
    await shot(page, `notebook-folder-${language}`)
    await side(page).getByRole('button', { name: 'Back to the notes' }).click()
    await expect(note(page, line)).toHaveCount(0)
    await expect(folder).toContainText('1')

    // One by its own menu.
    await note(page, 'Note 0 about the city').click({ button: 'right' })
    await press(page, 'Move to a folder…')
    await page.getByRole('dialog', { name: 'Move to a folder' }).locator('label', { hasText: name }).click()
    await page.getByRole('dialog', { name: 'Move to a folder' }).getByRole('button', { name: 'Move', exact: true }).click()
    await expect(folder).toContainText('2')
    // Two at once.
    await page.getByRole('button', { name: 'More actions for the Notebook' }).click()
    await press(page, 'Select notes')
    for (const one of ['Note 2 about the city', 'Note 4 about the city']) await side(page).getByRole('button', { name: one }).click()
    await side(page).getByRole('button', { name: 'Move', exact: true }).click()
    await page.getByRole('dialog').locator('label', { hasText: name }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Move', exact: true }).click()
    await expect(folder).toContainText('4')

    // Opened again as it was; then taken away, its notes among the others.
    await expect(page.locator('.ed-statusbar')).toContainText('Saved')
    await page.reload()
    await expect(folder).toContainText('4')
    await folder.click({ button: 'right' })
    await press(page, 'Remove folder')
    await expect(folder).toHaveCount(0)
    await expect(note(page, line)).toBeVisible()
    await expect(note(page, 'Note 4 about the city')).toBeVisible()
    expect(errors).toEqual([])
  })

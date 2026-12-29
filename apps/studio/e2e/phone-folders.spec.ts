/**
 * FOLDERS AND THE FILTER ON A PHONE (ADR 0259 point 12; the finding part of jobs 37 and 54): the project's own
 * screen, a held row, a folder's own list, and the Notebook's. The desk's walk is `foldersInTree.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { PROJECT, writeLaunch } from './launchSeed'
import { expectNoSidewaysScroll, expectTargets, longPress, openProjectByTouch, toProjectScreen, topBarOf } from './phoneHelpers'
import { openLibrary } from './library'
import { seedNotes } from './notebookSeed'
import { shot } from './shots'
import { more, NAMES } from './twoLanguagesSeed'

test.use({ serviceWorkers: 'block' })

const NAME = { en: 'Welcome emails', ar: 'رسائل الترحيب' } as const
const [FIRST, SECOND, THIRD] = NAMES.emails
const row = (page: Page, name: string) => page.locator('.phone-item:visible').filter({ has: page.getByText(name, { exact: true }) }).first()
const press = (page: Page, name: string | RegExp) => page.getByRole('menuitem', { name }).tap()
const window = (page: Page, name: string) => page.getByRole('dialog', { name })
/** The window has gone from over the list, and what it kept in the browser's history with it. */
const gone = async (page: Page) => {
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.waitForTimeout(300)
}
const typed = async (page: Page, name: string, act: string) => {
  await window(page, act === 'Create' ? 'New folder' : 'Rename').getByRole('textbox', { name: 'Name' }).fill(name)
  await window(page, act === 'Create' ? 'New folder' : 'Rename').getByRole('button', { name: act, exact: true }).tap()
}

for (const language of ['en', 'ar'] as const) {
  const name = NAME[language]
  test(`${language}: a folder from a held row, its own list, and a page found by typing`, async ({ page }) => {
    // Arabic on paper, English on ink.
    if (language === 'ar') await page.addInitScript(() => localStorage.setItem('katib.preferences', JSON.stringify({ theme: 'paper' })))
    test.setTimeout(150_000)
    page.setDefaultTimeout(15_000)
    await writeLaunch(page, language, more())
    await openProjectByTouch(page, PROJECT[language])
    await toProjectScreen(page)
    // Out of a page's own menu, into a new folder.
    await longPress(page, row(page, FIRST))
    await expect(page.getByRole('menu').getByRole('menuitem')).toHaveText(['Open', 'Rename…', 'Move to a folder…', 'Move to trash'])
    await shot(page, `phone-menu-${language}`)
    await press(page, 'Move to a folder…')
    await window(page, 'Move to a folder').getByRole('button', { name: 'Move', exact: true }).tap()
    await typed(page, name, 'Create')
    await expect(row(page, name)).toBeVisible()
    await expect(row(page, FIRST)).toHaveCount(0)
    await expectNoSidewaysScroll(page, 'the project')
    await shot(page, `phone-project-${language}`)
    // A second into the same one, chosen already.
    await longPress(page, row(page, SECOND))
    await press(page, 'Move to a folder…')
    await window(page, 'Move to a folder').getByRole('button', { name: 'Move', exact: true }).tap()
    await expect(row(page, SECOND)).toHaveCount(0)
    await gone(page)
    // Its list, and back; a page opened from it comes back to it.
    await row(page, name).tap()
    await expect(page.locator('.phone-project-list .phone-bar')).toContainText(name)
    await expect(row(page, FIRST)).toBeVisible()
    await expect(row(page, SECOND)).toBeVisible()
    await shot(page, `phone-folder-${language}`)
    await row(page, SECOND).tap()
    await expect(page.locator('.ProseMirror').first()).toContainText('Your coffee is resting')
    await page.locator('.phone-bar:visible').first().getByRole('button', { name: `Back to ${name}` }).tap()
    // One goes out of it again.
    await longPress(page, row(page, SECOND))
    await press(page, 'Move to a folder…')
    await window(page, 'Move to a folder').locator('label', { hasText: 'No folder' }).tap()
    await window(page, 'Move to a folder').getByRole('button', { name: 'Move', exact: true }).tap()
    await expect(page.locator('.phone-project-list .phone-item').filter({ hasText: SECOND })).toHaveCount(0)
    await gone(page)
    await page.locator('.phone-project-list .phone-bar').getByRole('button', { name: /^Back to/ }).tap()

    // Found by typing, inside the folder too, and cleared.
    const field = page.getByRole('searchbox', { name: 'Filter documents' })
    await field.fill('welc')
    await expect(row(page, FIRST)).toBeVisible()
    await expect(row(page, THIRD)).toHaveCount(0)
    await shot(page, `phone-found-${language}`)
    await field.fill('بالعربيه'.replace('ه', 'ة'))
    await expect(row(page, NAMES.arabic)).toBeVisible()
    await field.fill('zzz')
    await expect(page.getByText(/^No matches for/)).toBeVisible()
    await page.getByRole('button', { name: 'Cancel' }).tap()
    await expect(row(page, THIRD)).toBeVisible()

    // Renamed and taken away by its own menu; its page stays.
    await longPress(page, row(page, name))
    await press(page, 'Rename…')
    await typed(page, `${name} 2`, 'Rename')
    await longPress(page, row(page, `${name} 2`))
    await press(page, 'Remove folder')
    await expect(row(page, `${name} 2`)).toHaveCount(0)
    await expect(row(page, FIRST)).toBeVisible()
  })
}

test('the Notebook’s folders: made in its list, a note started in one, and found again', async ({ page }) => {
  test.setTimeout(90_000)
  page.setDefaultTimeout(15_000)
  await openLibrary(page)
  await seedNotes(page, 6)
  await page.reload()
  await page.locator('.phone-item').filter({ hasText: 'Notebook' }).first().locator('.phone-item__main').tap()
  await expect(topBarOf(page).getByRole('heading', { name: 'Notebook' })).toBeVisible()
  await topBarOf(page).getByRole('button', { name: 'More' }).tap()
  await press(page, 'New folder…')
  await typed(page, 'أفكار', 'Create')
  await row(page, 'أفكار').tap()
  await expect(topBarOf(page)).toContainText('أفكار')
  await shot(page, 'phone-notes-folder')
  await page.getByRole('button', { name: 'New note' }).tap()
  await page.locator('.ProseMirror').first().pressSequentially('A lift that knows your floor')
  await topBarOf(page).getByRole('button', { name: /^Back to/ }).tap()
  await expect(topBarOf(page)).toContainText('أفكار')
  await expect(page.locator('.phone-note').filter({ hasText: 'A lift that knows your floor' })).toBeVisible()
  await topBarOf(page).getByRole('button', { name: /^Back to/ }).tap()
  await expect(topBarOf(page).getByRole('heading', { name: 'Notebook' })).toBeVisible()
  await expect(page.locator('.phone-note').filter({ hasText: 'A lift that knows your floor' })).toHaveCount(0)
  await expect(row(page, 'أفكار')).toContainText('1')
  await shot(page, 'phone-notes')
  await expectTargets(page.locator('.phone-items').first())
})

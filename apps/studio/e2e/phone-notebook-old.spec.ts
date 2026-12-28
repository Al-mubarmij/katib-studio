/**
 * AN OLD LINE, AN OLD NOTE AND SEVERAL NOTES, ON A PHONE (ADR 0262 NB-3), by jobs 6 to 8 of the design and
 * its drawing 10.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { storedDocuments } from './countSeed'
import { openLibrary, reloadInLibrary } from './library'
import { caretAfter, errorsOf, FOUR, LANGUAGES, notesKept, pageOf, seedFour, shot, wordsOf } from './notebookSeed'
import { topBarOf } from './phoneHelpers'

test.use({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' })
const axe = async (page: Page) => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`)).toEqual([])
const rows = (page: Page) => page.locator('.phone-note')
const rowOf = (page: Page, words: string) => rows(page).filter({ hasText: words.slice(0, 18) }).getByRole('button')
async function list(page: Page, language: 'en' | 'ar') {
  await openLibrary(page)
  await seedFour(page, language)
  await reloadInLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).tap()
  await expect(rows(page)).toHaveCount(6)
}

for (const language of LANGUAGES) {
  const lines = FOUR[language]
  const word = { en: 'birthday', ar: 'شمعة' }[language]
  test(`${language}: a line found from the page's menu comes in where the caret was, and the page is back`, async ({ page }) => {
    await list(page, language)
    // From here: the reload over the seeds cancels what Safari was fetching.
    const errors = errorsOf(page)
    await rowOf(page, lines[0]).tap()
    await caretAfter(pageOf(page).locator('p').first())
    await topBarOf(page).getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitem', { name: 'Search all your writing' }).tap()
    const screen = page.getByRole('dialog', { name: 'Search all your writing' })
    await expect(screen.getByRole('searchbox')).toBeFocused()
    await page.keyboard.insertText(word)
    const found = screen.getByRole('listitem').filter({ hasText: lines[1] })
    await expect(found).toContainText('Note')
    await shot(page, `${language}-old-line-found`)
    await axe(page)
    await found.getByRole('button', { name: 'Put here' }).tap()
    await expect(screen).toHaveCount(0)
    await expect(pageOf(page).locator('p')).toHaveText([lines[0], lines[1]])
    await shot(page, `${language}-old-line-put`)
    await expect.poll(async () => wordsOf((await notesKept(page)).find(({ id }) => id === 'n0')).split(/\n+/)).toEqual([lines[0], lines[1]])
    expect(errors).toEqual([])
  })

  test(`${language}: notes chosen in the list are merged in that order, and Undo brings all back`, async ({ page }) => {
    await list(page, language)
    // From here: the reload over the seeds cancels what Safari was fetching.
    const errors = errorsOf(page)
    const before = (await storedDocuments(page)).filter(({ id }) => /^n/.test(id))
    await topBarOf(page).getByRole('button', { name: 'More' }).tap()
    await shot(page, `${language}-list-menu`)
    await page.getByRole('menuitem', { name: 'Select notes' }).tap()
    for (const line of [lines[2], lines[0], lines[1]]) await rowOf(page, line).tap()
    await expect(topBarOf(page).getByRole('heading', { name: '3 notes' })).toBeVisible()
    await expect(rowOf(page, lines[0]).locator('.nb-mark')).toHaveText('2')
    await shot(page, `${language}-select-notes`)
    await axe(page)
    await page.getByRole('button', { name: 'Merge' }).tap()
    await expect(pageOf(page).locator('p')).toHaveText([lines[2], lines[0], lines[1], FOUR[language === 'en' ? 'ar' : 'en'][1]])
    await shot(page, `${language}-merged`)
    await page.getByRole('button', { name: 'Undo', exact: true }).last().tap()
    await expect(rows(page)).toHaveCount(6)
    expect((await storedDocuments(page)).filter(({ id }) => /^n/.test(id))).toEqual(before)
    expect(errors).toEqual([])
  })
}

test('Back and Cancel end the choosing; All, Trash and Undo; Move; an old note', async ({ page }) => {
  await list(page, 'en')
  const select = async () => {
    await topBarOf(page).getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitem', { name: 'Select notes' }).tap()
  }
  await select()
  await page.goBack()
  await expect(topBarOf(page).getByRole('heading', { name: 'Notebook' })).toBeVisible()
  await select()
  await page.getByRole('button', { name: 'Cancel' }).tap()
  await expect(rows(page).locator('.nb-mark')).toHaveCount(0)
  await select()
  // One is not enough to merge, and a tap on it says so.
  await rowOf(page, FOUR.en[1]).tap()
  await page.getByRole('button', { name: 'Merge' }).tap({ force: true })
  await expect(page.getByText('Select two notes or more.').first()).toBeVisible()
  await page.getByRole('button', { name: 'All', exact: true }).tap()
  await expect(topBarOf(page).getByRole('heading', { name: '6 notes' })).toBeVisible()
  await page.getByRole('button', { name: 'Trash' }).tap()
  await expect(rows(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo', exact: true }).last().tap()
  await expect(rows(page)).toHaveCount(6)
  await topBarOf(page).getByRole('button', { name: 'More' }).tap()
  await page.getByRole('menuitem', { name: 'Open an old note' }).tap()
  await expect(pageOf(page)).toBeVisible()
  await expect(pageOf(page)).not.toContainText(FOUR.en[0])
  await topBarOf(page).getByRole('button', { name: /^Back to/ }).tap()
  await select()
  for (const line of [FOUR.en[3], FOUR.en[1]]) await rowOf(page, line).tap()
  await page.getByRole('button', { name: 'Move', exact: true }).tap()
  const sheet = page.getByRole('dialog', { name: 'Move to a project' })
  await sheet.getByText('The move').tap()
  await shot(page, 'move-several')
  await sheet.getByRole('button', { name: 'Move', exact: true }).tap()
  await expect(pageOf(page)).toContainText(FOUR.en[3])
  await expect.poll(async () => (await notesKept(page)).filter((note) => (note as unknown as { projectId: string }).projectId === 'film').map(({ id }) => id).sort()).toEqual(['n1', 'n3'])
})

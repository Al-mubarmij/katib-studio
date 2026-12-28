/**
 * THE NOTEBOOK AT THE DESK (ADR 0262 NB-1), by the jobs of its design (`docs/studio/reference/
 * people-with-no-fixed-way-2026-12-27.md` §1): a line written and kept with nothing asked, the same line
 * grown on the same page, two languages in one note, a half-remembered line found, and the studio opening
 * where it was left. What was written before the Notebook existed reads as it did.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'
import { errorsOf, expectKept, LANGUAGES, NOTE, notesKept, pageOf, seedNotes, seedOlder, shot, typeLines } from './notebookSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const side = (page: Page) => page.getByRole('region', { name: 'Notebook' })

for (const language of LANGUAGES) {
  const w = NOTE[language]
  test(`${language}: a line is written and kept, grows on the same page, and is there on the way back`, async ({ page }) => {
    const errors = errorsOf(page)
    await openLibrary(page)
    await shot(page, `${language}-library-first`)
    await page.getByRole('button', { name: /^Notebook/ }).click()
    // The first time there is nothing to list: a note is open and the caret is in it. Nothing is asked.
    await expect(pageOf(page)).toBeFocused()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await shot(page, `${language}-empty`)
    await typeLines(page, [w.first])
    await expectKept(page, [w.first])
    // Its first line is its name, in the list, over the page and nowhere asked for.
    await expect(side(page).getByRole('button', { name: w.first })).toBeVisible()
    await expect(page.locator('.ed-statusbar')).toContainText('Saved')

    const grown = [w.second, w.other, w.first, w.second].map((line, n) => `${line} ${n}`)
    await page.keyboard.press('Enter')
    await typeLines(page, grown)
    await expectKept(page, [w.first, ...grown])
    // Each line stands on its own language's side.
    const sides = await pageOf(page).locator('p.pc-para').evaluateAll((all) => all.map((p) => getComputedStyle(p).direction))
    expect(sides).toEqual([w.first, ...grown].map((line) => (/^[؀-ۿ]/.test(line) ? 'rtl' : 'ltr')))
    await shot(page, `${language}-grown`)
    // He never sees a calendar, a type or a stage (job 11).
    await expect(page.locator('body')).not.toContainText(/calendar|schedule|draft/i)

    // The tab closed and opened again: the same note.
    await page.reload()
    await expect(pageOf(page)).toContainText(w.second)
    await expect(side(page).getByRole('button', { name: w.first })).toHaveAttribute('aria-current', 'page')
    // Left from the Library, it opens in the Library.
    await page.getByRole('button', { name: 'Back to the Library' }).click()
    await expect(page.getByRole('button', { name: 'Notebook, 1 note' })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('button', { name: 'Notebook, 1 note' })).toBeVisible()
    expect(errors).toEqual([])
  })

  test(`${language}: a half-remembered line is found by a word, wherever it was written`, async ({ page }) => {
    await openLibrary(page)
    await seedOlder(page)
    await seedNotes(page, 12)
    await reloadInLibrary(page)
    await page.getByRole('button', { name: /^Notebook/ }).click()
    await side(page).getByRole('button', { name: 'New note' }).click()
    await expect(pageOf(page)).toBeFocused()
    await typeLines(page, [language === 'ar' ? 'أحتفظُ بمفاتيحي في الدُّرج' : 'I keep my keys in a Drawer'])
    await expect(page.locator('.ed-statusbar')).toContainText('Saved')
    const search = side(page).getByRole('searchbox', { name: 'Search all your writing' })
    // Without its vowel marks and its hamza, as anybody types it.
    await search.fill(language === 'ar' ? 'احتفظ' : 'drawer')
    const found = side(page).getByRole('list', { name: /^Search results for/ }).getByRole('listitem')
    await expect(found).toHaveCount(1)
    await shot(page, `${language}-found`)
    // A line in a project is found from here too, and says where it is.
    await search.fill('lantern')
    await expect(found).toContainText('The river film')
    await found.getByRole('button').click()
    await expect(pageOf(page)).toContainText('She kept a lantern')
    await expect(page.locator('.ed-project-name')).toHaveText('The river film')
  })
}

test('a note nothing is typed in leaves nothing; one thrown away comes back from the Trash; axe', async ({ page }) => {
  await openLibrary(page)
  await seedNotes(page, 12)
  await reloadInLibrary(page)
  await expect(page.getByRole('button', { name: 'Notebook, 12 notes' })).toBeVisible()
  await shot(page, 'library')
  const axe = async () => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`)).toEqual([])
  await axe()
  await page.getByRole('button', { name: 'Notebook, 12 notes' }).click()
  await expect(pageOf(page)).toContainText('Note 0 about the city')
  await shot(page, 'notes')
  await axe()
  await side(page).getByRole('button', { name: 'New note' }).click()
  await expect(pageOf(page)).toHaveText('')
  await side(page).getByRole('button', { name: /^Note 2 about/ }).click()
  await expect(pageOf(page)).toContainText('Note 2 about the city')
  await expect(side(page).locator('.nb-row')).toHaveCount(12)
  expect(await notesKept(page)).toHaveLength(12)

  // The arrows move through the list, and its menu opens from the keyboard.
  await side(page).getByRole('button', { name: /^Note 2 about/ }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(side(page).getByRole('button', { name: /رقم 3 / })).toBeFocused()
  await side(page).getByRole('button', { name: /^Note 2 about/ }).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Move to trash' }).click()
  await expect(side(page).locator('.nb-row')).toHaveCount(11)
  await page.getByRole('button', { name: 'Back to the Library' }).click()
  await page.getByRole('button', { name: /^Trash/ }).click()
  const row = page.locator('.doc-row').filter({ hasText: 'Note 2 about' })
  await row.getByRole('button', { name: /^Restore/ }).click()
  await page.getByRole('button', { name: 'Back to your projects' }).click()
  await expect(page.getByRole('button', { name: 'Notebook, 12 notes' })).toBeVisible()
})

test('what cannot be done to the Notebook is not offered, and what does not apply is greyed with its reason', async ({ page }) => {
  await openLibrary(page)
  await seedNotes(page, 3)
  await reloadInLibrary(page)
  await expect(page.getByRole('button', { name: 'More actions for Notebook' })).toHaveCount(0)
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toContainText('Note 0')
  await expect(page.locator('.ed-menubar__corner').getByRole('button', { name: /share/i })).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  const file = page.getByRole('menu', { name: 'File' })
  await expect(file).not.toContainText(/Share|Move project/)
  await expect(file.getByRole('menuitem', { name: /^Rename/ }).first()).toHaveAttribute('aria-disabled', 'true')
})

test('writing from before the Notebook reads as it did, under its own name, and is saved there', async ({ page }) => {
  await openLibrary(page)
  await seedOlder(page)
  await reloadInLibrary(page)
  await page.getByRole('button', { name: 'Notebook, 1 note' }).click()
  await expect(pageOf(page)).toContainText('The river rose at night.')
  await expect(pageOf(page)).toContainText('الخاتمة')
  await expect(side(page).getByRole('button', { name: /^An old script/ })).toBeVisible()
  await pageOf(page).getByText('The river rose at night.').click()
  await page.keyboard.press('End')
  await page.keyboard.type(' Then it fell.')
  await expect(page.locator('.ed-statusbar')).toContainText('Saved')
  await page.reload()
  await expect(pageOf(page)).toContainText('Then it fell.')
  // Its name is still its own.
  await expect(side(page).getByRole('button', { name: /^An old script/ })).toBeVisible()
})

/**
 * FOLDERS IN THE TREE, at the desk (ADR 0259 point 12; the finding part of jobs 37 and 54): forty-five pages in one
 * list, put in folders by the menu, by dragging and by the keyboard, and found by typing. Two people's changes of
 * them are `pagesInTwoLanguagesShared.spec.ts`; the phone's are `phone-folders.spec.ts`.
 */
import { test, type Page } from '@playwright/test'
import { dragRow, expect, keptProject, NAMES, openMarch, treeRow } from './twoLanguagesSeed'
import { shot } from './shots'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const NAME = { en: 'Welcome emails', ar: 'رسائل الترحيب' } as const
const [FIRST, SECOND, THIRD] = NAMES.emails
const menuitem = (page: Page, name: string | RegExp) => page.getByRole('menuitem', { name })
const window = (page: Page, name: string) => page.getByRole('dialog', { name })
const level = (page: Page, name: string) => treeRow(page, name).getAttribute('aria-level')
/** The rows of the pages and the folders from this one on. */
const from = async (page: Page, name: string, many: number) => {
  const all = await page.locator('[role="treeitem"]:is([data-tree-document-id], [data-tree-folder-id]) .pt-label').allTextContents()
  return all.slice(all.indexOf(name), all.indexOf(name) + many)
}

for (const language of ['en', 'ar'] as const) {
  const name = NAME[language]
  test(`${language}: a folder made, filled, moved, renamed and taken away`, async ({ page }) => {
    // Arabic on paper, English on ink.
    if (language === 'ar') await page.addInitScript(() => localStorage.setItem('katib.preferences', JSON.stringify({ theme: 'paper' })))
    test.setTimeout(150_000)
    await openMarch(page, language)
    // From a page that is not open: into a new folder.
    await treeRow(page, FIRST).click({ button: 'right' })
    await expect(page.getByRole('menu').getByRole('menuitem')).toHaveText(['Open', 'Rename…', 'Move to a folder…', 'Move to trash'])
    await shot(page, `menu-${language}`)
    await menuitem(page, 'Move to a folder…').click()
    await expect(window(page, 'Move to a folder').getByRole('radio')).toHaveCount(1)
    await window(page, 'Move to a folder').getByRole('button', { name: 'Move', exact: true }).click()
    const field = window(page, 'New folder').getByRole('textbox', { name: 'Name' })
    await expect(field).toBeFocused()
    await expect(field).toHaveValue('Untitled folder')
    await shot(page, `new-folder-${language}`)
    await page.keyboard.type(name)
    await page.keyboard.press('Enter')
    // It stands closed after the pages in none, and opens by the arrow.
    await expect(treeRow(page, name)).toHaveAttribute('aria-expanded', 'false')
    await expect(treeRow(page, FIRST)).toHaveCount(0)
    await treeRow(page, name).focus()
    await page.keyboard.press('ArrowRight')
    await expect(treeRow(page, FIRST)).toHaveAttribute('aria-level', String(Number(await level(page, name)) + 1))

    // Dragged onto the folder, and onto a page in it.
    await dragRow(page, SECOND, name)
    await expect(treeRow(page, SECOND)).toHaveAttribute('aria-level', String(Number(await level(page, name)) + 1))
    await dragRow(page, THIRD, SECOND)
    expect(await from(page, name, 4)).toEqual([name, FIRST, THIRD, SECOND])
    await shot(page, `folder-${language}`)

    // Found by typing, in the closed folder and out of it, in either alphabet, whichever way it is spelled.
    await treeRow(page, name).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(treeRow(page, SECOND)).toHaveCount(0)
    const filter = page.getByRole('searchbox', { name: 'Filter documents' })
    await filter.fill('coffee')
    await expect(treeRow(page, SECOND)).toBeVisible()
    await expect(treeRow(page, THIRD)).toHaveCount(0)
    await shot(page, `found-${language}`)
    await filter.fill('الصفحه بالعربيه'.replaceAll('ه', 'ة'))
    await expect(treeRow(page, NAMES.arabic)).toBeVisible()
    await filter.fill('zzz')
    await expect(page.getByText(/^No matches for/)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(filter).toHaveValue('')
    await expect(treeRow(page, name)).toHaveAttribute('aria-expanded', 'false')
    await treeRow(page, name).focus()
    await page.keyboard.press('ArrowRight')

    // One Undo takes back the last move, and Redo makes it again.
    await page.locator('.ProseMirror').first().click()
    await page.keyboard.press('ControlOrMeta+z')
    await expect(treeRow(page, THIRD)).toHaveAttribute('aria-level', (await level(page, name))!)
    await page.keyboard.press('ControlOrMeta+Shift+z')
    await expect(treeRow(page, THIRD)).toHaveAttribute('aria-level', String(Number(await level(page, name)) + 1))

    // Renamed from its own menu.
    await treeRow(page, name).click({ button: 'right' })
    await expect(menuitem(page, 'Remove folder')).toBeVisible()
    await menuitem(page, 'Rename…').click()
    await page.keyboard.type(`${name} 2`)
    await page.keyboard.press('Enter')
    await expect(treeRow(page, `${name} 2`)).toBeVisible()

    // A page made in it stands in it.
    await treeRow(page, `${name} 2`).click({ button: 'right' })
    await menuitem(page, 'Add document…').click()
    await shot(page, `add-${language}`)
    await menuitem(page, 'Add a Message').click()
    const kept = async () => {
      const { metadata } = await keptProject(page)
      const [folder] = Object.keys(metadata.folders as object)
      return Object.values(metadata.inFolder as Record<string, string>).filter((id) => id === folder).length
    }
    await expect.poll(kept).toBe(4)

    // Taken away: its pages stay, and Undo puts it back with them in it.
    await treeRow(page, `${name} 2`).click({ button: 'right' })
    await menuitem(page, 'Remove folder').click()
    await expect(treeRow(page, `${name} 2`)).toHaveCount(0)
    await expect(treeRow(page, FIRST)).toBeVisible()
    await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
    await expect(treeRow(page, `${name} 2`)).toBeVisible()
    await expect.poll(kept).toBe(4)

    // As it was, after the studio is opened again.
    await page.reload()
    await expect(treeRow(page, `${name} 2`)).toBeVisible()
  })
}

test('the field over the pages comes late, and no row moves from under a press', async ({ page }) => {
  let come = () => {}
  const late = new Promise<void>((resolve) => (come = resolve))
  await page.route(/findPage-.*\.js/, async (route) => {
    await late
    await route.continue()
  })
  await openMarch(page, 'en')
  await expect(treeRow(page, FIRST)).toBeVisible()
  const top = async () => (await treeRow(page, FIRST).boundingBox())!.y
  const before = await top()
  come()
  await expect(page.getByRole('searchbox', { name: 'Filter documents' })).toBeVisible()
  expect(Math.abs((await top()) - before)).toBeLessThan(2)
})

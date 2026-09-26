/**
 * THE DOCUMENT'S NAME ON A TABLET (the owner's ruling, 2026-09-26). The desk's half, and the
 * reasons, are `no-title-line.spec.ts`; the phone's `phone-no-title-line.spec.ts`.
 *
 * The page draws no line for the document's name. From 600 to 839 the top bar's title is the
 * name, and the More's Rename… turns that title into the field, as on a phone
 * (`a-document-menu-in-the-title.md`, row 2). From 840 the desk's bar names it after the
 * project, a 44px target under a coarse pointer, and a tap on it opens the same field.
 */
import { expect, test, type Page } from '@playwright/test'
import { TABLET_SIZES, boxOf, openStudio, topBarOf } from './phoneHelpers'

const [MEDIUM, EXPANDED] = TABLET_SIZES
const RENAMED = 'The Andalus script'

async function newVideo(page: Page): Promise<void> {
  await openStudio(page)
  await page.getByRole('button', { name: 'New project' }).tap()
  await page.getByRole('menuitem', { name: 'YouTube video' }).tap()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await expect(page.locator('.ProseMirror .pc-title')).toHaveCount(0)
}

const currentRow = (page: Page) => page.getByRole('tree', { name: 'Project' }).locator('[aria-current="page"]')

test.describe(`a project at ${MEDIUM.width}×${MEDIUM.height}`, () => {
  test.use({ viewport: MEDIUM })

  test('the top bar names the document, and its More\'s Rename… turns the title into the field', async ({ page }) => {
    await newVideo(page)
    const bar = topBarOf(page)
    const title = bar.getByRole('heading', { level: 1 })
    const name = (await currentRow(page).textContent()) ?? ''
    await expect(title).toHaveText(name)

    await bar.getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Rename…' }).tap()
    const field = bar.getByRole('textbox', { name: 'Document name' })
    await expect(field).toBeFocused()
    await expect(field).toHaveValue(name)
    expect((await boxOf(field)).height).toBeGreaterThanOrEqual(43.5)
    await field.fill(RENAMED)
    await field.press('Enter')
    await expect(field).toHaveCount(0)
    await expect(title).toHaveText(RENAMED)
    await expect(currentRow(page)).toHaveText(RENAMED)
  })
})

test.describe(`a project at ${EXPANDED.width}×${EXPANDED.height}`, () => {
  test.use({ viewport: EXPANDED })

  test('the desk\'s bar names the document after the project, and a tap renames it there', async ({ page }) => {
    await newVideo(page)
    const name = page.locator('.ed-topbar .ed-document-name')
    await expect(name).toHaveText((await currentRow(page).textContent()) ?? '')
    expect((await boxOf(name)).height).toBeGreaterThanOrEqual(43.5)

    await name.tap()
    const field = page.locator('.ed-topbar').getByRole('textbox', { name: 'Document name' })
    await expect(field).toBeFocused()
    await field.fill(RENAMED)
    await field.press('Enter')
    await expect(name).toHaveText(RENAMED)
    await expect(currentRow(page)).toHaveText(RENAMED)
  })
})

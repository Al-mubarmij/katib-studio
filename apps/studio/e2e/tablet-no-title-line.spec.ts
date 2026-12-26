/**
 * THE DOCUMENT'S NAME ON A TABLET (the owner's ruling, 2026-09-26). The desk's half, and the
 * reasons, are `no-title-line.spec.ts`; the phone's `phone-no-title-line.spec.ts`.
 *
 * The page draws no line for the document's name. On a tablet, at every width from 600, the
 * top bar's title is the name, and the More's Rename… turns that title into the field, as on
 * a phone (`a-document-menu-in-the-title.md`, row 2). A touch window from 840 is a tablet too
 * (ADR 0247 point 8, the tablet design's Part 3.1).
 */
import { expect, test, type Page } from '@playwright/test'
import { TABLET_SIZES, boxOf, newProjectByTouch, openStudio, topBarOf } from './phoneHelpers'

const RENAMED = 'The Andalus script'

async function newVideo(page: Page): Promise<void> {
  await openStudio(page)
  // New project opens its window (ADR 0243): the kind, then Create.
  await newProjectByTouch(page)
  await expect(page.locator('.ProseMirror .pc-title')).toHaveCount(0)
}

const currentRow = (page: Page) => page.getByRole('tree', { name: 'Project' }).locator('[aria-current="page"]')

for (const size of TABLET_SIZES) {
  test.describe(`a project at ${size.width}×${size.height}`, () => {
  test.use({ viewport: size })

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
    // The title's own line: the renamed project has something to save, and the bar says so under it.
    await expect(title.locator('.phone-bar__title-line')).toHaveText(RENAMED)
    await expect(title).toContainText('Unsaved changes')
    // The row says so too, beside the name (ADR 0258 point 7).
    await expect(currentRow(page)).toHaveText(`${RENAMED}Unsaved`)
  })
})
}

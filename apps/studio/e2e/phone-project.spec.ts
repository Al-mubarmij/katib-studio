/**
 * A PROJECT AND ITS DOCUMENT ON A PHONE (ADR 0247 points 1, 2, 3 and 7; PH-1). The writer's
 * job: open a project and be writing in it; go back to its list, open another part, and come
 * back to the library one screen at a time; open the Inspector and the Shelf over the page;
 * read the status; reach every command from the screen it acts on.
 *
 * Journeys: `reference/patterns/journeys/moving-around-a-project-on-a-phone.md`,
 * `properties-on-a-phone.md`, `every-command-on-a-phone.md`,
 * `status-settings-and-help-on-a-phone.md` (steps 1 to 3). Records: `the-navigation-stack.md`,
 * `the-overflow-menu.md`, `a-document-menu-in-the-title.md`, `a-sheet-and-its-heights.md`,
 * `a-status-readout.md`, `the-tab-bar.md`.
 *
 * The page's own shape under the bar (its 16px column, the bar above the keyboard in the desk
 * toolbar's place, a comment as a highlight with no icon lane) is PH-2's, ADR 0247 point 5:
 * its check is written here and marked to wait for that unit.
 */
import { test, expect, type Page } from '@playwright/test'
import {
  CONTENT,
  LANGUAGES,
  PHONE_SIZES,
  boxOf,
  directionFor,
  directionOf,
  dragDown,
  dragUp,
  expectEdgeToEdge,
  expectInsideWindow,
  expectNoOverlap,
  expectRows,
  expectTargets,
  openStudio,
  projectNamed,
  topBarOf,
} from './phoneHelpers'
import { documentTitle, openDocumentMore } from './phoneDocument'

/** Open the named project from the library: one tap, onto its last-open document. */
async function openProject(page: Page, title: string): Promise<void> {
  await page.locator('.phone-project').filter({ hasText: title }).first().locator('.phone-item__main').tap()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

for (const size of PHONE_SIZES) {
  test.describe(`a project at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of LANGUAGES) {
      const words = CONTENT[language]

      test(`${language}: a project opens on its document, full width, under one top bar`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await openProject(page, words.title)
        const bar = topBarOf(page)
        // One bar above the page: no old Menu bar, no bottom tab bar, no project bar.
        await expect(page.getByRole('button', { name: /^Menu$/ })).toHaveCount(0)
        await expect(page.locator('.mobile-tabbar')).toHaveCount(0)
        await expect(page.getByRole('navigation', { name: 'Workspace areas' })).toHaveCount(0)
        const back = bar.getByRole('button', { name: new RegExp(`^Back to .*${escapeRegExp(words.title)}`) })
        await expect(back).toBeVisible()
        expect(await directionOf(back)).toBe(directionFor(language))
        // Reading (the phone design's §6.2): Outline and More; Properties is More's (§6.9).
        await expect(bar.getByRole('button', { name: 'Outline' })).toBeVisible()
        await expect(bar.getByRole('button', { name: 'More' })).toBeVisible()
        await expect(bar.getByRole('button', { name: 'Show properties' })).toHaveCount(0)
        // A writer's own project saves as it changes on a phone (ADR 0247 point 7).
        await expect(bar.getByRole('button', { name: 'Save' })).toHaveCount(0)
        await expectTargets(bar)
        const barBox = await boxOf(bar)
        expect(barBox.y).toBeLessThanOrEqual(0.5)
        // The page runs the window's width under the bar: no dock beside it (point 1).
        const manuscript = page.locator('main.ed-manuscript')
        const pageBox = await boxOf(manuscript)
        expect(pageBox.x).toBeLessThanOrEqual(0.5)
        expect(pageBox.x + pageBox.width).toBeGreaterThanOrEqual(size.width - 0.5)
        const surface = page.locator('.ProseMirror').first()
        await expectNoOverlap([bar, manuscript])
        await expectNoOverlap([bar, surface])
        await expectInsideWindow(page, [bar, manuscript, surface])
      })

      // PH-2 (ADR 0247 point 5): the page's column pads 16px on each side (Material's 16dp),
      // and a comment is a highlight with no icon lane, so nothing narrows the page.
      test(`${language}: the page's column pads 16px on each side`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await openProject(page, words.title)
        const text = await boxOf(page.locator('.ProseMirror').first())
        expect(text.x).toBeGreaterThanOrEqual(15.5)
        expect(text.x).toBeLessThanOrEqual(16.5)
        expect(text.x + text.width).toBeGreaterThanOrEqual(size.width - 16.5)
        expect(text.x + text.width).toBeLessThanOrEqual(size.width - 15.5)
      })

      // PH-2: the first line sits just under the bar, once the bar above the keyboard takes
      // the desk toolbar's place.
      test.fixme(`${language}: the page starts under the bar (PH-2)`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await openProject(page, words.title)
        const barBox = await boxOf(topBarOf(page))
        const text = await boxOf(page.locator('.ProseMirror').first())
        expect(text.y).toBeLessThanOrEqual(barBox.y + barBox.height + 48)
      })

      test(`${language}: Back goes to the project's list, then to the library, one screen at a time`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await openProject(page, words.title)
        await topBarOf(page).getByRole('button', { name: /^Back to / }).tap()

        // The project's own screen: its title, Back to the library, the tree edge to edge.
        const bar = topBarOf(page)
        const heading = bar.getByRole('heading', { level: 1, name: words.title })
        await expect(heading).toBeVisible()
        expect(await directionOf(heading)).toBe(directionFor(language))
        await expect(bar.getByRole('button', { name: 'Back to the Library' })).toBeVisible()
        // On a phone Back is the chevron alone; its name says where it goes (§3.1).
        await expect(bar.getByText('Library', { exact: true })).toBeHidden()
        const tree = page.getByRole('tree', { name: 'Project' })
        const rows = tree.getByRole('treeitem')
        await expectRows(rows)
        await expectEdgeToEdge(page, rows.first())
        // The document that was open is marked as the current one.
        await expect(tree.locator('[aria-current="page"]')).toHaveCount(1)
        await expectTargets(bar)
        await expectInsideWindow(page, [bar, rows.first()])

        // A document's row pushes it again; the browser's Back returns to the list.
        await tree.locator('[aria-current="page"]').first().tap()
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
        await page.goBack()
        await expect(heading).toBeVisible()
        await page.goBack()
        await expect(topBarOf(page).getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
        await expect(page.locator('.phone-project').filter({ hasText: words.title })).toBeVisible()
      })

      test(`${language}: from the document, two browser Backs reach the library`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await openProject(page, words.title)
        await page.goBack()
        await expect(topBarOf(page).getByRole('heading', { level: 1, name: words.title })).toBeVisible()
        await page.goBack()
        await expect(topBarOf(page).getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
      })
    }

    test('the Inspector is a nonmodal sheet at medium height, with a working grabber', async ({ page }) => {
      await openStudio(page)
      await projectNamed(page, CONTENT.en.title)
      await openProject(page, CONTENT.en.title)
      await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
      const sheet = page.locator('.phone-sheet').filter({ has: page.getByRole('button', { name: 'Hide properties' }) })
      await expect(sheet).toBeVisible()
      // Nonmodal: no scrim, the page above still in view.
      await expect(page.locator('.phone-sheet__scrim')).toHaveCount(0)
      const medium = await boxOf(sheet)
      expect(medium.height).toBeGreaterThanOrEqual(size.height * 0.4)
      expect(medium.height).toBeLessThanOrEqual(size.height * 0.65)
      expect(Math.abs(medium.y + medium.height - size.height)).toBeLessThanOrEqual(1)
      await expectEdgeToEdge(page, sheet)
      await expect(sheet.getByRole('tab', { name: 'Inspector' })).toBeVisible()
      // The grabber is a button to a screen reader, and dragging it up takes the large height.
      const grabber = sheet.getByRole('button', { name: 'Drag handle' })
      await expect(grabber).toBeVisible()
      await dragUp(page, grabber, size.height * 0.3)
      const large = await boxOf(sheet)
      expect(large.height).toBeGreaterThanOrEqual(size.height * 0.85)
      // A drag down all the way closes it.
      await dragDown(page, sheet.getByRole('button', { name: 'Drag handle' }), size.height)
      await expect(sheet).toBeHidden()
      // It opens again and closes by its own word.
      await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
      await sheet.getByRole('button', { name: 'Hide properties' }).tap()
      await expect(sheet).toBeHidden()
    })

    test('the document\'s More holds its commands in the desk\'s words, no shortcuts, and Review writing opens the Shelf as a sheet', async ({ page }) => {
      await openStudio(page)
      await projectNamed(page, CONTENT.en.title)
      await openProject(page, CONTENT.en.title)
      const title = await documentTitle(page)
      const menu = await openDocumentMore(page)
      // The phone design's §6.9, a menu sheet (it is long), titled with the document's title.
      await expect(page.locator('.phone-sheet').filter({ has: menu })).toBeVisible()
      for (const row of ['Find and replace', 'Review writing', 'Properties', 'View options', 'Rename…', 'Version history', 'Export', 'Command palette', 'Studio help']) {
        await expect(menu.getByRole('menuitem', { name: row, exact: true })).toBeVisible()
      }
      // The desk-only families stay on the desk; Preferences is the Library's, Back up now has
      // no folder on a phone, and a draft is named in Version history (§1.6, Part 2 decision 13).
      for (const row of ['Show navigator', 'Default layout', 'Hide panels', 'Close', 'Preferences…', 'Back up now', 'Name this draft…']) {
        await expect(menu.getByRole('menuitem', { name: row, exact: true })).toHaveCount(0)
      }
      await expect(menu.getByText(/Ctrl|⌘/)).toHaveCount(0)
      await expectRows(menu.getByRole('menuitem'))
      await expectInsideWindow(page, [menu])
      // More ▸ View options: the group opens as a page inside the sheet, named for the group,
      // with Back in the sheet's bar.
      await menu.getByRole('menuitem', { name: 'View options', exact: true }).tap()
      const view = page.getByRole('menu', { name: 'View options' })
      await expect(page.getByRole('button', { name: `Back to ${title}` })).toBeVisible()
      // A row with a checkmark is a menu item checkbox (APG Menu).
      await expect(view.getByRole('menuitemcheckbox', { name: 'Focus lens' })).toBeVisible()
      await page.getByRole('button', { name: `Back to ${title}` }).tap()
      // Review writing opens the Shelf at its findings (Part 2, decision 14).
      await menu.getByRole('menuitem', { name: 'Review writing' }).tap()
      const shelf = page.locator('.phone-sheet').filter({ has: page.getByRole('button', { name: 'Hide shelf' }) })
      await expect(shelf).toBeVisible()
      await shelf.getByRole('button', { name: 'Hide shelf' }).tap()
      await expect(shelf).toBeHidden()
    })

    test('the status readout sits near the foot and opens its sheet of the rest', async ({ page }) => {
      await openStudio(page)
      await projectNamed(page, CONTENT.en.title)
      await openProject(page, CONTENT.en.title)
      const readout = page.locator('.phone-status')
      await expect(readout).toBeVisible()
      const box = await boxOf(readout)
      expect(box.y + box.height).toBeGreaterThanOrEqual(size.height - 96)
      expect(box.height).toBeGreaterThanOrEqual(44)
      await readout.tap()
      const sheet = page.locator('.phone-sheet').filter({ has: page.getByRole('button', { name: 'Close' }) })
      await expect(sheet).toBeVisible()
      await expect(sheet.getByText(/^Reading ≈ /)).toBeVisible()
      await expect(sheet.getByText('Runtime target')).toBeVisible()
      await sheet.getByRole('button', { name: 'Close' }).tap()
      await expect(sheet).toBeHidden()
    })
  })
}

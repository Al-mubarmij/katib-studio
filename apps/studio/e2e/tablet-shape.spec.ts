/**
 * THE STUDIO ON A TABLET (ADR 0247 points 8 and 9; PH-1). The writer's job: on a tablet in
 * either posture, work in the layout the window's width gives, with touch-sized targets,
 * without an extra step at any width.
 *
 * Journey: `reference/patterns/journeys/a-tablet-in-each-posture.md`. Record:
 * `the-tablet-sidebar-and-split-layouts.md`. 744×1133 is an iPad mini in portrait (Material's
 * medium class, 600 to 839); 1024×1366 an iPad Pro in portrait.
 *
 * The library is the desk's, with touch sizes and a held press. A project is the tablet's
 * arrangement at every width from 600 under a coarse first pointer, never the desk's bars
 * (the tablet design, `tablet-arrangement.spec.ts`).
 */
import { test, expect } from '@playwright/test'
import {
  CONTENT,
  TABLET_SIZES,
  boxOf,
  expectInsideWindow,
  expectTargets,
  longPress,
  newProjectByTouch,
  openStudio,
} from './phoneHelpers'
import { openLibrary } from './library'

const [MEDIUM, EXPANDED] = TABLET_SIZES

for (const size of TABLET_SIZES) {
  test.describe(`the library at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('the desk\'s library, with every control 44px under a coarse pointer', async ({ page }) => {
      await openStudio(page)
      // From 600 the library keeps the desk's header (every-command-on-a-phone.md, 600-839).
      await expect(page.locator('.library__brand')).toBeVisible()
      await expect(page.locator('.phone-bar')).toHaveCount(0)
      await expect(page.locator('.phone-create')).toHaveCount(0)
      await expectTargets(page.locator('.library__controls'))
      await expectInsideWindow(page, [page.locator('.library__header')])
    })

    test('a held press on a project opens its menu, as the ⋮ does', async ({ page }) => {
      await openStudio(page)
      await newProjectByTouch(page)
      await openLibrary(page)
      const open = page.getByRole('button', { name: /^Open YouTube video/ }).first()
      await expect(open).toBeVisible()
      await longPress(page, open)
      const menu = page.getByRole('menu', { name: 'Project' })
      await expect(menu).toBeVisible()
      await expect(menu.getByRole('menuitem', { name: 'Rename…' })).toBeVisible()
      // The held press did not open the project.
      await expect(page.locator('.ProseMirror')).toHaveCount(0)
      await page.keyboard.press('Escape')
      await expect(menu).toBeHidden()
      // The card is the open control's hit region (its name's button stretches over it), and
      // the card's ⋯ is a 44px target of its own.
      expect((await boxOf(page.locator('.project-card').first())).height).toBeGreaterThanOrEqual(48)
      await expectTargets(page.locator('.project-list .project-actions').first())
    })
  })
}

test.describe(`a project at ${MEDIUM.width}×${MEDIUM.height}`, () => {
  test.use({ viewport: MEDIUM })

  test('the project\'s tree is a sidebar beside the page, shown by default, and hides', async ({ page }) => {
    await openStudio(page)
    await newProjectByTouch(page)
    const surface = page.locator('.ProseMirror').first()
    const tree = page.getByRole('tree', { name: 'Project' })
    await expect(tree).toBeVisible()
    const sidebar = await boxOf(tree)
    const text = await boxOf(surface)
    expect(sidebar.x + sidebar.width).toBeLessThanOrEqual(text.x + 0.5)
    // No desk menu bar at the medium width, and no phone stack either.
    await expect(page.getByRole('menubar', { name: 'Main menu' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Hide navigator' }).tap()
    await expect(tree).toBeHidden()
    const wide = await boxOf(surface)
    expect(wide.width).toBeGreaterThan(text.width)
    // The Inspector opens as a column beside the page: at 744 the page keeps its line beside
    // it (`tablet-docks.spec.ts` holds the widths where it is a sheet).
    await page.getByRole('button', { name: 'Show properties' }).tap()
    await expect(page.locator('aside.ed-dock--right')).toBeVisible()
    await expect(page.locator('.phone-sheet')).toHaveCount(0)
    await expectInsideWindow(page)
  })
})

test.describe(`a project at ${EXPANDED.width}×${EXPANDED.height}`, () => {
  test.use({ viewport: EXPANDED })

  test('from 840 a touch window is still a tablet: its own top bar, no desk menu bar', async ({ page }) => {
    await openStudio(page)
    await newProjectByTouch(page)
    await expect(page.getByRole('menubar', { name: 'Main menu' })).toHaveCount(0)
    const bar = page.locator('.phone-bar--editor')
    await expect(bar).toBeVisible()
    await expect(page.getByRole('tree', { name: 'Project' })).toBeVisible()
    await expectTargets(bar)
    await expectInsideWindow(page)
    // Arabic content on the desk reads right to left there too.
    await page.locator('.ProseMirror').first().tap()
    await page.keyboard.type(CONTENT.ar.text)
    await expect(page.locator('.ProseMirror').first()).toContainText(CONTENT.ar.text)
  })
})

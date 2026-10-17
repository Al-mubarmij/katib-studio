/**
 * THE TABLET'S DOCKS (ADR 0247 point 8, unit T2; the tablet design's Parts 3.2, 4.4 and 4.5).
 * The writer's job: keep the Inspector and the Shelf beside the page while writing, at any
 * tablet width, with the page never squeezed under a readable line.
 *
 * Journey: `reference/patterns/journeys/a-tablet-in-each-posture.md`. Record:
 * `the-tablet-sidebar-and-split-layouts.md`. Mocks: 01, 02, 04, 07b, 14.
 *
 * A panel docks while the page keeps a 45-character line (385px at the page's 18px text).
 * With the default widths: the Inspector from 707, the sidebar and the Inspector together
 * from 939. Between those the Inspector the writer opens stays and the sidebar opens over the
 * page from its button (`tablet-sidebar-over-page.spec.ts`, the tablet navigation design of
 * 2026-10-16); under 707 the Inspector is a sheet.
 */
import { test, expect, type Page } from '@playwright/test'
import { boxOf, expectInsideWindow } from './phoneHelpers'
import { BOTH_DOCK_FROM, INSPECTOR_DOCKS_FROM, TABLET, TABLET_NAMES, openProject, shoot, topBar, tree } from './tabletHelpers'

/** The page's floor at the default text size: 45 characters and the padding (`besideWidth.ts`). */
const FLOOR = 385

const inspector = (page: Page) => page.locator('aside.ed-dock--right')
const sheet = (page: Page) => page.locator('.phone-sheet')
const stage = (page: Page) => page.locator('.ed-centre')
const shelf = (page: Page) => page.locator('section.ed-shelf')

/** The Inspector is a column at the trailing edge, beside the page, not a sheet over it. */
async function expectDocked(page: Page, width: number): Promise<void> {
  await expect(inspector(page)).toBeVisible()
  await expect(sheet(page)).toHaveCount(0)
  const panel = await boxOf(inspector(page))
  const centre = await boxOf(stage(page))
  expect(panel.x + panel.width, 'the Inspector at the trailing edge').toBeGreaterThanOrEqual(width - 1)
  expect(centre.x + centre.width, 'the page ends where the Inspector starts').toBeLessThanOrEqual(panel.x + 0.5)
  expect(centre.width, 'the page keeps its line').toBeGreaterThanOrEqual(FLOOR)
}

for (const name of TABLET_NAMES) {
  const size = TABLET[name]

  test.describe(`${name}, ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of ['en', 'ar'] as const) {
      test(`the Inspector, by the room the page keeps (${language})`, async ({ page }) => {
        await openProject(page, language)
        const show = topBar(page).getByRole('button', { name: 'Show properties' })
        const hide = show
        if (size.width >= BOTH_DOCK_FROM) {
          // Room for both: the sidebar and the Inspector stand beside the page from the start.
          await expectDocked(page, size.width)
          await expect(tree(page)).toBeVisible()
          await shoot(page, `docks-${name}-${language}`)
          await hide.tap()
          await expect(inspector(page)).toHaveCount(0)
          await expect(tree(page)).toBeVisible()
        } else if (size.width >= INSPECTOR_DOCKS_FROM) {
          // Room for one beside the page: the sidebar first; the Inspector, once opened, docks
          // and the sidebar leaves the layout.
          await expect(tree(page)).toBeVisible()
          await expect(inspector(page)).toHaveCount(0)
          await show.tap()
          await expectDocked(page, size.width)
          await expect(tree(page)).toBeHidden()
          await shoot(page, `docks-${name}-${language}`)
          // Closing it brings the sidebar back.
          await hide.tap()
          await expect(inspector(page)).toHaveCount(0)
          await expect(tree(page)).toBeVisible()
          // The sidebar's own button, pressed while the Inspector is open, lays the sidebar over
          // the page and the Inspector stays docked (it no longer swaps them).
          await show.tap()
          await expectDocked(page, size.width)
          await topBar(page).getByRole('button', { name: 'Show navigator' }).tap()
          await expect(tree(page)).toBeVisible()
          await expect(page.locator('aside#ed-navigator')).toHaveClass(/ed-dock--over-page/)
          await expect(inspector(page)).toBeVisible()
        } else {
          // Under the floor: a sheet over the page, the sidebar where it was.
          await show.tap()
          await expect(sheet(page).filter({ has: page.getByRole('button', { name: 'Hide properties' }) })).toBeVisible()
          await expect(tree(page)).toBeVisible()
          await shoot(page, `docks-${name}-${language}`)
        }
        await expectInsideWindow(page)
      })
    }

    test('the Shelf docks under the page, never a sheet', async ({ page }) => {
      await openProject(page)
      await topBar(page).getByRole('button', { name: 'More' }).tap()
      const menu = page.getByRole('menu', { name: 'More' })
      await menu.getByRole('menuitem', { name: 'View', exact: true }).tap()
      await page.getByRole('menuitemcheckbox', { name: 'Show shelf' }).tap()
      await expect(shelf(page)).toBeVisible()
      await expect(sheet(page)).toHaveCount(0)
      const panel = await boxOf(shelf(page))
      const centre = await boxOf(stage(page))
      expect(panel.y, 'the Shelf under the page').toBeGreaterThanOrEqual(centre.y + centre.height - 0.5)
      near(panel.y + panel.height, size.height, 'the Shelf at the foot')
      expect(centre.height, 'the page keeps room above the Shelf').toBeGreaterThan(200)
      await expectInsideWindow(page, [shelf(page)])
      await shoot(page, `shelf-${name}`)
    })
  })
}

function near(actual: number, expected: number, what: string): void {
  expect(Math.abs(actual - expected), `${what}: ${actual} against ${expected}`).toBeLessThanOrEqual(1)
}

test.describe('a window resized through every width', () => {
  test.use({ viewport: TABLET.landscape13 })

  test('the page keeps its line at each width from 620 to 1400, with both panels asked for', async ({ page }) => {
    await openProject(page)
    // At 1366 both are open. Walk down and back up; iPadOS 26 windows take any width.
    const widths: number[] = []
    for (let width = 1400; width >= 620; width -= 30) widths.push(width)
    for (let width = 620; width <= 1400; width += 65) widths.push(width)
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1024 })
      await expect
        .poll(async () => (await boxOf(stage(page))).width, { message: `the page at ${width}` })
        .toBeGreaterThanOrEqual(FLOOR)
      // Both from 939; one side panel under it (the sidebar: it was opened by default and the
      // Inspector was never opened by hand), and under 707 the Inspector's sheet stays shut.
      await expect(inspector(page), `the Inspector at ${width}`).toHaveCount(width >= BOTH_DOCK_FROM ? 1 : 0)
      await expect(tree(page), `the sidebar at ${width}`).toBeVisible()
      await expect(sheet(page)).toHaveCount(0)
      await expectInsideWindow(page)
    }
  })
})

/**
 * A TABLET'S SIDEBAR OVER THE PAGE (ADR 0247 point 8; `reference/tablet-navigation-design-
 * 2026-10-16.md` §6). The writer's job: reach any of the project's screens on an upright iPad
 * while the Inspector stays open beside the page.
 *
 * Where the writer opened the Inspector and the page cannot keep its 45-character line beside
 * both panels (707 to 938 at the default widths), the sidebar's button lays the sidebar over the
 * page's leading edge and dims the rest (UIKit's `oneOverSecondary`); a pick, a tap on the dim
 * or Escape closes it, and the Inspector never moves. The tree opens with Deliverables closed,
 * so the project's own screens are in view on an upright iPad.
 *
 * Pictures for the owner: `TABLET_NAV_SHOTS=<dir>` runs the last block, which only takes them.
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { test, expect, type Page } from '@playwright/test'
import { boxOf, expectInsideWindow } from './phoneHelpers'
import {
  BOTH_DOCK_FROM,
  INSPECTOR_DOCKS_FROM,
  dockedInspector,
  openProject,
  shoot,
  sidebar,
  sidebarButton,
  sidebarDim,
  topBar,
  tree,
} from './tabletHelpers'

/** The page's floor at the default text size (`besideWidth.ts`). */
const FLOOR = 385
/** The sidebar's default width (`EditorPage.tsx`, LEFT_DEFAULT). */
const SIDEBAR = 232

/** The upright iPads the design names: mini, Air (and the 11-inch's 820), 11-inch Pro. */
const UPRIGHT = [
  { name: 'mini', width: 744, height: 1133 },
  { name: 'air', width: 820, height: 1180 },
  { name: 'pro11', width: 834, height: 1194 },
] as const

const stage = (page: Page) => page.locator('.ed-centre')
const showProperties = (page: Page) => topBar(page).getByRole('button', { name: 'Show properties' })
const row = (page: Page, name: string) => tree(page).getByRole('treeitem', { name, exact: true })
const barTitle = (page: Page) => topBar(page).locator('.phone-bar__title')

/** The sidebar lies over the page at the leading edge, with the dim, and the Inspector stands. */
async function expectOverPage(page: Page, width: number, rtl = false): Promise<void> {
  await expect(sidebar(page)).toHaveClass(/ed-dock--over-page/)
  await expect(sidebarDim(page)).toBeVisible()
  await expect(sidebarButton(page)).toHaveAttribute('aria-expanded', 'true')
  await expect(sidebarButton(page)).toHaveAccessibleName('Hide navigator')
  // The slide has ended (240 ms, `--w-motion-drawer`).
  await expect.poll(() => sidebar(page).evaluate((el) => el.getAnimations().length)).toBe(0)
  const box = await boxOf(sidebar(page))
  if (rtl) expect(Math.abs(box.x + box.width - width), 'at the right edge').toBeLessThanOrEqual(1)
  else expect(Math.abs(box.x), 'at the left edge').toBeLessThanOrEqual(1)
  expect(Math.abs(box.width - SIDEBAR), 'at its own width').toBeLessThanOrEqual(1)
  // The page, the toolbar and the Inspector behind take nothing while it is open.
  expect(await stage(page).evaluate((el) => (el as HTMLElement).inert), 'the page is inert').toBe(true)
  expect(await dockedInspector(page).evaluate((el) => (el as HTMLElement).inert), 'the Inspector is inert').toBe(true)
}

/** Closed again: no sidebar in the layout, no dim, nothing inert, the Inspector where it was. */
async function expectClosedWithInspector(page: Page, inspectorX: number): Promise<void> {
  await expect(sidebar(page)).toHaveCount(0)
  await expect(sidebarDim(page)).toHaveCount(0)
  await expect(sidebarButton(page)).toHaveAccessibleName('Show navigator')
  await expect(dockedInspector(page)).toBeVisible()
  expect((await boxOf(dockedInspector(page))).x, 'the Inspector did not move').toBeCloseTo(inspectorX, 0)
  expect(await stage(page).evaluate((el) => (el as HTMLElement).inert)).toBe(false)
}

const focusIsInSidebar = (page: Page) => page.evaluate(() => document.activeElement?.closest('#ed-navigator') !== null)
const focusIsOnButton = (page: Page) =>
  page.evaluate(() => document.activeElement?.closest('.phone-bar--editor') !== null && document.activeElement?.getAttribute('aria-label') === 'Show navigator')

for (const size of UPRIGHT) {
  test.describe(`${size.name} upright, ${size.width}×${size.height}`, () => {
    test.use({ viewport: { width: size.width, height: size.height } })

    for (const language of ['en', 'ar'] as const) {
      test(`the Inspector stays and the sidebar opens over the page (${language})`, async ({ page }) => {
        await openProject(page, language)
        // The project opens with the sidebar docked and the Inspector waiting.
        await expect(tree(page)).toBeVisible()
        await expect(sidebar(page)).not.toHaveClass(/ed-dock--over-page/)
        await expect(dockedInspector(page)).toHaveCount(0)

        // The writer opens the Inspector: it docks, the sidebar leaves the layout, the page
        // keeps its line.
        await showProperties(page).tap()
        await expect(dockedInspector(page)).toBeVisible()
        await expect(sidebar(page)).toHaveCount(0)
        expect((await boxOf(stage(page))).width, 'the page keeps its line').toBeGreaterThanOrEqual(FLOOR)
        const inspectorX = (await boxOf(dockedInspector(page))).x

        // The sidebar's button lays it over the page; the Inspector stays.
        await sidebarButton(page).tap()
        await expectOverPage(page, size.width)
        await expect(dockedInspector(page)).toBeVisible()
        expect((await boxOf(dockedInspector(page))).x, 'the Inspector did not move').toBeCloseTo(inspectorX, 0)
        await expect.poll(() => focusIsInSidebar(page), { message: 'focus is in the tree' }).toBe(true)
        await shoot(page, `over-page-${size.name}-${language}`)

        // A group's chevron does not close it.
        await row(page, 'Deliverables').locator('.pt-twisty-hit').tap()
        await expect(row(page, 'Shot list')).toBeVisible()
        await expect(sidebarDim(page)).toBeVisible()

        // Picking Keywords shows Keywords and closes the sidebar; the Inspector stays open.
        await row(page, 'Keywords').tap()
        await expect(barTitle(page)).toContainText('Keywords')
        await expectClosedWithInspector(page, inspectorX)

        // A tap on the dim closes it and does nothing else; the keyboard is back on the button.
        await sidebarButton(page).tap()
        await expectOverPage(page, size.width)
        await page.touchscreen.tap(size.width - 60, Math.round(size.height / 2))
        await expectClosedWithInspector(page, inspectorX)
        await expect(barTitle(page)).toContainText('Keywords')
        await expect.poll(() => focusIsOnButton(page)).toBe(true)

        // Escape closes it too.
        await sidebarButton(page).tap()
        await expectOverPage(page, size.width)
        await expect.poll(() => focusIsInSidebar(page)).toBe(true)
        await page.keyboard.press('Escape')
        await expectClosedWithInspector(page, inspectorX)
        await expect.poll(() => focusIsOnButton(page)).toBe(true)

        // Closing the Inspector brings the sidebar back, docked.
        await showProperties(page).tap()
        await expect(dockedInspector(page)).toHaveCount(0)
        await expect(tree(page)).toBeVisible()
        await expect(sidebar(page)).not.toHaveClass(/ed-dock--over-page/)
        await expectInsideWindow(page)
      })

      test(`the project's own screens are in view at the start (${language})`, async ({ page }) => {
        await openProject(page, language)
        const view = await boxOf(tree(page).locator('..'))
        await expect(row(page, 'Deliverables')).toHaveAttribute('aria-expanded', 'false')
        await expect(row(page, 'Sections')).toHaveAttribute('aria-expanded', 'true')
        for (const name of ['Brief', 'Materials', 'Names and terms', 'Keywords']) {
          const box = await boxOf(row(page, name))
          expect(box.y + box.height, `${name} above the sidebar's foot`).toBeLessThanOrEqual(view.y + view.height + 0.5)
          expect(box.y + box.height, `${name} inside the window`).toBeLessThanOrEqual(size.height + 0.5)
        }
        // What the writer opens stays open while the sidebar floats and docks.
        await row(page, 'Deliverables').locator('.pt-twisty-hit').tap()
        await showProperties(page).tap()
        await sidebarButton(page).tap()
        await expect(row(page, 'Deliverables')).toHaveAttribute('aria-expanded', 'true')
        await page.keyboard.press('Escape')
        await showProperties(page).tap()
        await expect(row(page, 'Deliverables')).toHaveAttribute('aria-expanded', 'true')
      })
    }
  })
}

test.describe('every width line', () => {
  test.use({ viewport: { width: 834, height: 1194 } })

  test('nothing floats under the Inspector floor; it floats from there; both dock from 939', async ({ page }) => {
    await openProject(page)
    await showProperties(page).tap()
    for (const width of [INSPECTOR_DOCKS_FROM - 1, INSPECTOR_DOCKS_FROM, 820, BOTH_DOCK_FROM - 1, BOTH_DOCK_FROM, 1180]) {
      await page.setViewportSize({ width, height: 1024 })
      if (width < INSPECTOR_DOCKS_FROM) {
        // The Inspector is a sheet here, closed, and the sidebar docks.
        await expect(dockedInspector(page), `${width}`).toHaveCount(0)
        await expect(sidebar(page), `${width}`).not.toHaveClass(/ed-dock--over-page/)
        await expect(tree(page)).toBeVisible()
        await expect(sidebarButton(page)).toHaveAccessibleName('Hide navigator')
      } else if (width < BOTH_DOCK_FROM) {
        await expect(dockedInspector(page), `${width}`).toBeVisible()
        await expect(sidebar(page), `${width}`).toHaveCount(0)
        await sidebarButton(page).tap()
        await expectOverPage(page, width)
        await page.keyboard.press('Escape')
        await expect(sidebar(page)).toHaveCount(0)
      } else {
        await expect(dockedInspector(page), `${width}`).toBeVisible()
        await expect(tree(page), `${width}`).toBeVisible()
        await expect(sidebar(page)).not.toHaveClass(/ed-dock--over-page/)
        await expect(sidebarDim(page)).toHaveCount(0)
      }
      expect((await boxOf(stage(page))).width, `the page at ${width}`).toBeGreaterThanOrEqual(FLOOR)
      await expectInsideWindow(page)
    }
  })
})

test.describe('turning the iPad', () => {
  test.use({ viewport: { width: 1180, height: 820 } })

  for (const language of ['en', 'ar'] as const) {
    test(`sideways to upright and back (${language})`, async ({ page }) => {
      await openProject(page, language)
      // Sideways both dock; the writer closes the Inspector and opens it again by a tap.
      await expect(dockedInspector(page)).toBeVisible()
      await showProperties(page).tap()
      await expect(dockedInspector(page)).toHaveCount(0)
      await showProperties(page).tap()
      await expect(dockedInspector(page)).toBeVisible()
      await expect(tree(page)).toBeVisible()

      // Upright: the Inspector the writer opened stays, the sidebar waits behind its button.
      await page.setViewportSize({ width: 820, height: 1180 })
      await expect(dockedInspector(page)).toBeVisible()
      await expect(sidebar(page)).toHaveCount(0)
      await sidebarButton(page).tap()
      await expectOverPage(page, 820)

      // Sideways again with the sidebar over the page: it docks, the dim goes, it stays shown.
      await page.setViewportSize({ width: 1180, height: 820 })
      await expect(sidebarDim(page)).toHaveCount(0)
      await expect(sidebar(page)).not.toHaveClass(/ed-dock--over-page/)
      await expect(tree(page)).toBeVisible()
      await expect(dockedInspector(page)).toBeVisible()
      expect(await stage(page).evaluate((el) => (el as HTMLElement).inert)).toBe(false)
      await expectInsideWindow(page)
    })
  }

  test('an Inspector the studio opened waits upright, and the sidebar docks', async ({ page }) => {
    await openProject(page)
    await expect(dockedInspector(page)).toBeVisible()
    await page.setViewportSize({ width: 820, height: 1180 })
    await expect(dockedInspector(page)).toHaveCount(0)
    await expect(tree(page)).toBeVisible()
    await expect(sidebar(page)).not.toHaveClass(/ed-dock--over-page/)
  })
})

test.describe('mirrored', () => {
  test.use({ viewport: { width: 820, height: 1180 } })

  test('forced right to left, the sidebar floats at the right and the Inspector is at the left', async ({ page }) => {
    await openProject(page, 'ar')
    await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'))
    await showProperties(page).tap()
    const inspector = await boxOf(dockedInspector(page))
    expect(inspector.x, 'the Inspector at the left').toBeLessThanOrEqual(1)
    await sidebarButton(page).tap()
    await expectOverPage(page, 820, true)
    await shoot(page, 'over-page-mirrored')
  })
})

/* ---- Pictures for the owner (`TABLET_NAV_SHOTS=<dir>`; the design's §8) -------------------- */

const SHOTS = process.env.TABLET_NAV_SHOTS
const PICTURE_SIZES = [...UPRIGHT, { name: 'air-sideways', width: 1180, height: 820 }] as const

async function picture(page: Page, file: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  // Let a slide or a fade finish before the picture.
  await page.waitForTimeout(400)
  await page.screenshot({ path: join(SHOTS, `${file}.png`), scale: 'css' })
}

test.describe('pictures', () => {
  test.skip(!SHOTS, 'pictures only when TABLET_NAV_SHOTS names a folder')

  for (const size of PICTURE_SIZES) {
    for (const language of ['en', 'ar'] as const) {
      test(`${language} ${size.width}×${size.height}`, async ({ page }) => {
        await page.setViewportSize({ width: size.width, height: size.height })
        const name = `${language}-${size.width}x${size.height}`
        await openProject(page, language)
        await picture(page, `${name}-4-new-project`)
        // The Inspector open (by a tap where the window does not open it by itself).
        if ((await dockedInspector(page).count()) === 0) await showProperties(page).tap()
        await expect(dockedInspector(page)).toBeVisible()
        await picture(page, `${name}-1-inspector`)
        // The sidebar button tapped, where the sidebar is not already beside the page.
        if (size.width < BOTH_DOCK_FROM) {
          await topBar(page).getByRole('button', { name: 'Show navigator' }).tap()
          await picture(page, `${name}-2-sidebar-tapped`)
        }
        await tree(page).getByRole('treeitem', { name: 'Keywords', exact: true }).tap()
        await expect(barTitle(page)).toContainText('Keywords')
        await picture(page, `${name}-3-keywords`)
      })
    }
  }
})

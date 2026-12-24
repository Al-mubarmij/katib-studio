/**
 * WHERE EACH FLOATING SURFACE LANDS, IN A REAL ENGINE (roadmap D-B5, ADR 0046).
 *
 * One positioner places every floating surface (`shared/floatingMenu.ts`). jsdom has no
 * layout, so `floatingMenu.test.ts` pins the arithmetic and this file pins the screen:
 * each surface the desk has, opened left-to-right and right-to-left, measured against
 * the thing it hangs from. The numbers are the ones each surface's own positioner gave
 * before the five became one. A phone's pull-down and lifted row are measured by
 * `phone-shell.spec.ts` and `phone-library.spec.ts`, the caret menu by `atMenu.spec.ts`.
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { newProject } from './helpers'

const GAP = 4
const MARGIN = 8

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox()
  expect(box).not.toBeNull()
  return { left: box!.x, right: box!.x + box!.width, top: box!.y, bottom: box!.y + box!.height }
}

const near = (actual: number, expected: number, what: string) =>
  expect(Math.abs(actual - expected), `${what}: ${actual} against ${expected}`).toBeLessThanOrEqual(1)

async function open(page: Page, direction: 'ltr' | 'rtl'): Promise<void> {
  await newProject(page)
  await page.evaluate((dir) => {
    document.documentElement.dir = dir
  }, direction)
}

for (const direction of ['ltr', 'rtl'] as const) {
  const rtl = direction === 'rtl'
  /** The inline-start and inline-end edges of a box, as this direction reads them. */
  const start = (box: Box) => (rtl ? box.right : box.left)
  const end = (box: Box) => (rtl ? box.left : box.right)

  test.describe(`floating surfaces, ${direction}`, () => {
    test("a menu's drop hangs under its title from the start edge, and a flyout opens beside its row", async ({
      page,
    }) => {
      await open(page, direction)
      const title = page.getByRole('menuitem', { name: 'File', exact: true })
      await title.click()
      const drop = page.getByRole('menu', { name: 'File' })
      await expect(drop).toBeVisible()
      const [titleBox, dropBox] = [await boxOf(title), await boxOf(drop)]
      near(dropBox.top, titleBox.bottom + GAP, 'the drop is 4px under its title')
      near(start(dropBox), start(titleBox), 'the drop starts where its title starts')

      const row = page.getByRole('menuitem', { name: 'Export', exact: true })
      await row.click()
      const flyout = page.getByRole('menu', { name: 'Export' })
      await expect(flyout).toBeVisible()
      const [rowBox, flyoutBox] = [await boxOf(row), await boxOf(flyout)]
      near(start(flyoutBox), end(rowBox) + (rtl ? -GAP : GAP), 'the flyout opens 4px past the end of its row')
      // 4px above its row, or slid up to stay 8px inside the foot of the window.
      const foot = page.viewportSize()!.height - MARGIN
      near(flyoutBox.top, Math.min(rowBox.top - GAP, foot - (flyoutBox.bottom - flyoutBox.top)), 'the flyout sits by its row')
      expect(flyoutBox.bottom).toBeLessThanOrEqual(foot + 1)
    })

    test("a button's menu hangs under it, their end edges in line", async ({ page }) => {
      await open(page, direction)
      // A keyword on a section gives the page its Keywords menu.
      await page.locator('.ProseMirror p').first().click()
      const add = page.getByRole('button', { name: /^Add a keyword to / }).first()
      if (!(await add.isVisible())) await page.locator('.ed-statusbar').getByRole('button', { name: 'Properties', exact: true }).click()
      await add.click()
      await page.keyboard.type('Lane')
      await page.keyboard.press('Enter')
      const button = page.locator('.ed-lanes-toggle')
      await button.click()
      const drop = page.locator('.ed-lanes-menu--float')
      await expect(drop).toBeVisible()
      const [buttonBox, dropBox] = [await boxOf(button), await boxOf(drop)]
      near(dropBox.top, buttonBox.bottom + GAP, 'the menu is 4px under its button')
      near(end(dropBox), end(buttonBox), 'the menu ends where its button ends')
    })

    test('a tooltip is centred on what it names and never covers it', async ({ page }) => {
      await open(page, direction)
      const control = page.locator('.ed-statusbar').getByRole('button', { name: 'Navigator', exact: true })
      await control.hover()
      const bubble = page.locator('.w-tooltip')
      await expect(bubble).toHaveText('Navigator', { timeout: 2_000 })
      const [controlBox, bubbleBox] = [await boxOf(control), await boxOf(bubble)]
      // The status bar is at the foot of the window: no room below, so it is above.
      near(bubbleBox.bottom, controlBox.top - GAP, 'the tooltip is 4px above the control')
      const centre = (controlBox.left + controlBox.right) / 2
      const width = bubbleBox.right - bubbleBox.left
      const window = page.viewportSize()!.width
      const centred = Math.max(MARGIN, Math.min(centre - width / 2, window - width - MARGIN))
      near(bubbleBox.left, centred, 'the tooltip is centred, kept 8px inside the window')
    })

    test('the menu at the pointer opens from it, and above it near the foot of the window', async ({ page }) => {
      await open(page, direction)
      const paragraph = page.locator('.ProseMirror p').first()
      await paragraph.click()
      await page.keyboard.type('word')
      // The writing is English, so its words start at the paragraph's left in both.
      await paragraph.dblclick({ position: { x: 12, y: 10 } })
      // The menu opens over words in hand, and the shell learns of them a render after
      // the double-click: a right-click sooner than a hand can make it gets the browser's.
      await page.waitForTimeout(400)
      const at = await boxOf(paragraph)
      const point = { x: at.left + 12, y: (at.top + at.bottom) / 2 }
      await page.mouse.click(point.x, point.y, { button: 'right' })
      const menu = page.getByRole('menu', { name: 'Selection' })
      await expect(menu).toBeVisible()
      let menuBox = await boxOf(menu)
      near(start(menuBox), point.x, 'the menu starts at the pointer')
      near(menuBox.top, point.y, 'the menu opens under the pointer')
      await page.keyboard.press('Escape')
      await expect(menu).toHaveCount(0)

      // A paragraph low in the window: no room under the pointer, and room above it. The menu is
      // taller than the usual test window allows.
      await page.setViewportSize({ width: page.viewportSize()!.width, height: 1000 })
      const height = menuBox.bottom - menuBox.top
      await paragraph.click()
      await page.keyboard.press('End')
      for (let line = 0; line < 40; line += 1) await page.keyboard.press('Enter')
      await page.keyboard.type('last')
      const lastLine = page.locator('.ProseMirror p', { hasText: 'last' }).last()
      await lastLine.dblclick({ position: { x: 12, y: 10 } })
      // The page scrolls to the new line; a menu closes when the page moves under it.
      await page.waitForTimeout(400)
      const last = await boxOf(lastLine)
      const low = { x: last.left + 12, y: (last.top + last.bottom) / 2 }
      const foot = page.viewportSize()!.height - MARGIN
      expect(low.y + height, 'no room under the pointer').toBeGreaterThan(foot)
      expect(low.y - height, 'room above the pointer').toBeGreaterThanOrEqual(MARGIN)
      await page.mouse.click(low.x, low.y, { button: 'right' })
      await expect(menu).toBeVisible()
      menuBox = await boxOf(menu)
      near(menuBox.bottom, low.y, 'the menu ends at the pointer')
      near(start(menuBox), low.x, 'the menu still starts at the pointer')
    })
  })
}

/**
 * TOUCH ON A TABLET'S TREE (ADR 0247 points 8 and 9, unit T4; the tablet design's Part 4.3).
 * The writer's job: reach a row's own acts with a finger, and put the sections in order.
 *
 * Journey: `reference/patterns/journeys/a-tablet-in-each-posture.md`. Record:
 * `a-long-press-menu-on-a-row.md`. Mock: 02 (the sidebar).
 *
 * A finger held on a row opens the menu a secondary click opens on the desk. Order is the
 * desk's own drag. Playwright cannot hold a finger and move it into the browser's drag, so the
 * drag is driven here by the drag events themselves; that a held finger lifts a row in Safari
 * on an iPad is for the device walk (the design's Part 11).
 */
import { test, expect, type Locator, type Page } from '@playwright/test'
import { boxOf, expectInsideWindow, longPress } from './phoneHelpers'
import { TABLET, TABLET_NAMES, openProject, shoot, tree, writing } from './tabletHelpers'

const sectionRows = (page: Page): Locator => tree(page).locator('[data-tree-section-id]')
const menu = (page: Page): Locator => page.getByRole('menu')
const names = (rows: Locator) => rows.evaluateAll((all) => all.map((row) => row.getAttribute('data-tree-section-id')))

for (const name of TABLET_NAMES) {
  const size = TABLET[name]

  test.describe(`${name}, ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of ['en', 'ar'] as const) {
      test(`a held finger on a section's row opens the row's menu where the finger is (${language})`, async ({ page }) => {
        await openProject(page, language)
        const row = sectionRows(page).nth(1)
        await expect(row).toBeVisible()
        const box = await boxOf(row)
        expect(box.height, 'a row is a 44-point target').toBeGreaterThanOrEqual(43.5)
        const before = await writing(page).evaluate((element) => {
          let scroller: HTMLElement | null = element.parentElement
          while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement
          return scroller?.scrollTop ?? 0
        })
        await longPress(page, row)
        await expect(menu(page)).toBeVisible()
        // The desk's own menu for a section's row, drawn as a tablet's popover at the row.
        const rows = (await menu(page).getByRole('menuitem').allInnerTexts()).map((word) => word.trim().split('\n')[0])
        expect(rows.length).toBeGreaterThan(1)
        const drawn = await boxOf(menu(page))
        expect(drawn.width, 'a popover, not a sheet across the window').toBeLessThan(size.width * 0.6)
        expect(Math.abs(drawn.y - (box.y + box.height / 2)), 'the menu is at the row').toBeLessThan(size.height / 2)
        await expectInsideWindow(page, [menu(page)])
        await shoot(page, `tree-hold-${name}-${language}`)
        // The lift did not also take the page somewhere.
        const after = await writing(page).evaluate((element) => {
          let scroller: HTMLElement | null = element.parentElement
          while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement
          return scroller?.scrollTop ?? 0
        })
        expect(after).toBe(before)
        await page.keyboard.press('Escape')
        await expect(menu(page)).toHaveCount(0)
      })
    }

    test('a tap still opens the row, and a short touch opens no menu', async ({ page }) => {
      await openProject(page)
      const row = sectionRows(page).nth(1)
      await longPress(page, row, 150)
      await page.waitForTimeout(500)
      await expect(menu(page)).toHaveCount(0)
      await row.tap()
      await expect(menu(page)).toHaveCount(0)
    })

    test('the sections are put in order by the drag, and a row lifted lets its menu go', async ({ page }) => {
      await openProject(page)
      const rows = sectionRows(page)
      const before = await names(rows)
      expect(before.length).toBeGreaterThanOrEqual(3)
      await expect(rows.first()).toHaveAttribute('draggable', 'true')
      // The menu is open on the first row when the drag starts.
      await longPress(page, rows.first())
      await expect(menu(page)).toBeVisible()
      await page.evaluate(() => {
        const all = [...document.querySelectorAll<HTMLElement>('[role="tree"] [data-tree-section-id]')]
        const from = all[0]
        const to = all[2]
        if (!from || !to) throw new Error('rows not found')
        const data = new DataTransfer()
        const send = (target: HTMLElement, type: string) =>
          target.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data }))
        send(from, 'dragstart')
        ;(window as unknown as { tabletDrag: () => void }).tabletDrag = () => {
          send(to, 'dragover')
          send(to, 'drop')
          send(from, 'dragend')
        }
      })
      await expect(menu(page)).toHaveCount(0)
      await page.evaluate(() => (window as unknown as { tabletDrag: () => void }).tabletDrag())
      await expect.poll(() => names(sectionRows(page))).toEqual([before[1], before[2], before[0], ...before.slice(3)])
    })
  })
}

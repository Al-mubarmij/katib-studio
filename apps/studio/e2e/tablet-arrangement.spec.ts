/**
 * THE TABLET'S ARRANGEMENT AND BARS (ADR 0247 point 8, unit T1; the tablet design's Parts 3.1,
 * 4.1, 4.3, 4.6 and 6). The writer's job: on a tablet at any width, upright, on its side or
 * beside another app, write with one top bar and the toolbar above the page, and reach every
 * command by touch.
 *
 * Journey: `reference/patterns/journeys/a-tablet-in-each-posture.md`. Record:
 * `the-tablet-sidebar-and-split-layouts.md`. Mocks: 01, 03, 07, 08, 10, 10b, 14.
 *
 * A touch window from 840 is a tablet, not the desk: an iPad on its side is 1024 to 1376 wide,
 * and its first pointer stays coarse with a trackpad attached. Both tablet projects of
 * `playwright.config.ts` have a coarse first pointer.
 */
import { test, expect } from '@playwright/test'
import { CONTENT, boxOf, expectInsideWindow, expectTargets, openStudio, near } from './phoneHelpers'
import {
  INSPECTOR_DOCKS_FROM,
  TABLET,
  TABLET_NAMES,
  THIRD_OF_11,
  barOrder,
  openProject,
  rowsOf,
  shoot,
  sidebarHead,
  topBar,
  tree,
  writing,
} from './tabletHelpers'

const LIBRARY_MORE = ['Preferences…', 'Open the YouTube video tutorial project', 'Open the Campaign tutorial project', 'Command palette', 'About Katib Studio', 'Studio help']

for (const name of TABLET_NAMES) {
  const size = TABLET[name]
  const roomy = size.width >= INSPECTOR_DOCKS_FROM

  test.describe(`${name}, ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of ['en', 'ar'] as const) {
      test(`one top bar and the toolbar above the page, no desk bars (${language})`, async ({ page }) => {
        await openProject(page, language)
        // No desk menu bar, project bar or status bar on a touch window at any width.
        await expect(page.getByRole('menubar', { name: 'Main menu' })).toHaveCount(0)
        await expect(page.locator('.ed-topbar')).toHaveCount(0)
        await expect(page.locator('.ed-statusbar')).toHaveCount(0)
        const bar = await boxOf(topBar(page))
        near(bar.y, 0, 'the bar at the top')
        near(bar.height, 48, 'the top bar')
        near(bar.width, size.width, 'the bar runs the width')
        // The toolbar is the next thing under it, and the page under that: 92px of bars.
        const toolbar = await boxOf(page.getByRole('toolbar', { name: 'Formatting' }))
        expect(toolbar.y, 'the toolbar under the bar').toBeGreaterThanOrEqual(bar.height - 1)
        expect(toolbar.y + toolbar.height, 'the bars end by 100px').toBeLessThanOrEqual(100)
        // The bar's controls in the HIG's zones: back, the sidebar button, then the trailing
        // acts ending in More and the one primary act.
        await barOrder(page, [
          'Back to the Library',
          'Hide navigator',
          'Undo',
          ...(roomy ? ['Redo'] : []),
          'Show properties',
          'More',
          'Hand off',
        ])
        if (!roomy) await expect(topBar(page).getByRole('button', { name: 'Redo', exact: true })).toHaveCount(0)
        await expectTargets(topBar(page))
        await expectInsideWindow(page, [topBar(page)])
        // The words the writer wrote read in their own direction; the frame stays left to right.
        await expect(writing(page).getByText(CONTENT[language].text)).toHaveCSS('direction', language === 'ar' ? 'rtl' : 'ltr')
        const sidebar = await boxOf(tree(page))
        expect(sidebar.x + sidebar.width).toBeLessThanOrEqual((await boxOf(writing(page))).x + 0.5)
        await shoot(page, `workspace-${name}-${language}`)
      })
    }

    test('the sidebar\'s head names the project and holds the project\'s More', async ({ page }) => {
      await openProject(page)
      const head = sidebarHead(page)
      await expect(head.getByRole('heading', { level: 2 })).toHaveText('YouTube video')
      near((await boxOf(head)).height, 48, 'the head', 1.5)
      await expectTargets(head)
      await head.getByRole('button', { name: 'More' }).tap()
      const menu = page.getByRole('menu', { name: 'Project' })
      const rows = await rowsOf(menu)
      for (const row of ['Rename…', 'Language', 'Download a copy (.ktb)…', 'Show deleted documents', 'Studio help']) expect(rows).toContain(row)
      // Hand off is the bar's act, never a row here.
      expect(rows.some((row) => row.startsWith('Hand off'))).toBe(false)
      await shoot(page, `project-more-${name}`)
      // Rename… turns the name into a field in the head.
      await menu.getByRole('menuitem', { name: 'Rename…' }).tap()
      const field = head.getByRole('textbox', { name: 'Project name' })
      await expect(field).toBeVisible()
      await field.fill('The Andalus episode')
      await page.keyboard.press('Enter')
      await expect(head.getByRole('heading', { level: 2 })).toHaveText('The Andalus episode')
    })

    test('More holds the page\'s commands, and the project\'s group only while the sidebar is hidden', async ({ page }) => {
      await openProject(page)
      const more = topBar(page).getByRole('button', { name: 'More' })
      await more.tap()
      const menu = page.getByRole('menu', { name: 'More' })
      let rows = await rowsOf(menu)
      for (const row of ['Rename…', 'Find and replace', 'Word count', 'View', 'Export', 'Preferences…', 'Command palette', 'Studio help']) {
        expect(rows, row).toContain(row)
      }
      expect(rows).not.toContain('Project')
      expect(rows.includes('Redo')).toBe(!roomy)
      expect(rows.some((row) => row.startsWith('Hand off'))).toBe(false)
      await shoot(page, `more-${name}`)
      await page.keyboard.press('Escape')
      await expect(menu).toBeHidden()
      await topBar(page).getByRole('button', { name: 'Hide navigator' }).tap()
      await expect(tree(page)).toBeHidden()
      await more.tap()
      rows = await rowsOf(menu)
      expect(rows).toContain('Project')
    })

    test('the word counter shows only once View turns it on', async ({ page }) => {
      await openProject(page)
      const counter = page.locator('.phone-counter')
      await expect(counter).toHaveCount(0)
      await topBar(page).getByRole('button', { name: 'More' }).tap()
      const menu = page.getByRole('menu', { name: 'More' })
      await menu.getByRole('menuitem', { name: 'View', exact: true }).tap()
      await page.getByRole('menuitemcheckbox', { name: 'Show Word Count' }).tap()
      await expect(counter).toBeVisible()
      await expectInsideWindow(page, [counter])
    })

    test('Hand off, the bar\'s primary act, opens the hand-off', async ({ page }) => {
      await openProject(page)
      await topBar(page).getByRole('button', { name: 'Hand off', exact: true }).tap()
      await expect(page.getByRole('heading', { name: /Hand off/ }).first()).toBeVisible()
      await expect(tree(page)).toBeVisible()
      await shoot(page, `hand-off-${name}`)
    })

    test('the library has a More for what the desk reaches by keyboard', async ({ page }) => {
      await openStudio(page)
      const more = page.locator('.library__header').getByRole('button', { name: 'More' })
      await expect(more).toBeVisible()
      await expectTargets(page.locator('.library__controls'))
      await more.tap()
      const menu = page.getByRole('menu', { name: 'More' })
      const rows = await rowsOf(menu)
      for (const row of LIBRARY_MORE) expect(rows, row).toContain(row)
      await expectInsideWindow(page, [menu])
      await shoot(page, `library-more-${name}`)
      await menu.getByRole('menuitem', { name: 'Preferences…' }).tap()
      await expect(page.getByRole('dialog', { name: 'Preferences' })).toBeVisible()
    })

    test('forced right to left, the frame mirrors: the sidebar at the right, back at the right', async ({ page }) => {
      await openProject(page, 'ar')
      await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'))
      const sidebar = await boxOf(tree(page))
      const text = await boxOf(writing(page))
      expect(sidebar.x, 'the sidebar after the page').toBeGreaterThanOrEqual(text.x + text.width - 0.5)
      const back = await boxOf(topBar(page).getByRole('button', { name: 'Back to the Library' }))
      const handOff = await boxOf(topBar(page).getByRole('button', { name: 'Hand off', exact: true }))
      expect(back.x, 'back at the right of Hand off').toBeGreaterThan(handOff.x)
      await expectInsideWindow(page, [topBar(page)])
      await shoot(page, `mirrored-${name}`)
    })
  })
}

test.describe(`a third of an 11-inch screen, ${THIRD_OF_11.width}×${THIRD_OF_11.height}`, () => {
  test.use({ viewport: THIRD_OF_11 })

  test('is the phone: the stack, no sidebar', async ({ page }) => {
    await openStudio(page)
    await expect(page.locator('.phone-bar').first()).toBeVisible()
    await expect(page.locator('.library__header')).toHaveCount(0)
    await expect(page.locator('.tablet-sidebar-head')).toHaveCount(0)
  })
})

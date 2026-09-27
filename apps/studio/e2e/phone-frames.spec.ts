/**
 * NOTHING ON A PHONE SCROLLS SIDEWAYS, AND EVERY CONTROL IS ON SCREEN (ADR 0247; PH-1).
 *
 * The fault this file keeps out (the coordinator's walk, 2026-09-26): at 375 the desk's
 * formatting bar ran 99px past the window, and the editor's frame, which hid its overflow
 * rather than clipping it, could be scrolled sideways by anything that brings a control into
 * view. A press on "Show properties" slid the whole screen 99px left and opened a black strip
 * on the right. Two rules answer it, each checked here at both phone widths, in English and
 * in Arabic:
 *
 *  · The frames clip. After each screen, each sheet, each More and the create menu opens, no
 *    element sits scrolled sideways or can be (`expectNoSidewaysScroll` tries every one), and
 *    the top bar starts at the window's left edge.
 *  · The formatting bar fits the window through its own "More actions" menu, as it does on a
 *    narrow desk, until PH-2 gives the phone the bar above the keyboard (ADR 0247 point 5).
 *    Link, Comment and the menu are reachable at 375 and 430, with the page laid out left to
 *    right and mirrored right to left.
 */
import { test, expect, type Locator, type Page } from '@playwright/test'
import {
  CONTENT,
  LANGUAGES,
  PHONE_SIZES,
  boxOf,
  expectNoSidewaysScroll,
  newProjectByTouch,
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

/** Put a line of the language's text on the page, with the caret in it. */
async function writeLine(page: Page, text: string): Promise<void> {
  await page.locator('.ProseMirror p').first().tap()
  await page.keyboard.insertText(text)
}

/** A menu opened, measured, and closed again. */
async function throughMenu(page: Page, opener: Locator, name: string): Promise<void> {
  await opener.tap()
  const menu = page.getByRole('menu', { name })
  await expect(menu).toBeVisible()
  await expectNoSidewaysScroll(page, `the ${name} menu`)
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
}

/** The box sits inside the window, edge to edge at most. */
async function expectOnScreen(page: Page, locator: Locator, what: string): Promise<void> {
  const width = page.viewportSize()!.width
  const box = await boxOf(locator)
  expect(box.x, `${what} starts inside the window`).toBeGreaterThanOrEqual(-0.5)
  expect(box.x + box.width, `${what} ends inside the window`).toBeLessThanOrEqual(width + 0.5)
}

for (const size of PHONE_SIZES) {
  test.describe(`at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of LANGUAGES) {
      const words = CONTENT[language]

      test(`${language}: no screen, sheet or menu scrolls sideways`, async ({ page }) => {
        await openStudio(page)
        await expectNoSidewaysScroll(page, 'the library')
        // The create button's New menu, then the New project window, a full-height sheet
        // (ADR 0243; the phone design's §4.3).
        await page.getByRole('button', { name: 'New project' }).tap()
        await expect(page.getByRole('menu', { name: 'New' })).toBeVisible()
        await expectNoSidewaysScroll(page, 'the New menu')
        await page.getByRole('menuitem', { name: 'New project…' }).tap()
        const newProjectSheet = page.getByRole('dialog', { name: 'New project' })
        await expect(newProjectSheet).toBeVisible()
        await expectNoSidewaysScroll(page, 'the New project window')
        await page.keyboard.press('Escape')
        await expect(newProjectSheet).toBeHidden()
        await projectNamed(page, words.title)
        await expectNoSidewaysScroll(page, 'the library with a project')
        await throughMenu(page, topBarOf(page).getByRole('button', { name: 'More' }), 'More')
        const row = page.locator('.phone-project').filter({ hasText: words.title }).first()
        await row.getByRole('button', { name: `More actions for ${words.title}` }).tap()
        await expect(page.getByRole('menu')).toBeVisible()
        await expectNoSidewaysScroll(page, "a project's menu")
        await page.keyboard.press('Escape')
        await expect(page.getByRole('menu')).toBeHidden()

        // The document's screen, with a line of writing and the caret in it.
        await openProject(page, words.title)
        await writeLine(page, words.text)
        await expectNoSidewaysScroll(page, 'the document')
        // Under 840 the body is a row of screens, not the desk's grid: no desk column in it.
        const body = page.locator('.ed-body')
        expect(await body.evaluate((el) => getComputedStyle(el).display)).toBe('flex')
        expect(await body.evaluate((el) => getComputedStyle(el).gridTemplateColumns)).toBe('none')
        const bar = topBarOf(page)
        // The document's More is a menu sheet titled with the document's title (§6.9).
        const title = await documentTitle(page)
        await throughMenu(page, bar.getByRole('button', { name: 'More' }), title)

        // The Inspector, from More ▸ Properties (§6.9, group 3).
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
        const inspector = page.locator('.phone-sheet').filter({ has: page.getByRole('button', { name: 'Hide properties' }) })
        await expect(inspector).toBeVisible()
        await expectNoSidewaysScroll(page, 'the Inspector')
        await inspector.getByRole('button', { name: 'Hide properties' }).tap()
        await expect(inspector).toBeHidden()

        // The Shelf, from More ▸ Review writing (the phone design's Part 2, decision 14).
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Review writing' }).tap()
        const shelf = page.locator('.phone-sheet').filter({ has: page.getByRole('button', { name: 'Hide shelf' }) })
        await expect(shelf).toBeVisible()
        await expectNoSidewaysScroll(page, 'the Shelf')
        await shelf.getByRole('button', { name: 'Hide shelf' }).tap()
        await expect(shelf).toBeHidden()

        // The status sheet, from the readout.
        await page.locator('.phone-status').tap()
        const status = page.locator('.phone-sheet').filter({ has: page.getByText(/^Reading ≈ /) })
        await expect(status).toBeVisible()
        await expectNoSidewaysScroll(page, 'the status sheet')
        await status.getByRole('button', { name: 'Close' }).tap()
        await expect(status).toBeHidden()

        // A window: Studio help, from More (Preferences is the Library's, §1.6).
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Studio help' }).tap()
        const help = page.getByRole('dialog', { name: 'Studio help' })
        await expect(help).toBeVisible()
        await expectNoSidewaysScroll(page, 'the Studio help window')
        await help.getByRole('button', { name: 'Close' }).tap()
        await expect(help).toBeHidden()

        // The project's own screen.
        await topBarOf(page).getByRole('button', { name: /^Back to / }).tap()
        await expect(topBarOf(page).getByRole('heading', { level: 1, name: words.title })).toBeVisible()
        await expectNoSidewaysScroll(page, "the project's list")
        const projectMore = topBarOf(page).getByRole('button', { name: 'More' })
        if ((await projectMore.count()) > 0) await throughMenu(page, projectMore, 'More')
      })

      test(`${language}: the formatting bar fits, and Link, Comment and More actions are reachable in either direction`, async ({ page }) => {
        await openStudio(page)
        await newProjectByTouch(page)
        await writeLine(page, words.text)
        const toolbar = page.getByRole('toolbar', { name: 'Formatting' })

        // The page as the studio lays it out, then mirrored, as a right-to-left interface
        // would lay it out: the bar reads the page's direction (its arrow keys already do).
        for (const direction of ['ltr', 'rtl'] as const) {
          await page.evaluate((dir) => {
            document.documentElement.dir = dir
          }, direction)
          const where = `${direction}, ${size.width}px`
          await expect
            .poll(() => toolbar.evaluate((el) => el.scrollWidth - el.clientWidth), { message: `${where}: the bar holds what it shows` })
            .toBeLessThanOrEqual(0)
          const shown = toolbar.locator('button:visible')
          for (let i = 0; i < (await shown.count()); i += 1) {
            const control = shown.nth(i)
            await expectOnScreen(page, control, `${where}: ${await control.getAttribute('aria-label')}`)
          }
          const more = toolbar.getByRole('button', { name: 'More actions' })
          await expect(more).toBeVisible()
          await expectOnScreen(page, more, `${where}: More actions`)
          for (const name of ['Link source passage', 'Add comment']) {
            const onBar = toolbar.getByRole('button', { name, exact: true })
            if ((await onBar.count()) > 0) {
              await expectOnScreen(page, onBar, `${where}: ${name}`)
              continue
            }
            await more.tap()
            const menu = page.getByRole('menu', { name: 'More actions' })
            const row = menu.getByRole('menuitem', { name, exact: true })
            await expect(row).toBeVisible()
            await expectOnScreen(page, row, `${where}: ${name} in More actions`)
            await page.keyboard.press('Escape')
            await expect(menu).toBeHidden()
          }
          await expectNoSidewaysScroll(page, `the document, ${where}`)
        }
      })
    }
  })
}

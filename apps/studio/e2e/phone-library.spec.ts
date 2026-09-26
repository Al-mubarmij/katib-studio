/**
 * THE LIBRARY ON A PHONE (ADR 0247 point 4; PH-1). The writer's job, from its journeys: on a
 * phone a writer opens the studio, finds a project, and is writing in it in two taps; they
 * keep the library in order — rename, move to the Trash, restore, delete for good — by the
 * row's menu, a held press or a swipe, and go back one screen at a time.
 *
 * Journeys: `reference/patterns/journeys/first-open-and-the-home-screen.md`,
 * `the-library-on-a-phone.md`, `a-new-project-on-a-phone.md`,
 * `searching-your-writing-on-a-phone.md`. Records: `the-navigation-stack.md`,
 * `the-overflow-menu.md`, `a-create-button-and-its-menu.md`, `search-on-a-phone.md`,
 * `a-long-press-menu-on-a-row.md`, `swipe-actions-on-a-row.md`, `a-phones-first-run.md`.
 *
 * Each check runs at 375×812 and 430×932, in the Pixel (Chromium) and iPhone (WebKit)
 * profiles, with English and with Arabic project titles.
 */
import { test, expect, type Page } from '@playwright/test'
import {
  CONTENT,
  LANGUAGES,
  PHONE_SIZES,
  boxOf,
  directionFor,
  directionOf,
  expectEdgeToEdge,
  expectInsideWindow,
  expectNoOverlap,
  expectRows,
  expectTargets,
  longPress,
  openStudio,
  projectNamed,
  swipeRow,
  topBarOf,
  writeAndSave,
} from './phoneHelpers'

const rowNamed = (page: Page, title: string) => page.locator('.phone-row').filter({ hasText: title }).first()

for (const size of PHONE_SIZES) {
  test.describe(`the library at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('first open: the library is the first screen, with no brand block, and the empty state says it once', async ({ page }) => {
      await openStudio(page)
      const bar = topBarOf(page)
      await expect(bar.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
      // The home-screen icon carries the name (HIG Launching); the phone draws no brand block.
      await expect(page.locator('.library__brand')).toHaveCount(0)
      await expect(page.getByText('No projects yet — make your first one.', { exact: true })).toBeVisible()
      await expect(page.getByText(/make your first one above/)).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Open the tutorial project' })).toBeVisible()
      await expectInsideWindow(page, [bar])
    })

    test('the create button sits at the bottom trailing corner and opens the New project window as a full-height sheet', async ({ page }) => {
      await openStudio(page)
      const create = page.getByRole('button', { name: 'New project' })
      const box = await boxOf(create)
      // Material's medium FAB, 16px in from the trailing edge, above the bottom safe area.
      expect(box.width).toBeGreaterThanOrEqual(56)
      expect(box.height).toBeGreaterThanOrEqual(56)
      expect(size.width - (box.x + box.width)).toBeGreaterThanOrEqual(15.5)
      expect(size.width - (box.x + box.width)).toBeLessThanOrEqual(24.5)
      expect(size.height - (box.y + box.height)).toBeGreaterThanOrEqual(15.5)
      await expect(create).toHaveAttribute('aria-haspopup', 'dialog')
      await create.tap()
      const window = page.getByRole('dialog', { name: 'New project' })
      await expect(window).toBeVisible()
      // The kinds, as rows; the window's own checks are `phone-new-project-language.spec.ts`.
      await expect(window.getByRole('radio')).toHaveCount(2)
      await expectRows(window.getByRole('radiogroup', { name: 'Project type' }).locator('label.np-choice'))
      const sheet = await boxOf(window)
      // A full-height sheet: full width, its foot on the window's foot.
      expect(sheet.x).toBeLessThanOrEqual(0.5)
      expect(sheet.width).toBeGreaterThanOrEqual(size.width - 0.5)
      expect(Math.abs(sheet.y + sheet.height - size.height)).toBeLessThanOrEqual(1)
      await page.keyboard.press('Escape')
      await expect(window).toBeHidden()
      // The browser's own Back also closes it, and stays in the studio.
      await create.tap()
      await expect(window).toBeVisible()
      await page.goBack()
      await expect(window).toBeHidden()
      await expect(topBarOf(page).getByRole('heading', { name: 'Library' })).toBeVisible()
    })

    test('the two ways to bring work in are in the library\'s More, in the desk\'s words', async ({ page }) => {
      await openStudio(page)
      await topBarOf(page).getByRole('button', { name: 'More' }).tap()
      const more = page.getByRole('menu', { name: 'More' })
      await expect(more).toBeVisible()
      await expect(more.getByRole('menuitem').first()).toHaveText('Add a Project Copy (.ktb)…')
      await expect(more.getByRole('menuitem').nth(1)).toHaveText('Import older writing (.txt, .md, .docx)…')
      await more.getByRole('menuitem', { name: 'Import older writing (.txt, .md, .docx)…' }).tap()
      await expect(page.locator('.library-import')).toBeVisible()
    })

    test('a first project is two taps from the library to the page: New project, then Create', async ({ page }) => {
      await openStudio(page)
      await page.getByRole('button', { name: 'New project' }).tap()
      await page.getByRole('dialog', { name: 'New project' }).getByRole('button', { name: 'Create' }).tap()
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
    })

    for (const language of LANGUAGES) {
      const words = CONTENT[language]

      test(`${language}: the projects are full-width rows of 48px, under the search at the top of the list`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await projectNamed(page, words.second)
        const search = page.getByRole('searchbox', { name: 'Search all your writing' })
        await expect(search).toBeVisible()
        await expect(search).toHaveAttribute('placeholder', 'Search all your writing…')
        const rows = page.locator('.phone-row')
        await expectRows(rows)
        await expectEdgeToEdge(page, rows.first())
        // The search sits above the first row, and under the top bar.
        const searchBox = await boxOf(search)
        const firstRow = await boxOf(rows.first())
        const bar = await boxOf(topBarOf(page))
        expect(searchBox.y).toBeGreaterThanOrEqual(bar.y + bar.height - 0.5)
        expect(searchBox.y + searchBox.height).toBeLessThanOrEqual(firstRow.y + 0.5)
        expect(searchBox.height).toBeGreaterThanOrEqual(44)
        // Each title reads in its own direction inside its row; the chrome stays English.
        for (const title of [words.title, words.second]) {
          expect(await directionOf(rowNamed(page, title).locator('.phone-row__title'))).toBe(directionFor(language))
        }
        // "Projects" and its count head the list; the Trash is the list's last row.
        await expect(page.getByText('Projects', { exact: true })).toBeVisible()
        const last = rows.last()
        await expect(last.getByRole('button', { name: /^Trash, / })).toBeVisible()
        await expectTargets(page.locator('.phone-list'))
        await expectNoOverlap([topBarOf(page), search, rows.first(), page.getByRole('button', { name: 'New project' })])
        await expectInsideWindow(page, [rows.first(), rows.last()])
      })

      test(`${language}: a row's ⋮ opens its menu below it, with the desk card's words and no shortcuts`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        const row = rowNamed(page, words.title)
        const more = row.getByRole('button', { name: `More actions for ${words.title}` })
        await expectTargets(row)
        await more.tap()
        const menu = page.getByRole('menu')
        await expect(menu).toBeVisible()
        await expect(menu.getByRole('menuitem')).toHaveText(['Rename…', 'Duplicate', 'Download a copy (.ktb)…', 'Move to trash'])
        // No desk shortcut on a phone (the overflow record, Differences row 3).
        await expect(menu.getByText('F2')).toHaveCount(0)
        await expectRows(menu.getByRole('menuitem'))
        // Below its button, as tall as its rows.
        const button = await boxOf(more)
        const drop = await boxOf(menu)
        expect(drop.y).toBeGreaterThanOrEqual(button.y + button.height - 0.5)
        await expectInsideWindow(page, [menu])
        await page.keyboard.press('Escape')
        await expect(menu).toBeHidden()
        await expect(more).toBeFocused()
      })

      test(`${language}: a held press on a row opens the same menu beside the row, and renaming keeps the new name`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        const row = rowNamed(page, words.title)
        await longPress(page, row.locator('.phone-row__open'))
        const menu = page.getByRole('menu')
        await expect(menu).toBeVisible()
        await expect(menu.getByRole('menuitem')).toHaveText(['Rename…', 'Duplicate', 'Download a copy (.ktb)…', 'Move to trash'])
        // Beside the row: it hangs from the row, not over the top of the screen.
        const rowBox = await boxOf(row)
        const drop = await boxOf(menu)
        expect(drop.y).toBeGreaterThanOrEqual(rowBox.y - drop.height - 8)
        expect(drop.y).toBeLessThanOrEqual(rowBox.y + rowBox.height + 8)
        // The held press did not open the project.
        await expect(page.locator('.ProseMirror')).toHaveCount(0)
        await menu.getByRole('menuitem', { name: 'Rename…' }).tap()
        const field = page.getByRole('textbox', { name: 'Project name' })
        await expect(field).toBeFocused()
        await expect(field).toHaveAttribute('enterkeyhint', 'done')
        await field.fill(words.second)
        await field.press('Enter')
        await expect(rowNamed(page, words.second)).toBeVisible()
        expect(await directionOf(rowNamed(page, words.second).locator('.phone-row__title'))).toBe(directionFor(language))
      })

      test(`${language}: a swipe moves a project to the Trash with Undo, and the Trash restores it or deletes it for good`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await projectNamed(page, words.second)

        // Swipe towards the leading edge: the act shows at the trailing end.
        const row = rowNamed(page, words.title)
        await swipeRow(page, row.locator('.phone-row__open'), 0.35)
        const act = row.getByRole('button', { name: 'Move to trash' })
        await expect(act).toBeVisible()
        const actBox = await boxOf(act)
        const rowBox = await boxOf(row)
        expect(actBox.width).toBeGreaterThanOrEqual(44)
        expect(Math.abs(actBox.height - rowBox.height)).toBeLessThanOrEqual(1)
        expect(actBox.x + actBox.width).toBeGreaterThanOrEqual(size.width - 0.5)
        await act.tap()
        await expect(rowNamed(page, words.title)).toHaveCount(0)
        // The provider's own notice (`StudioProvider.tsx`), which names what went with the
        // project: a new project holds its Script, so "and its document". The title is set in
        // its own direction inside the quotes.
        const notice = page.locator('.toast__text')
        await expect(notice).toBeVisible()
        await expect(notice).toContainText(words.title)
        await expect(notice).toHaveText(/^Moved ".+" and its document to Trash$/)
        await page.getByRole('button', { name: 'Undo' }).tap()
        await expect(rowNamed(page, words.title)).toBeVisible()

        // A full swipe acts at once.
        await swipeRow(page, rowNamed(page, words.title).locator('.phone-row__open'), 0.9)
        await expect(rowNamed(page, words.title)).toHaveCount(0)

        // The Trash, the list's last row, pushes as its own screen, and one Back returns.
        await page.getByRole('button', { name: /^Trash, / }).tap()
        const trashBar = topBarOf(page)
        await expect(trashBar.getByRole('heading', { level: 1, name: 'Trash' })).toBeVisible()
        const back = trashBar.getByRole('button', { name: 'Back to your projects' })
        await expect(back).toBeVisible()
        await expectTargets(trashBar)
        await page.goBack()
        await expect(topBarOf(page).getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
        await page.getByRole('button', { name: /^Trash, / }).tap()
        await topBarOf(page).getByRole('button', { name: 'Back to your projects' }).tap()
        await expect(topBarOf(page).getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
        // Into the Trash once more, for its own rows.
        await page.getByRole('button', { name: /^Trash, / }).tap()

        // In the Trash, a swipe shows Restore and Delete forever.
        const trashed = page.locator('.doc-row').filter({ hasText: words.title })
        expect(await directionOf(trashed.locator('.doc-title'))).toBe(directionFor(language))
        await swipeRow(page, trashed, 0.5)
        await expect(trashed.locator('.swipe-row__acts').getByRole('button', { name: 'Restore' })).toBeVisible()
        await expect(trashed.locator('.swipe-row__acts').getByRole('button', { name: 'Delete forever' })).toBeVisible()
        await trashed.locator('.swipe-row__acts').getByRole('button', { name: 'Restore' }).tap()
        await expect(trashed).toHaveCount(0)
        await page.goBack()
        await expect(rowNamed(page, words.title)).toBeVisible()

        // Delete forever keeps its confirm (the Trash record's row 9).
        await swipeRow(page, rowNamed(page, words.second).locator('.phone-row__open'), 0.9)
        await page.getByRole('button', { name: /^Trash, / }).tap()
        const gone = page.locator('.doc-row').filter({ hasText: words.second })
        await swipeRow(page, gone, 0.5)
        await gone.locator('.swipe-row__acts').getByRole('button', { name: 'Delete forever' }).tap()
        await page.getByRole('button', { name: 'Permanently delete' }).tap()
        await expect(gone).toHaveCount(0)
        await expectInsideWindow(page)
      })

      test(`${language}: search sits at the top of the list and a result opens the writing`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        // Search reads what is written and saved: a line in the first project's Script.
        await rowNamed(page, words.title).locator('.phone-row__open').tap()
        await writeAndSave(page, words.text)
        await page.goto('/')
        await projectNamed(page, words.second)
        const search = page.getByRole('searchbox', { name: 'Search all your writing' })
        await search.tap()
        await search.fill(words.word)
        const results = page.locator('.library__section').filter({ hasText: 'Search results' })
        await expect(results).toBeVisible()
        const first = results.locator('.search-result__btn').first()
        await expect(first).toBeVisible()
        await expectEdgeToEdge(page, results)
        await expectInsideWindow(page, [results, first])
        // With two projects a result names its project, in that title's own direction.
        const project = first.locator('.search-result__project')
        await expect(project).toBeVisible()
        expect(await directionOf(project)).toBe(directionFor(language))
        await first.tap()
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
      })
    }

    test('the top bar holds the title, Sign in, and More', async ({ page }) => {
      await openStudio(page, '?preview=shared')
      const bar = topBarOf(page)
      // The bar is the screen's first thing: the old Menu bar is gone.
      await expect(page.getByRole('button', { name: /^Menu$/ })).toHaveCount(0)
      const barBox = await boxOf(bar)
      expect(barBox.y).toBeLessThanOrEqual(0.5)
      await expect(bar.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
      await expect(bar.getByRole('button', { name: 'Sign in' })).toBeVisible()
      const more = bar.getByRole('button', { name: 'More' })
      await expect(more).toBeVisible()
      await expectTargets(bar)
      await more.tap()
      const menu = page.getByRole('menu', { name: 'More' })
      // `every-command-on-a-phone.md`'s Library ▸ More, less "Back up now", whose scope
      // (`NEEDS_PROJECT`) puts it in an open project's More; with the two ways to bring work
      // in first, since the create button opens the New project window (ADR 0243).
      await expect(menu.getByRole('menuitem')).toHaveText([
        'Add a Project Copy (.ktb)…',
        'Import older writing (.txt, .md, .docx)…',
        'Preferences…',
        'Command palette',
        'Studio help',
        'Open the tutorial project',
        'About Katib Studio',
      ])
      await expect(menu.getByText(/Ctrl|⌘/)).toHaveCount(0)
      await expectRows(menu.getByRole('menuitem'))
    })
  })
}

/**
 * THE LIBRARY ON A PHONE (ADR 0247 point 4; the phone design's §4.1 to §4.4, P1A). The writer's
 * job, from its journeys: on a phone a writer opens the studio, finds a project, and is writing
 * in it; they keep the library in order (rename, move to the Trash, restore, delete for good) by
 * the row's menu, a held press or a swipe; they start a project, or bring work in, from the
 * create button's New menu; and they go back one screen at a time.
 *
 * Journeys: `reference/patterns/journeys/first-open-and-the-home-screen.md`,
 * `the-library-on-a-phone.md`, `a-new-project-on-a-phone.md`,
 * `searching-your-writing-on-a-phone.md`. Records: `the-navigation-stack.md`,
 * `the-overflow-menu.md`, `a-create-button-and-its-menu.md`, `search-on-a-phone.md`,
 * `a-long-press-menu-on-a-row.md`, `swipe-actions-on-a-row.md`, `a-phones-first-run.md`,
 * `rows-and-lists-on-a-phone.md`, `an-alert-on-a-phone.md`.
 *
 * Each check runs at 375×812 and 430×932, in the Pixel (Chromium) and iPhone (WebKit)
 * profiles, with English and with Arabic project titles. The pictures at 390×844, set beside
 * the design's mocks 01 to 07 and 82, go to `e2e-shots/p1a` (not kept in the repository).
 */
import { mkdirSync } from 'node:fs'
import { test, expect, type Locator, type Page } from '@playwright/test'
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
  openTheDocument,
  openStudio,
  projectNamed,
  swipeRow,
  topBarOf,
  writeAndSave,
} from './phoneHelpers'

const rowNamed = (page: Page, title: string) => page.locator('.phone-project').filter({ hasText: title }).first()
const trashRow = (page: Page) => page.locator('.phone-library__trash')
const trashedNamed = (page: Page, title: string) => page.locator('.phone-trash-row').filter({ hasText: title })
/** The create button's New menu (mock 05b). */
async function openNewMenu(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: 'New project' }).tap()
  const menu = page.getByRole('menu', { name: 'New' })
  await expect(menu).toBeVisible()
  return menu
}

for (const size of PHONE_SIZES) {
  test.describe(`the library at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('first open (mock 02): the library is the first screen, with no brand block, no search, no header and no Trash', async ({ page }) => {
      await openStudio(page)
      const bar = topBarOf(page)
      await expect(bar.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
      // The home-screen icon carries the name (HIG Launching); the phone draws no brand block.
      await expect(page.locator('.library__brand')).toHaveCount(0)
      await expect(page.getByText('No projects yet.', { exact: true })).toBeVisible()
      const tutorial = page.getByRole('button', { name: 'Open the tutorial project' })
      await expect(tutorial).toBeVisible()
      expect((await boxOf(tutorial)).height).toBeGreaterThanOrEqual(47.5)
      await expect(page.getByRole('searchbox')).toHaveCount(0)
      await expect(page.locator('.phone-library__head')).toHaveCount(0)
      await expect(trashRow(page)).toHaveCount(0)
      // The line and the tutorial stand in the middle of the room under the bar.
      const line = await boxOf(page.getByText('No projects yet.', { exact: true }))
      expect(Math.abs(line.x + line.width / 2 - size.width / 2)).toBeLessThanOrEqual(2)
      await expectInsideWindow(page, [bar, tutorial])
    })

    test('the create button (§3.6) opens its New menu as a sheet: New project… | the two ways to bring work in, each with its glyph', async ({ page }) => {
      await openStudio(page)
      const create = page.getByRole('button', { name: 'New project' })
      const box = await boxOf(create)
      // Material's medium FAB, 16px in from the trailing edge, above the bottom safe area.
      expect(box.width).toBeGreaterThanOrEqual(56)
      expect(box.height).toBeGreaterThanOrEqual(56)
      expect(size.width - (box.x + box.width)).toBeGreaterThanOrEqual(15.5)
      expect(size.width - (box.x + box.width)).toBeLessThanOrEqual(24.5)
      expect(size.height - (box.y + box.height)).toBeGreaterThanOrEqual(15.5)
      await expect(create).toHaveAttribute('aria-haspopup', 'menu')
      const menu = await openNewMenu(page)
      await expect(page.getByRole('dialog', { name: 'New' })).toBeVisible()
      await expect(menu.getByRole('menuitem')).toHaveText([
        'New project…',
        'Add a Project Copy (.ktb)…',
        'Import older writing (.txt, .md, .docx)…',
      ])
      // A band parts New project… from the two imports; each row leads with its glyph.
      await expect(menu.locator('.ed-menu-sep')).toHaveCount(1)
      await expect(menu.locator('[role="menuitem"] .ed-menu-icon svg')).toHaveCount(3)
      await expectRows(menu.getByRole('menuitem'))
      await expect(menu.getByText(/Ctrl|⌘/)).toHaveCount(0)
      // New project… opens the window, a full-height sheet.
      await menu.getByRole('menuitem', { name: 'New project…' }).tap()
      const window = page.getByRole('dialog', { name: 'New project' })
      await expect(window).toBeVisible()
      const sheet = await boxOf(window)
      expect(sheet.x).toBeLessThanOrEqual(0.5)
      expect(sheet.width).toBeGreaterThanOrEqual(size.width - 0.5)
      expect(Math.abs(sheet.y + sheet.height - size.height)).toBeLessThanOrEqual(1)
      await page.keyboard.press('Escape')
      await expect(window).toBeHidden()
      // The browser's own Back closes the New menu too, and stays in the studio.
      await openNewMenu(page)
      await page.goBack()
      await expect(page.getByRole('menu', { name: 'New' })).toBeHidden()
      await expect(topBarOf(page).getByRole('heading', { name: 'Library' })).toBeVisible()
    })

    test('a first project: New project, New project…, then Create', async ({ page }) => {
      await openStudio(page)
      const menu = await openNewMenu(page)
      await menu.getByRole('menuitem', { name: 'New project…' }).tap()
      await page.getByRole('dialog', { name: 'New project' }).getByRole('button', { name: 'Create' }).tap()
      // The new project opens on its own screen (§4.3), its document marked.
      await openTheDocument(page)
    })

    test('Import older writing (§4.4) is a window: Cancel, Import dimmed until files are chosen, and Project, Format, Files', async ({ page }) => {
      await openStudio(page)
      await projectNamed(page, CONTENT.en.title)
      const menu = await openNewMenu(page)
      await menu.getByRole('menuitem', { name: 'Import older writing (.txt, .md, .docx)…' }).tap()
      const window = page.getByRole('dialog', { name: 'Import older writing' })
      await expect(window).toBeVisible()
      await expect(window.getByRole('button', { name: 'Cancel' })).toBeVisible()
      const run = window.getByRole('button', { name: 'Import' })
      await expect(run).toHaveAttribute('aria-disabled', 'true')
      await expect(window.locator('.phone-choice__label')).toHaveText(['Project', 'Format'])
      await expect(window.locator('.phone-choice__answer').first()).toHaveText(CONTENT.en.title)
      await expect(window.getByRole('button', { name: /^Files/ })).toContainText('Choose files…')
      // A choice pushes its list inside the window, with Back.
      await window.locator('button.phone-choice').nth(1).tap()
      await expect(page.getByRole('dialog', { name: 'Format' })).toBeVisible()
      await page.getByRole('button', { name: 'Back to Import older writing' }).tap()
      await expect(window).toBeVisible()
      // Files chosen: a row each, and Import runs.
      await window.locator('input[type="file"]').setInputFiles({ name: 'old-episode.txt', mimeType: 'text/plain', buffer: Buffer.from('An old line.') })
      await expect(window.getByRole('list', { name: 'Files' }).getByText('old-episode.txt')).toBeVisible()
      await expect(run).not.toHaveAttribute('aria-disabled', 'true')
      await run.tap()
      await expect(window.getByText('1 imported; 0 not imported.')).toBeVisible()
      await expect(window.getByText('Imported.', { exact: true })).toBeVisible()
      await window.getByRole('button', { name: 'Close' }).tap()
      await expect(window).toBeHidden()
      await expectTargets(topBarOf(page))
    })

    for (const language of LANGUAGES) {
      const words = CONTENT[language]

      test(`${language}: the projects are rows of 64 under the search band, and the Trash a row of 48 at the list's end`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await projectNamed(page, words.second)
        const search = page.getByRole('searchbox', { name: 'Search all your writing' })
        await expect(search).toBeVisible()
        await expect(search).toHaveAttribute('placeholder', 'Search all your writing…')
        const rows = page.locator('.phone-project')
        await expectRows(rows, 64)
        for (let i = 0; i < (await rows.count()); i++) expect((await boxOf(rows.nth(i))).height).toBeLessThanOrEqual(64.5)
        await expectEdgeToEdge(page, rows.first())
        // The search sits above the first row, and under the top bar.
        const searchBox = await boxOf(search)
        const firstRow = await boxOf(rows.first())
        const bar = await boxOf(topBarOf(page))
        expect(searchBox.y).toBeGreaterThanOrEqual(bar.y + bar.height - 0.5)
        expect(searchBox.y + searchBox.height).toBeLessThanOrEqual(firstRow.y + 0.5)
        // Each title reads in its own direction inside its row; the chrome stays English.
        for (const title of [words.title, words.second]) {
          expect(await directionOf(rowNamed(page, title).locator('.phone-item__line1'))).toBe(directionFor(language))
          await expect(rowNamed(page, title).locator('.phone-project__facts')).toContainText('YouTube video · ')
          // The dots are drawn and not read: the row's facts are heard as words, one after another.
          await expect(rowNamed(page, title).getByRole('button', { name: `Open ${title}` })).toHaveAccessibleDescription(
            /^YouTube video [^·]+$/,
          )
        }
        // Signed out there is no list header; the Trash is the list's last row, 48 tall.
        await expect(page.locator('.phone-library__head')).toHaveCount(0)
        const trash = trashRow(page)
        await expect(page.locator('.phone-library__list > li').last()).toHaveClass(/phone-library__trash/)
        await expect(trash.getByRole('button', { name: /^Trash, / })).toBeVisible()
        expect((await boxOf(trash)).height).toBeLessThanOrEqual(48.5)
        await expectTargets(page.locator('.phone-library__list'))
        await expectNoOverlap([topBarOf(page), search, rows.first(), page.getByRole('button', { name: 'New project' })])
        await expectInsideWindow(page, [rows.first(), trash])
      })

      test(`${language}: a row's ⋯ lifts the row and opens its menu beside it, in the desk card's words`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        const row = rowNamed(page, words.title)
        const more = row.getByRole('button', { name: `More actions for ${words.title}` })
        await expectTargets(row)
        await more.tap()
        const menu = page.getByRole('menu')
        await expect(menu).toBeVisible()
        await expect(menu.getByRole('menuitem')).toHaveText(['Rename…', 'Duplicate', 'Download a copy (.ktb)…', 'Move to trash'])
        await expect(menu.getByRole('menuitem', { name: 'Move to trash' })).toHaveClass(/ed-menu-item--destructive/)
        // The row lifted over the dimmed screen (§3.3, mock 05).
        await expect(page.locator('.phone-menu-lift .phone-menu-dim')).toBeVisible()
        await expect(page.locator('.phone-menu-lift .phone-lifted')).toContainText(words.title)
        await expect(menu.getByText('F2')).toHaveCount(0)
        await expectRows(menu.getByRole('menuitem'))
        const rowBox = await boxOf(row)
        const drop = await boxOf(menu)
        expect(drop.y).toBeGreaterThanOrEqual(rowBox.y + rowBox.height - 0.5)
        await expectInsideWindow(page, [menu])
        await page.keyboard.press('Escape')
        await expect(menu).toBeHidden()
        await expect(page.locator('.phone-menu-lift')).toHaveCount(0)
        await expect(more).toBeFocused()
      })

      test(`${language}: a held press lifts the row with the same menu, and renaming keeps the new name`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        const row = rowNamed(page, words.title)
        await longPress(page, row.locator('.phone-item__main'))
        const menu = page.getByRole('menu')
        await expect(menu).toBeVisible()
        await expect(menu.getByRole('menuitem')).toHaveText(['Rename…', 'Duplicate', 'Download a copy (.ktb)…', 'Move to trash'])
        await expect(page.locator('.phone-menu-lift .phone-lifted')).toContainText(words.title)
        // The held press did not open the project.
        await expect(page.locator('.ProseMirror')).toHaveCount(0)
        await menu.getByRole('menuitem', { name: 'Rename…' }).tap()
        const field = page.getByRole('textbox', { name: 'Project name' })
        await expect(field).toBeFocused()
        await expect(field).toHaveAttribute('enterkeyhint', 'done')
        await field.fill(words.second)
        await field.press('Enter')
        await expect(rowNamed(page, words.second)).toBeVisible()
        expect(await directionOf(rowNamed(page, words.second).locator('.phone-item__line1'))).toBe(directionFor(language))
      })

      test(`${language}: a swipe moves a project to the Trash with Undo; the Trash restores, deletes forever and empties, each asking first`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await projectNamed(page, words.second)

        // Swipe towards the leading edge: the act shows at the trailing end.
        const row = rowNamed(page, words.title)
        await swipeRow(page, row.locator('.phone-item__main'), 0.35)
        const act = row.getByRole('button', { name: 'Move to trash' })
        await expect(act).toBeVisible()
        const actBox = await boxOf(act)
        const rowBox = await boxOf(row)
        expect(actBox.width).toBeGreaterThanOrEqual(44)
        expect(Math.abs(actBox.height - rowBox.height)).toBeLessThanOrEqual(1)
        expect(actBox.x + actBox.width).toBeGreaterThanOrEqual(size.width - 0.5)
        await act.tap()
        await expect(rowNamed(page, words.title)).toHaveCount(0)
        const notice = page.locator('.toast__text')
        await expect(notice).toBeVisible()
        await expect(notice).toContainText(words.title)
        await expect(notice).toHaveText(/^Moved ".+" and its document to Trash$/)
        await page.getByRole('button', { name: 'Undo' }).tap()
        await expect(rowNamed(page, words.title)).toBeVisible()

        // A full swipe acts at once.
        await swipeRow(page, rowNamed(page, words.title).locator('.phone-item__main'), 0.9)
        await expect(rowNamed(page, words.title)).toHaveCount(0)

        // The Trash, the list's last row, pushes as its own screen, and one Back returns.
        await page.getByRole('button', { name: /^Trash, / }).tap()
        const trashBar = topBarOf(page)
        await expect(trashBar.getByRole('heading', { level: 1, name: 'Trash' })).toBeVisible()
        await expect(trashBar.getByRole('button', { name: 'Back to your projects' })).toBeVisible()
        await expectTargets(trashBar)
        await page.goBack()
        await expect(topBarOf(page).getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
        await page.getByRole('button', { name: /^Trash, / }).tap()

        // A row of 64: the name in its own direction, then what it is and when it went.
        const trashed = trashedNamed(page, words.title)
        await expectRows(trashed, 64)
        expect((await boxOf(trashed)).height).toBeLessThanOrEqual(64.5)
        expect(await directionOf(trashed.locator('.phone-item__line1'))).toBe(directionFor(language))
        await expect(trashed.locator('.phone-item__line2')).toHaveText(/^Project · trashed /)
        // The swipe is Restore; nothing deletes on a swipe.
        await swipeRow(page, trashed, 0.35)
        await expect(trashed.locator('.swipe-row__acts').getByRole('button')).toHaveText(['Restore'])
        await trashed.locator('.swipe-row__acts').getByRole('button', { name: 'Restore' }).tap()
        await expect(trashed).toHaveCount(0)
        await expect(page.getByText('Nothing in Trash.', { exact: true })).toBeVisible()
        await page.goBack()
        await expect(rowNamed(page, words.title)).toBeVisible()

        // Delete forever, from the row's menu, asks in an alert in the desk's words.
        await swipeRow(page, rowNamed(page, words.second).locator('.phone-item__main'), 0.9)
        await expect(rowNamed(page, words.second)).toHaveCount(0)
        await swipeRow(page, rowNamed(page, words.title).locator('.phone-item__main'), 0.9)
        await expect(rowNamed(page, words.title)).toHaveCount(0)
        await page.getByRole('button', { name: /^Trash, / }).tap()
        const gone = trashedNamed(page, words.second)
        await gone.getByRole('button', { name: `More actions for ${words.second}` }).tap()
        const menu = page.getByRole('menu')
        await expect(menu.getByRole('menuitem')).toHaveText(['Restore', 'Delete forever'])
        await expect(menu.getByRole('menuitem', { name: 'Delete forever' })).toHaveClass(/ed-menu-item--destructive/)
        await menu.getByRole('menuitem', { name: 'Delete forever' }).tap()
        const alert = page.getByRole('alertdialog', { name: 'Permanently delete project' })
        await expect(alert).toBeVisible()
        await expect(alert).toContainText(`You're about to delete the project`)
        await expect(alert).toContainText(words.second)
        await alert.getByRole('button', { name: 'Permanently delete' }).tap()
        await expect(gone).toHaveCount(0)

        // Empty trash, in the Trash's More, asks too.
        await topBarOf(page).getByRole('button', { name: 'More' }).tap()
        const more = page.getByRole('menu', { name: 'More' })
        await expect(more.getByRole('menuitem')).toHaveText(['Empty trash', 'Studio help'])
        await expect(more.getByRole('menuitem', { name: 'Empty trash' })).toHaveClass(/ed-menu-item--destructive/)
        await more.getByRole('menuitem', { name: 'Empty trash' }).tap()
        const empty = page.getByRole('alertdialog', { name: 'Empty trash' })
        await empty.getByRole('button', { name: 'Delete forever' }).tap()
        await expect(page.getByText('Nothing in Trash.', { exact: true })).toBeVisible()
        await expectInsideWindow(page)
      })

      test(`${language}: the search band pins with Cancel and hides the create button; a result opens the writing`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        // Search reads what is written and saved: a line in the first project's Script.
        await rowNamed(page, words.title).locator('.phone-item__main').tap()
        await openTheDocument(page)
        await writeAndSave(page, words.text)
        await page.goto('/')
        await projectNamed(page, words.second)
        const search = page.getByRole('searchbox', { name: 'Search all your writing' })
        await search.tap()
        await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible()
        await expect(page.getByRole('button', { name: 'New project' })).toHaveCount(0)
        await search.fill(words.word)
        const results = page.getByRole('list', { name: `Search results for ${words.word}` })
        await expect(results).toBeVisible()
        const first = results.locator('.phone-item').first()
        await expect(first).toBeVisible()
        await expectRows(results.locator('.phone-item'), 64)
        await expectEdgeToEdge(page, first)
        // With two projects a result names its project, then the words, the match in semibold.
        await expect(first.locator('.phone-item__line2')).toContainText(words.title)
        await expect(first.locator('.phone-library__match')).toHaveText(words.word)
        await first.locator('.phone-item__main').tap()
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
      })
    }

    test('the top bar holds the title and More; signed out, Sign in is More\'s first row (§1.6)', async ({ page }) => {
      await openStudio(page, '?preview=shared')
      const bar = topBarOf(page)
      await expect(page.getByRole('button', { name: /^Menu$/ })).toHaveCount(0)
      expect((await boxOf(bar)).y).toBeLessThanOrEqual(0.5)
      await expect(bar.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
      await expect(bar.getByRole('button', { name: 'Sign in' })).toHaveCount(0)
      const more = bar.getByRole('button', { name: 'More' })
      await expectTargets(bar)
      await more.tap()
      const menu = page.getByRole('menu', { name: 'More' })
      await expect(menu.getByRole('menuitem')).toHaveText([
        'Sign in…',
        'Preferences…',
        'Open the tutorial project',
        'Command palette',
        'About Katib Studio',
        'Studio help',
      ])
      await expect(menu.getByText(/Ctrl|⌘/)).toHaveCount(0)
      await expectRows(menu.getByRole('menuitem'))
      await menu.getByRole('menuitem', { name: 'Sign in…' }).tap()
      await expect(page.getByRole('dialog', { name: /Sign in/ })).toBeVisible()
    })
  })
}

test.describe('the pictures, beside the design\'s mocks', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  for (const language of LANGUAGES) {
    test(`${language}: the Library, its menus, the Trash and the windows`, async ({ page }, info) => {
      const dir = 'e2e-shots/p1a'
      mkdirSync(dir, { recursive: true })
      const engine = info.project.name
      const words = CONTENT[language]
      // A picture is taken once what it shows is in place and still.
      const shoot = async (name: string, shown?: Locator) => {
        if (shown) await expect(shown).toBeVisible()
        await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
        await page.screenshot({ path: `${dir}/${name}-${language}-${engine}.png` })
      }
      // Accounts on, as the mocks draw the Library signed out with "Sign in…" in its More.
      await openStudio(page, '?preview=shared')
      await shoot('02-first-run', page.getByText('No projects yet.', { exact: true }))
      await projectNamed(page, words.title)
      await rowNamed(page, words.title).locator('.phone-item__main').tap()
      await openTheDocument(page)
      await writeAndSave(page, words.text)
      await page.goto('/?preview=shared')
      await projectNamed(page, words.second)
      await page.goto('/?preview=shared')
      await shoot('01-library', page.locator('.phone-project').first())
      await topBarOf(page).getByRole('button', { name: 'More' }).tap()
      await shoot('04-library-more', page.getByRole('menu'))
      await page.keyboard.press('Escape')
      await rowNamed(page, words.title).getByRole('button', { name: /^More actions for/ }).tap()
      await shoot('05-row-menu', page.getByRole('menu'))
      await page.keyboard.press('Escape')
      const menu = await openNewMenu(page)
      await shoot('05b-new-menu', menu)
      await menu.getByRole('menuitem', { name: 'New project…' }).tap()
      const window = page.getByRole('dialog', { name: 'New project' })
      await shoot('06-new-project', window)
      await window.getByRole('button', { name: 'Cancel' }).tap()
      const again = await openNewMenu(page)
      await again.getByRole('menuitem', { name: 'Import older writing (.txt, .md, .docx)…' }).tap()
      const importing = page.getByRole('dialog', { name: 'Import older writing' })
      await shoot('82-import-older-writing', importing)
      await importing.getByRole('button', { name: 'Cancel' }).tap()
      const search = page.getByRole('searchbox', { name: 'Search all your writing' })
      await search.tap()
      await search.fill(words.word)
      await shoot('03-search', page.locator('.phone-library__results .phone-item').first())
      await page.getByRole('button', { name: 'Cancel' }).tap()
      await swipeRow(page, rowNamed(page, words.second).locator('.phone-item__main'), 0.9)
      await page.getByRole('button', { name: /^Trash, / }).tap()
      // The mock shows the Trash once the notice has passed.
      await expect(page.locator('.toast__text')).toBeHidden({ timeout: 20_000 })
      await shoot('07-trash', trashedNamed(page, words.second))
      await swipeRow(page, trashedNamed(page, words.second), 0.35)
      await shoot('07b-trash-swiped', trashedNamed(page, words.second).getByRole('button', { name: 'Restore' }))
    })
  }
})

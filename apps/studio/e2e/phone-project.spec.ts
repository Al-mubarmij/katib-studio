/**
 * A PROJECT AND ITS DOCUMENT ON A PHONE (ADR 0247 points 1, 2, 3 and 7; PH-1; P1B, the phone
 * design's Part 5). The writer's job: open a project onto its own screen, the document last
 * open marked; open the writing, an instrument or a list from there, and come back one screen
 * at a time; hand the project off, add to it, rename it; open the Inspector and the Shelf over
 * the page; read the status; reach every command from the screen it acts on. The pictures at
 * 390×844, set beside the design's mocks 08, 09, 10 and 68, go to `e2e-shots/p1b` (not kept in
 * the repository).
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
import { mkdirSync } from 'node:fs'
import { test, expect, type Locator, type Page } from '@playwright/test'
import {
  CONTENT,
  LANGUAGES,
  PHONE_SIZES,
  boxOf,
  currentDocumentRow,
  directionFor,
  directionOf,
  dragDown,
  dragUp,
  expectEdgeToEdge,
  expectInsideWindow,
  expectNoOverlap,
  expectRows,
  expectTargets,
  longPress,
  openProjectByTouch,
  openStudio,
  projectNamed,
  topBarOf,
} from './phoneHelpers'
import { documentTitle, openDocumentMore } from './phoneDocument'
import { openLibrary } from './library'

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

for (const size of PHONE_SIZES) {
  test.describe(`a project at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of LANGUAGES) {
      const words = CONTENT[language]

      test(`${language}: a project opens on its document, full width, under one top bar`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await openProjectByTouch(page, words.title)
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
        await openProjectByTouch(page, words.title)
        const text = await boxOf(page.locator('.ProseMirror').first())
        expect(text.x).toBeGreaterThanOrEqual(15.5)
        expect(text.x).toBeLessThanOrEqual(16.5)
        expect(text.x + text.width).toBeGreaterThanOrEqual(size.width - 16.5)
        expect(text.x + text.width).toBeLessThanOrEqual(size.width - 15.5)
      })

      // PH-2: the first line sits just under the bar; the formatting bar stands above the keyboard.
      test(`${language}: the page starts under the bar (PH-2)`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await openProjectByTouch(page, words.title)
        const barBox = await boxOf(topBarOf(page))
        const text = await boxOf(page.locator('.ProseMirror').first())
        expect(text.y).toBeLessThanOrEqual(barBox.y + barBox.height + 48)
      })

      test(`${language}: a project opens on its own screen, the document last open marked, and Back goes one screen at a time`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await page.locator('.phone-project').filter({ hasText: words.title }).first().locator('.phone-item__main').tap()

        // The project's own screen (Part 5): its title, Back to the library, More, Hand off.
        const bar = topBarOf(page)
        const heading = bar.getByRole('heading', { level: 1, name: words.title })
        await expect(heading).toBeVisible()
        expect(await directionOf(heading)).toBe(directionFor(language))
        await expect(bar.getByRole('button', { name: 'Back to the Library' })).toBeVisible()
        // On a phone Back is the chevron alone; its name says where it goes (§3.1).
        await expect(bar.getByText('Library', { exact: true })).toBeHidden()
        // "Hand off", the screen's one primary act, stands last, after More.
        const buttons = bar.getByRole('button')
        await expect(buttons.last()).toHaveText('Hand off')
        await expect(buttons.nth((await buttons.count()) - 2)).toHaveAccessibleName('More')
        await expectTargets(bar)
        // The documents, then the open document's own rows under its title, then the
        // project's rows under no heading: every row one level deep, 48 tall.
        const screen = page.locator('.phone-project-screen')
        await expect(screen.locator('.phone-group__heading')).toHaveText(['Documents', 'Script'])
        await expect(screen.locator('.phone-item__line1')).toHaveText([
          'Script',
          'Packaging',
          'Deliverables',
          'Shorts to cut',
          'Cuts',
          'Brief',
          'Materials',
          'Names and terms',
          'Keywords',
        ])
        await expectRows(screen.locator('.phone-item'))
        await expect(currentDocumentRow(page)).toHaveCount(1)
        await expectInsideWindow(page, [bar, currentDocumentRow(page)])
        await expectNoOverlap([bar, screen.locator('.phone-group').first()])

        // The document's row opens its page; the page's Back names the project.
        await currentDocumentRow(page).tap()
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
        await expect(topBarOf(page).getByRole('button', { name: `Back to “${words.title}”` })).toBeVisible()
        // The browser's Back returns to the project's screen, then to the library.
        await page.goBack()
        await expect(heading).toBeVisible()
        await expect(currentDocumentRow(page)).toHaveCount(1)
        await page.goBack()
        await expect(topBarOf(page).getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
        await expect(page.locator('.phone-project').filter({ hasText: words.title })).toBeVisible()
      })

      test(`${language}: from the document, two browser Backs reach the library`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await openProjectByTouch(page, words.title)
        // The document's page is in, its Back naming the project, before the browser's Back.
        await expect(topBarOf(page).getByRole('button', { name: `Back to “${words.title}”` })).toBeVisible()
        await page.goBack()
        await expect(topBarOf(page).getByRole('heading', { level: 1, name: words.title })).toBeVisible()
        await page.goBack()
        await expect(topBarOf(page).getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
      })
    }

    test('Deliverables opens P3A\'s own list, not a second copy; Shorts to cut opens P3A\'s own Shorts screen', async ({ page }) => {
      // The Deliverables row and the Shorts to cut row are the project screen's own rows,
      // each opening the desk's own P3A screen straight — never a pushed list that
      // duplicates it (ADR 0046, one pattern one implementation; ADR 0247 point 1).
      await openStudio(page)
      await projectNamed(page, CONTENT.en.title)
      await page.locator('.phone-project').filter({ hasText: CONTENT.en.title }).first().locator('.phone-item__main').tap()
      const screen = page.locator('.phone-project-screen')
      const bar = topBarOf(page)
      const deliverables = screen.locator('.phone-item').filter({ has: page.locator('.phone-item__line1', { hasText: /^Deliverables$/ }) })
      const count = Number(await deliverables.locator('.phone-item__count').textContent())
      expect(count).toBeGreaterThan(1)
      await deliverables.locator('.phone-item__main').tap()

      // P3A's own Deliverables list (`DeliverablesList`, mock 36): its Back names the
      // project (a document screen, not a list screen), and its bar carries the ⋯ a pushed
      // list never had.
      const list = page.locator('.phone-instrument')
      await expect(bar.getByRole('heading', { level: 1, name: 'Deliverables' })).toBeVisible()
      await expect(bar.getByRole('button', { name: `Back to “${CONTENT.en.title}”` })).toBeVisible()
      await expect(bar.getByRole('button', { name: 'More' })).toBeVisible()
      await expect(list.locator('.phone-item')).toHaveCount(count)
      await expectRows(list.locator('.phone-item'))
      await expectInsideWindow(page, [list.locator('.phone-item').first()])
      // Each row's own second line, the desk page's own count or the Hand off page's word
      // for the item — never "0 entries" (`PhoneDeliverables.tsx`'s `secondLineOf`).
      const lines = list.locator('.phone-item__line1')
      const secondLines = list.locator('.phone-item__line2')
      await expect(secondLines).toHaveCount(count)
      const titles = await lines.allTextContents()
      const details = await secondLines.allTextContents()
      for (const detail of details) {
        expect(detail.trim().length).toBeGreaterThan(0)
        expect(detail).not.toMatch(/^0 /)
        expect(detail).not.toBe('0 entries')
      }
      const shotList = details[titles.indexOf('Shot list')]
      if (shotList !== undefined) expect(shotList).toMatch(/^(\d+ shots?|Nothing written yet)$/)
      const captions = details[titles.indexOf('Captions')]
      if (captions !== undefined) expect(captions).toMatch(/^(\d+ captions? · untimed draft|Nothing written yet)$/)
      const handoff = details[titles.indexOf('Editor handoff')]
      if (handoff !== undefined) expect(handoff).toMatch(/^(Ready|Nothing written yet)$/)

      const first = titles[0] ?? ''
      await list.locator('.phone-item__main').first().tap()
      // The deliverable's own page, pushed over the list (P3A); Back names the list, in the
      // studio's own words, not a title the writer typed, so it carries no quotes.
      const nodeBack = bar.getByRole('button', { name: 'Back to Deliverables' })
      await expect(nodeBack).toBeVisible()
      await expect(page.locator('.ed-project-stage')).toBeVisible()
      await nodeBack.tap()
      await expect(bar.getByRole('heading', { level: 1, name: 'Deliverables' })).toBeVisible()
      await expect(list.locator('.phone-item__line1').first()).toHaveText(first)

      // The system's Back closes the list: the project's screen again — one screen back,
      // never a second one for the pushed list that no longer exists.
      await page.goBack()
      await expect(bar.getByRole('heading', { level: 1, name: CONTENT.en.title })).toBeVisible()
      await expect(currentDocumentRow(page)).toBeVisible()

      // Shorts to cut opens P3A's own Shorts screen (`PhoneShorts`) straight from the
      // project's screen — the format marks Shorts, so there is no pushed list of locators
      // between them (ADR 0247; the reel-capable fork in `projectTreeModel.ts`).
      await screen.locator('.phone-item__main').filter({ hasText: /^Shorts to cut/ }).tap()
      await expect(bar.getByRole('heading', { level: 1, name: 'Shorts to cut' })).toBeVisible()
      await expect(bar.getByRole('button', { name: `Back to “${CONTENT.en.title}”` })).toBeVisible()
      await expect(bar.getByRole('button', { name: 'More' })).toBeVisible()
      await page.goBack()
      await expect(bar.getByRole('heading', { level: 1, name: CONTENT.en.title })).toBeVisible()
    })

    test('Hand off opens the hand-off; Add makes a Short and opens it; the More renames the project', async ({ page }) => {
      await openStudio(page)
      await projectNamed(page, CONTENT.en.title)
      await page.locator('.phone-project').filter({ hasText: CONTENT.en.title }).first().locator('.phone-item__main').tap()
      const bar = topBarOf(page)
      await bar.getByRole('button', { name: 'Hand off' }).tap()
      // Hand off draws its own bar on a phone (P3D, PhonePublish.tsx, InstrumentScreen), the
      // desk's `.pb-head__title` never mounting there.
      await expect(topBarOf(page).getByRole('heading', { level: 1, name: 'Hand off' })).toBeVisible()
      await page.goBack()
      await expect(currentDocumentRow(page)).toBeVisible()

      // Add (Part 5, mock 10): a sheet titled "Add", the kinds, the derive group, a material.
      await page.getByRole('button', { name: 'Add', exact: true }).tap()
      const add = page.getByRole('menu', { name: 'Add' })
      await expect(add).toBeVisible()
      await expect(add.getByRole('menuitem')).toHaveText([/^New folder…$/, /^Add a Short$/, /^Add a Count$/, /^Add document from "Script"/, /^Add a material/])
      await expectRows(add.getByRole('menuitem'))
      await add.getByRole('menuitem', { name: 'Add a Short' }).tap()
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
      await expect(topBarOf(page).getByRole('heading', { level: 1 })).toHaveText('Untitled Short')
      await topBarOf(page).getByRole('button', { name: `Back to “${CONTENT.en.title}”` }).tap()
      await expect(currentDocumentRow(page).locator('.phone-item__line1')).toHaveText('Untitled Short')
      await expect(page.locator('.phone-project-screen .phone-group__heading')).toHaveText(['Documents', 'Untitled Short'])

      // The More (mock 09): Rename… turns the title into a field holding the name.
      await bar.getByRole('button', { name: 'More' }).tap()
      const more = page.getByRole('menu', { name: 'More' })
      await expect(more.getByRole('menuitem')).toHaveText([
        'Rename…',
        /^Language/,
        'Find in project',
        'Download a copy (.ktb)…',
        'Show deleted documents',
        'Command palette',
        'Studio help',
        'Move to trash',
      ])
      await more.getByRole('menuitem', { name: 'Rename…' }).tap()
      const field = bar.getByRole('textbox', { name: 'Project name' })
      await expect(field).toBeFocused()
      await expect(field).toHaveValue(CONTENT.en.title)
      await field.fill('The Cordoba episode')
      await field.press('Enter')
      await expect(bar.getByRole('heading', { level: 1, name: 'The Cordoba episode' })).toBeVisible()

      // Move to trash goes to the Library, which offers Undo.
      await bar.getByRole('button', { name: 'More' }).tap()
      await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Move to trash' }).tap()
      await expect(topBarOf(page).getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
      await expect(page.locator('.phone-project').filter({ hasText: 'The Cordoba episode' })).toHaveCount(0)
      await page.getByRole('button', { name: 'Undo' }).tap()
      await expect(page.locator('.phone-project').filter({ hasText: 'The Cordoba episode' })).toBeVisible()
    })

    test('the open document\'s row, held, lifts with its menu; Rename… names it in the row', async ({ page }) => {
      await openStudio(page)
      await projectNamed(page, CONTENT.en.title)
      await page.locator('.phone-project').filter({ hasText: CONTENT.en.title }).first().locator('.phone-item__main').tap()
      await longPress(page, currentDocumentRow(page))
      const menu = page.getByRole('menu', { name: 'Document' })
      await expect(menu).toBeVisible()
      await expect(menu.getByRole('menuitem').first()).toHaveText('Rename…')
      await expect(menu.getByRole('menuitem').last()).toHaveText(/^Delete "Script"$/)
      await menu.getByRole('menuitem', { name: 'Rename…' }).tap()
      const field = page.locator('.phone-project-screen').getByRole('textbox', { name: 'Document name' })
      await expect(field).toBeFocused()
      await field.fill('The Cordoba script')
      await field.press('Enter')
      await expect(currentDocumentRow(page).locator('.phone-item__line1')).toHaveText('The Cordoba script')
    })

    test('the Inspector is a nonmodal sheet at medium height, with a working grabber', async ({ page }) => {
      await openStudio(page)
      await projectNamed(page, CONTENT.en.title)
      await openProjectByTouch(page, CONTENT.en.title)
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
      await openProjectByTouch(page, CONTENT.en.title)
      const title = await documentTitle(page)
      const menu = await openDocumentMore(page)
      // The phone design's §6.9, a menu sheet (it is long), titled with the document's title.
      await expect(page.locator('.phone-sheet').filter({ has: menu })).toBeVisible()
      for (const row of ['Find and replace', 'Review writing', 'Properties', 'View options', 'Rename…', 'Version history', 'Export', 'Command palette', 'Studio help']) {
        await expect(menu.getByRole('menuitem', { name: row, exact: true })).toBeVisible()
      }
      // The desk-only families stay on the desk; Preferences is the Library's, Back up now has
      // no folder on a phone, and a draft is named in Version history (§1.6, Part 2 decision 13).
      for (const row of ['Show navigator', 'Default layout', 'Hide panels', 'Close', 'Preferences…', 'Back up now', 'Name current version…']) {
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

    test('nothing floats at the foot of the page, and Word count opens from More', async ({ page }) => {
      await openStudio(page)
      await projectNamed(page, CONTENT.en.title)
      await openProjectByTouch(page, CONTENT.en.title)
      // The counter is off until the writer turns it on (§6.14).
      await expect(page.locator('.phone-counter')).toHaveCount(0)
      await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Word count' }).tap()
      const sheet = page.locator('.phone-word-count')
      await expect(sheet).toBeVisible()
      await expect(sheet.getByText('Reading', { exact: true })).toBeVisible()
      await sheet.getByRole('button', { name: 'Close' }).tap()
      await expect(sheet).toBeHidden()
    })
  })
}

/** A project of a kind, in a language, named, from the Projects heading; it opens on its screen. */
async function madeProject(page: Page, kind: string, language: 'English' | 'Arabic', title: string): Promise<void> {
  await page.getByRole('button', { name: 'New project' }).tap()
  const sheet = page.locator('.phone-new-project[role="dialog"]')
  const option = (list: Locator, label: string) =>
    list.locator('label.phone-option').filter({ has: page.locator('.phone-item__line1', { hasText: new RegExp(`^${label}$`) }) })
  await option(sheet, kind).tap()
  await sheet.locator('button.phone-choice').tap()
  await option(sheet.getByRole('group', { name: 'Language' }), language).tap()
  await sheet.getByRole('button', { name: 'Create' }).tap()
  await expect(currentDocumentRow(page)).toBeVisible()
  const bar = topBarOf(page)
  await bar.getByRole('button', { name: 'More' }).tap()
  await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Rename…' }).tap()
  const field = bar.getByRole('textbox', { name: 'Project name' })
  await field.fill(title)
  await field.press('Enter')
  await expect(bar.getByRole('heading', { level: 1, name: title })).toBeVisible()
}

test.describe("the pictures, beside the design's mocks", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the project\'s screen, its More and its Add menu (mocks 08, 09, 10), the tutorial', async ({ page }, info) => {
    const dir = 'e2e-shots/p1b'
    mkdirSync(dir, { recursive: true })
    const shoot = async (name: string, shown: Locator) => {
      await expect(shown).toBeVisible()
      await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
      await page.screenshot({ path: `${dir}/${name}-${info.project.name}.png` })
    }
    await openStudio(page)
    await topBarOf(page).getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Open the YouTube video tutorial project' }).tap()
    await shoot('08-project-en', currentDocumentRow(page))
    await topBarOf(page).getByRole('button', { name: 'More' }).tap()
    await shoot('09-project-more-en', page.getByRole('menu', { name: 'More' }))
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Add', exact: true }).tap()
    await shoot('10-project-add-menu-en', page.getByRole('menu', { name: 'Add' }))
  })

  test('an Arabic video project, and a Campaign in each language (mocks 08-ar, 68)', async ({ page }, info) => {
    const dir = 'e2e-shots/p1b'
    mkdirSync(dir, { recursive: true })
    const shoot = async (name: string) => {
      await expect(currentDocumentRow(page)).toBeVisible()
      await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
      await page.screenshot({ path: `${dir}/${name}-${info.project.name}.png` })
    }
    await openStudio(page)
    await madeProject(page, 'YouTube video', 'Arabic', 'قهوة. kahve. koffie. coffee.')
    await shoot('08-project-ar')
    await openLibrary(page)
    await madeProject(page, 'Campaign', 'English', 'Wordtrail')
    await shoot('68-campaign-en')
    await openLibrary(page)
    await madeProject(page, 'Campaign', 'Arabic', 'وردتريل')
    await shoot('68-campaign-ar')
  })
})

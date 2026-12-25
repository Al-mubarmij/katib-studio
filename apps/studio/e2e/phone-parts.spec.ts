/**
 * THE PHONE'S PARTS, MEASURED ON SCREEN (ADR 0247 P0; the phone design's Part 0 and Part 3;
 * ADR 0246, the checks first). Each part is drawn on the parts page (`e2e/parts/`), in a screen
 * of its own, at both phone windows ADR 0247 names, in the iPhone and Pixel profiles, with
 * English and Arabic content under the English chrome, and measured against the design's own
 * numbers: a top bar of 48; rows of 48, 64 and 88; a pull-down 250 wide with rows of 48; a
 * sheet at its heights with its grabber; the create button 56 round, 16 from the edges; the
 * notice above it; the alert 270 wide. At 390×844 each screen is also kept as a picture beside
 * its mock (`e2e-shots/p0/`, not committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { LANGUAGES, PHONE_SIZES, boxOf, directionFor, expectNoSidewaysScroll, type ContentLanguage } from './phoneHelpers'

const GUTTER = 16

async function openScene(page: Page, scene: string, language: ContentLanguage, extra = ''): Promise<void> {
  await page.goto(`/parts/?scene=${scene}&lang=${language}${extra}`)
  await expect(page.locator('#root > *').first()).toBeVisible()
}

/** The value of a computed style. */
const styleOf = (locator: Locator, property: string) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property)

/** Where an element's words start: a line cut short with an ellipsis has room at its sides for the
 *  letters that reach past them, inside its box. */
const wordsStart = async (locator: Locator) => (await boxOf(locator)).x + Number.parseFloat(await styleOf(locator, 'padding-left'))

const near = (actual: number, expected: number, what: string, slack = 1) =>
  expect(Math.abs(actual - expected), `${what}: ${actual} against ${expected}`).toBeLessThanOrEqual(slack)

for (const size of PHONE_SIZES) {
  test.describe(`at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of LANGUAGES) {
      test(`${language}: the top bar is 48, Back the chevron alone, the primary act last (§3.1)`, async ({ page }) => {
        await openScene(page, 'list', language)
        const root = page.locator('.phone-bar').first()
        const rootBox = await boxOf(root)
        near(rootBox.height, 48, 'the root bar')
        near(rootBox.x, 0, 'the bar starts at the edge')
        near(rootBox.width, size.width, 'the bar runs the width')
        near(await wordsStart(root.locator('.phone-bar__title-line')), GUTTER, 'the root title')
        const more = root.getByRole('button', { name: 'More' })
        const moreBox = await boxOf(more)
        near(moreBox.width, 48, 'More is 48 wide')
        near(moreBox.height, 48, 'More is 48 tall')
        near(moreBox.x + moreBox.width, size.width - 4, 'More ends 4 from the edge')

        await openScene(page, 'groups', language)
        const bar = page.locator('.phone-bar').first()
        near((await boxOf(bar)).height, 48, 'the pushed bar')
        const back = bar.getByRole('button', { name: 'Back to Library' })
        const backBox = await boxOf(back)
        near(backBox.x, 0, 'Back at the leading corner')
        near(backBox.width, 48, 'Back is 48 wide')
        expect(await back.textContent(), 'no word on Back').toBe('')
        const title = bar.locator('.phone-bar__title-line')
        near(await wordsStart(title), 52, 'the title 4px after Back')
        // The words keep their own direction inside a line that keeps the bar's: an Arabic
        // title still starts 4px after Back (mock 46), never at the icons' side.
        const words = title.locator('bdi')
        expect(await words.evaluate((element) => getComputedStyle(element).direction)).toBe(directionFor(language))
        near((await boxOf(words)).x, 52, 'the title’s words at the leading side', 2)
        const acts = bar.locator('.phone-bar__acts button')
        await expect(acts).toHaveCount(2)
        await expect(acts.nth(0)).toHaveAccessibleName('More')
        await expect(acts.nth(1)).toHaveText('Hand off')
        const primaryBox = await boxOf(acts.nth(1))
        near(primaryBox.height, 48, 'the primary act is 48 tall')
        near(primaryBox.x + primaryBox.width, size.width - 4, 'the primary act ends 4 from the edge')
        expect(await styleOf(acts.nth(1), 'font-weight')).toBe('600')

        // A state on the second line shares the 48px.
        await openScene(page, 'groups', language, '&state=View only')
        const withState = page.locator('.phone-bar').first()
        near((await boxOf(withState)).height, 48, 'the bar with a state')
        await expect(withState.locator('.phone-bar__state')).toHaveText('View only')
        near(Number.parseFloat(await styleOf(withState.locator('.phone-bar__state'), 'font-size')), 13, 'the state is 13')
        await expectNoSidewaysScroll(page, 'a pushed screen')
      })

      test(`${language}: rows are 48, 64 and 88; plain edge to edge, grouped in cards (Part 0, §3.4)`, async ({ page }) => {
        await openScene(page, 'list', language)
        const rows = page.locator('.phone-items--plain > .phone-item')
        for (let i = 0; i < 3; i++) near((await boxOf(rows.nth(i))).height, 64, `project row ${i}`)
        near((await boxOf(rows.nth(3))).height, 48, 'the Trash row')
        const first = rows.nth(0)
        near((await boxOf(first)).x, 0, 'a plain row starts at the edge')
        near((await boxOf(first)).width, size.width, 'a plain row runs the width')
        const line1 = first.locator('.phone-item__line1')
        near(await wordsStart(line1), GUTTER, 'line 1 starts 16 in')
        near(Number.parseFloat(await styleOf(line1, 'font-size')), 17, 'line 1 is 17')
        near(Number.parseFloat(await styleOf(first.locator('.phone-item__line2'), 'font-size')), 15, 'line 2 is 15')
        expect(await line1.evaluate((element) => getComputedStyle(element).direction)).toBe(directionFor(language))
        // The row's ⋯ is 48 square at the row's end.
        const dots = first.locator('.phone-more--row')
        const dotsBox = await boxOf(dots)
        near(dotsBox.width, 48, "the row's ⋯")
        near(dotsBox.x + dotsBox.width, size.width - 4, "the row's ⋯ at the end", 4)

        await openScene(page, 'groups', language)
        const heading = page.locator('.phone-group__heading').first()
        near((await boxOf(heading)).height, 32, 'a group heading is 32 tall')
        near(Number.parseFloat(await styleOf(heading, 'font-size')), 13, 'a heading is 13')
        expect(await styleOf(heading, 'text-transform')).toBe('uppercase')
        const card = page.locator('.phone-items--grouped').first()
        const cardBox = await boxOf(card)
        near(cardBox.x, GUTTER, 'a card is 16 in')
        near(cardBox.width, size.width - 2 * GUTTER, 'a card is the width less 32')
        near(Number.parseFloat(await styleOf(card, 'border-top-left-radius')), 10, 'a card is radius 10')
        const typed = page.locator('.phone-group__heading').nth(1)
        expect(await styleOf(typed, 'text-transform')).toBe(language === 'ar' ? 'none' : 'uppercase')
        // The current row: read as current, the accent bar at its leading edge.
        const current = page.locator('.phone-item.is-current')
        await expect(current.locator('[aria-current="true"]')).toHaveCount(1)
        near((await boxOf(current)).height, 48, 'a one-line row')
        // A dimmed row gives its reason as line 2 (64).
        const dimmed = page.locator('.phone-item.is-disabled')
        near((await boxOf(dimmed)).height, 64, 'a dimmed row with its reason')
        await expect(dimmed.locator('.phone-item__line2')).toHaveText('This kind of project has no hand-off yet.')
        // A card with no heading stands 24 under the one before; its footer 8 under it.
        const third = page.locator('.phone-group').nth(2)
        const secondCardBottom = (await boxOf(page.locator('.phone-items--grouped').nth(1))).y + (await boxOf(page.locator('.phone-items--grouped').nth(1))).height
        near((await boxOf(third.locator('.phone-items--grouped'))).y - secondCardBottom, 24, 'a headingless card 24 under')
        const footer = third.locator('.phone-group__footer')
        const thirdCard = await boxOf(third.locator('.phone-items--grouped'))
        near((await boxOf(footer)).y - (thirdCard.y + thirdCard.height), 8, 'a footer 8 under its card')
        await expectNoSidewaysScroll(page, 'a screen of groups')
      })

      test(`${language}: a More pull-down is 250 wide with rows of 48 under its button; a row's menu lifts its row (§3.3)`, async ({ page }) => {
        await openScene(page, 'list', language)
        const more = page.locator('.phone-bar').getByRole('button', { name: 'More' })
        await more.tap()
        const menu = page.getByRole('menu', { name: 'More' })
        await expect(menu).toBeVisible()
        const menuBox = await boxOf(menu)
        const moreBox = await boxOf(more)
        near(menuBox.width, 250, 'the pull-down is 250 wide')
        near(menuBox.y, moreBox.y + moreBox.height + 4, 'it hangs 4 under its button')
        near(menuBox.x + menuBox.width, size.width - 8, 'its trailing edge 8 in')
        near(Number.parseFloat(await styleOf(menu, 'border-top-left-radius')), 14, 'radius 14')
        const items = menu.getByRole('menuitem')
        await expect(items).toHaveText(['Sign in…', 'Preferences…', 'Open the tutorial project', 'Command palette', 'About Katib Studio', 'Studio help'])
        for (let i = 0; i < 6; i++) near((await boxOf(items.nth(i))).height, 48, `menu row ${i}`)
        near(Number.parseFloat(await styleOf(items.first(), 'font-size')), 17, 'a menu row is 17')
        near((await boxOf(menu.locator('.ed-menu-sep').first())).height, 8, 'groups parted by an 8px band')
        await expectNoSidewaysScroll(page, 'the pull-down')
        await more.tap()
        await expect(menu).toBeHidden()

        // A row's ⋯: the screen dimmed, the row lifted where it stood, the menu 8 under it.
        const row = page.locator('.phone-items--plain > .phone-item').first()
        const rowBox = await boxOf(row)
        await row.locator('.phone-more--row').tap()
        const rowMenu = page.getByRole('menu')
        await expect(rowMenu).toBeVisible()
        await expect(page.locator('.phone-menu-dim')).toBeVisible()
        const lifted = page.locator('.phone-lifted')
        const liftedBox = await boxOf(lifted)
        near(liftedBox.y, rowBox.y, 'the lifted row stands where it stood')
        near(liftedBox.x, rowBox.x + 8, 'inset 8 from its leading side')
        near(liftedBox.width, rowBox.width - 16, 'inset 8 each side')
        const rowMenuBox = await boxOf(rowMenu)
        near(rowMenuBox.y, rowBox.y + rowBox.height + 8, 'the menu 8 under the row')
        near(rowMenuBox.x + rowMenuBox.width, rowBox.x + rowBox.width - 8, "the menu's end under the row's", 1)
        await expect(rowMenu.getByRole('menuitem').last()).toHaveClass(/ed-menu-item--destructive/)
        await page.keyboard.press('Escape')
        await expect(page.locator('.phone-menu-dim')).toHaveCount(0)
      })

      test(`${language}: a group of one choice shows the choice, and opens in place with its way back (§1.6, §3.3)`, async ({ page }) => {
        await openScene(page, 'groups', language)
        await page.locator('.phone-bar').getByRole('button', { name: 'More' }).tap()
        const menu = page.getByRole('menu', { name: 'More' })
        const language_ = menu.getByRole('menuitem', { name: /^Language/ })
        const chosen = language === 'ar' ? 'Arabic' : 'English'
        await expect(language_).toHaveAccessibleName(`Language, ${chosen}`)
        await expect(language_.locator('.phone-menu__value')).toHaveText(chosen)
        await language_.tap()
        const group = page.getByRole('menu', { name: 'Language' })
        await expect(group.getByRole('menuitem', { name: 'Back to More' })).toBeVisible()
        const ticked = group.getByRole('menuitemcheckbox', { name: chosen })
        await expect(ticked).toHaveAttribute('aria-checked', 'true')
        // The tick trails the row.
        const tick = await boxOf(ticked.locator('.phone-menu__check'))
        const label = await boxOf(ticked.locator('.ed-menu-label'))
        expect(tick.x).toBeGreaterThan(label.x)
        await expect(menu.getByRole('menuitem', { name: 'Move to trash' })).toHaveCount(0)
      })

      test(`${language}: the search band is 52 with a 36 field; a tap shows Cancel, and Cancel clears it and lowers the keyboard (§3.7)`, async ({ page }) => {
        await openScene(page, 'list', language)
        const band = page.getByRole('search')
        const field = band.getByRole('searchbox', { name: 'Search all your writing' })
        near((await boxOf(band)).height, 52, 'the band is 52')
        near((await boxOf(page.locator('.phone-search__field'))).height, 36, 'the field is 36')
        near((await boxOf(page.locator('.phone-search__field'))).x, GUTTER, 'the field 16 in')
        await expect(field).toHaveAttribute('enterkeyhint', 'search')
        await expect(band.getByRole('button', { name: 'Cancel' })).toHaveCount(0)
        await field.tap()
        await field.fill(language === 'ar' ? 'قرطبة' : 'Cordoba')
        expect(await field.evaluate((element) => getComputedStyle(element).direction)).toBe(directionFor(language))
        const cancel = band.getByRole('button', { name: 'Cancel' })
        await expect(cancel).toBeVisible()
        expect((await boxOf(cancel)).height).toBeGreaterThanOrEqual(44)
        await cancel.tap()
        await expect(field).toHaveValue('')
        await expect(field).not.toBeFocused()
        await expect(cancel).toHaveCount(0)
      })

      test(`${language}: the create button is 56 round, 16 from the edges, and its menu is a sheet titled New (§3.6)`, async ({ page }) => {
        await openScene(page, 'list', language)
        const create = page.getByRole('button', { name: 'New project' })
        const box = await boxOf(create)
        near(box.width, 56, 'the create button is 56 wide')
        near(box.height, 56, 'the create button is 56 tall')
        near(box.x + box.width, size.width - GUTTER, '16 from the trailing edge')
        near(box.y + box.height, size.height - GUTTER, '16 from the foot')
        expect(await styleOf(create, 'border-top-left-radius')).toMatch(/px$/)
        near(box.width / 2, Math.min(box.width / 2, Number.parseFloat(await styleOf(create, 'border-top-left-radius'))), 'round')
        // The list keeps 88px of room so the last row scrolls clear of it.
        near((await boxOf(page.locator('.phone-create-room'))).height, 88, 'the room at the foot')
        await create.tap()
        const sheet = page.locator('.phone-sheet')
        await expect(sheet).toBeVisible()
        await expect(sheet.locator('.phone-sheet__title')).toHaveText('New')
        await expect(page.getByRole('menu', { name: 'New' }).getByRole('menuitem')).toHaveText([
          'New project…',
          'Add a Project Copy (.ktb)…',
          'Import older writing (.txt, .md, .docx)…',
        ])
        await expect(sheet.getByRole('button', { name: 'Close menu' })).toBeVisible()
        // As tall as its rows: the bar, three rows, a band, and the sheet's own padding.
        expect((await boxOf(sheet)).height).toBeLessThan(size.height * 0.5)
      })

      test(`${language}: a panel opens at medium, its grabber cycles to large; its bar holds a segmented control and the close glyph (§3.2, §3.5)`, async ({ page }) => {
        await openScene(page, 'panel', language)
        const sheet = page.locator('.phone-sheet')
        near((await boxOf(sheet)).height, size.height * 0.5, 'medium is half the window', 2)
        const grabber = page.getByRole('button', { name: 'Drag handle' })
        const grabberBox = await boxOf(grabber)
        near(grabberBox.width, 44, 'the grabber target')
        near(grabberBox.x + grabberBox.width / 2, size.width / 2, 'the grabber is centred')
        const head = sheet.locator('.phone-sheet__head')
        const headBox = await boxOf(head)
        near(headBox.height, 48, 'the sheet bar is 48')
        near(headBox.y - (await boxOf(sheet)).y, 8, 'the sheet bar 8 from the top')
        const close = sheet.getByRole('button', { name: 'Hide properties' })
        const closeBox = await boxOf(close)
        near(closeBox.width, 48, 'the close target')
        near((await boxOf(close.locator('.phone-sheet__close-disc'))).width, 30, 'the close disc')
        near(closeBox.x + closeBox.width, size.width - 4, 'the close glyph trailing')
        const segmented = sheet.getByRole('tablist', { name: 'Properties' })
        near((await boxOf(segmented)).height, 36, 'the segmented control is 36')
        await expect(segmented.getByRole('tab', { name: 'Inspector' })).toHaveAttribute('aria-selected', 'true')
        await segmented.getByRole('tab', { name: 'Craft' }).tap()
        await expect(segmented.getByRole('tab', { name: 'Craft' })).toHaveAttribute('aria-selected', 'true')
        await grabber.tap()
        near((await boxOf(sheet)).height, size.height - 12, 'large is the window less 12', 2)
        await grabber.tap()
        near((await boxOf(sheet)).height, size.height * 0.5, 'and back to medium', 2)
        // The page above stays live: the sheet is not modal.
        await expect(sheet).not.toHaveAttribute('aria-modal', 'true')
        await close.tap()
        await expect(sheet).toHaveCount(0)
      })

      test(`${language}: a long More is a menu sheet titled with its object; a group opens as a page inside it (§3.3, §6.9)`, async ({ page }) => {
        await openScene(page, 'panel', language)
        await page.getByRole('button', { name: 'Hide properties' }).tap()
        await page.locator('.phone-bar').getByRole('button', { name: 'More' }).tap()
        const sheet = page.locator('.phone-menu-sheet')
        await expect(sheet).toBeVisible()
        const title = language === 'ar' ? 'النص' : 'The word for coffee'
        await expect(sheet.locator('.phone-sheet__title')).toHaveText(title)
        const menu = sheet.getByRole('menu')
        for (const item of await menu.locator('[role="menuitem"]:not(.phone-menu__item--reasoned)').all()) near((await boxOf(item)).height, 48, 'a menu sheet row')
        const dimmed = menu.getByRole('menuitem', { name: 'Use this one in the hand-off' })
        near((await boxOf(dimmed)).height, 64, 'a dimmed row with its reason')
        await menu.getByRole('menuitem', { name: 'View options' }).tap()
        await expect(sheet.locator('.phone-sheet__title')).toHaveText('View options')
        await sheet.getByRole('menuitem', { name: /^Text size/ }).tap()
        await expect(sheet.locator('.phone-sheet__title')).toHaveText('Text size')
        await sheet.getByRole('button', { name: 'Back to View options' }).tap()
        await expect(sheet.locator('.phone-sheet__title')).toHaveText('View options')
        await sheet.getByRole('button', { name: `Back to ${title}` }).tap()
        await expect(sheet.locator('.phone-sheet__title')).toHaveText(title)
        await sheet.getByRole('button', { name: 'Close menu' }).tap()
        await expect(sheet).toHaveCount(0)
      })

      test(`${language}: a window is full height with Cancel leading and its act trailing, dimmed until it can run (§3.2)`, async ({ page }) => {
        await openScene(page, 'window', language)
        const sheet = page.getByRole('dialog', { name: 'New project' })
        const box = await boxOf(sheet)
        near(box.y, 12, 'the window stands 12 under the top')
        near(box.y + box.height, size.height, 'to the foot')
        await expect(page.locator('.phone-sheet__scrim--dim')).toBeVisible()
        await expect(sheet.getByRole('button', { name: 'Drag handle' })).toHaveCount(0)
        const cancel = sheet.getByRole('button', { name: 'Cancel' })
        near((await boxOf(cancel)).x, GUTTER, 'Cancel 16 in')
        const create = sheet.getByRole('button', { name: 'Create' })
        await expect(create).toHaveAttribute('aria-disabled', 'true')
        const kinds = sheet.locator('.phone-item--3')
        near((await boxOf(kinds.first())).height, 88, 'a kind with two lines of description')
        await kinds.first().locator('.phone-item__main').tap()
        await expect(create).not.toHaveAttribute('aria-disabled', 'true')
        await expect(kinds.first().locator('.phone-item__check')).not.toHaveClass(/is-off/)
      })

      test(`${language}: a field, a choice, a switch, a stepper, an option list and the docked toolbar (Part 0, §3.5, §3.8)`, async ({ page }) => {
        await openScene(page, 'form', language)
        const note = page.getByRole('textbox', { name: 'Note' })
        near((await boxOf(note.locator('..'))).height, 48, 'a one-line field is 48')
        const label = page.locator('.phone-field__label', { hasText: 'Note' })
        expect((await boxOf(label)).y).toBeLessThan((await boxOf(note)).y)
        near(Number.parseFloat(await styleOf(label, 'font-size')), 15, 'the label is 15')
        near(Number.parseFloat(await styleOf(note, 'font-size')), 17, 'the text is 17')
        // The long description wraps and the field grows with it.
        const what = page.getByRole('textbox', { name: 'What we see' })
        const whatBox = await boxOf(what.locator('..'))
        const lines = Math.round((whatBox.height - 26) / 22)
        expect(lines, 'the description takes two lines or more').toBeGreaterThanOrEqual(2)
        near(whatBox.height, lines * 22 + 26, 'a growing field: 22 a line, 12 above and below, its edge')
        near((await boxOf(what)).x - whatBox.x, 1, 'the text box inside the edge')
        near(Number.parseFloat(await styleOf(what, 'padding-inline-start')), 15, 'the text 16 in from the edge')
        expect(await what.getAttribute('dir')).toBe('auto')
        // Its help shows only while it has focus.
        await expect(page.getByText('What the camera shows.')).toHaveCount(0)
        await what.focus()
        await expect(page.getByText('What the camera shows.')).toBeVisible()
        await note.focus()
        await expect(page.getByText('What the camera shows.')).toHaveCount(0)
        // A choice whose answer fits trails it; one that does not puts it under (64).
        const role = page.locator('.phone-choice').first()
        near((await boxOf(role)).height, 48, 'a short choice is one line')
        const long = page.locator('.phone-choice', { hasText: 'What this copy must do' })
        near((await boxOf(long)).height, 64, 'a long choice takes two lines')
        // The switch is 51×31, a checkbox read as a switch.
        const toggle = page.getByRole('switch', { name: 'Only show named versions' })
        const track = await boxOf(page.locator('.phone-switch').first())
        near(track.width, 51, 'the switch is 51 wide')
        near(track.height, 31, 'the switch is 31 tall')
        await page.locator('.phone-item', { hasText: 'Only show named versions' }).locator('.phone-item__main').tap()
        await expect(toggle).toBeChecked()
        // The stepper's halves are 44×32, named in words, the value beside them.
        const shorter = page.getByRole('button', { name: 'Shorter' })
        const half = await boxOf(shorter)
        near(half.width, 44, 'a stepper half is 44 wide')
        near(half.height, 32, 'a stepper half is 32 tall')
        await page.getByRole('button', { name: 'Longer' }).tap()
        await expect(page.locator('.phone-stepper__value')).toHaveText('6 seconds')
        // The docked toolbar: 56 at the foot, its dimmed end doing nothing.
        const docked = page.getByRole('group', { name: 'Shots' })
        const dockedBox = await boxOf(docked)
        near(dockedBox.height, 56, 'the docked toolbar is 56')
        near(dockedBox.y + dockedBox.height, size.height, 'at the foot')
        await expect(docked.getByRole('button', { name: 'Previous shot' })).toHaveAttribute('aria-disabled', 'true')
        // The choice pushes its option list: rows of 48, 64 with a line of help, 88 with two.
        await role.tap()
        const options = page.locator('.phone-options .phone-item')
        await expect(options).toHaveCount(3)
        near((await boxOf(options.nth(0))).height, 64, 'an option with one line of help')
        near((await boxOf(options.nth(1))).height, 48, 'an option with no help')
        near((await boxOf(options.nth(2))).height, 88, 'an option with two lines of help')
        await expect(page.getByRole('radio', { name: /^Hook/ })).toBeChecked()
        await page.locator('.phone-option', { hasText: 'Setup' }).tap()
        await expect(page.locator('.phone-choice').first()).toContainText('Setup')
        await expectNoSidewaysScroll(page, 'a record')
      })

      test(`${language}: the alert is 270 wide and centred; its buttons are 44 and Cancel answers Escape (§3.11)`, async ({ page }) => {
        await openScene(page, 'alert', language)
        const alert = page.getByRole('alertdialog', { name: 'Permanently delete project' })
        const box = await boxOf(alert)
        near(box.width, 270, 'the alert is 270 wide')
        near(box.x + box.width / 2, size.width / 2, 'centred across')
        near(box.y + box.height / 2, size.height / 2, 'centred down', 2)
        near(Number.parseFloat(await styleOf(alert, 'border-top-left-radius')), 14, 'radius 14')
        for (const button of await alert.getByRole('button').all()) {
          near((await boxOf(button)).height, 44, 'a button is 44')
          const cut = await button.evaluate((element) => {
            const label = element.querySelector('.phone-alert__label')!
            return label.scrollWidth > label.clientWidth + 0.5
          })
          expect(cut, 'no label is cut').toBe(false)
        }
        await expect(alert.getByRole('button', { name: 'Cancel' })).toBeFocused()
        await expect(alert.getByRole('button', { name: 'Permanently delete' })).toHaveClass(/phone-alert__button--destructive/)
        await page.keyboard.press('Escape')
        await expect(alert).toHaveCount(0)
      })

      test(`${language}: a notice sits above the create button, 16 in, 48 tall, one action, no Dismiss while it passes (§3.11)`, async ({ page }) => {
        await openScene(page, 'notice', language)
        const toast = page.locator('.toast')
        // Measured once its rise has ended.
        await toast.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
        const box = await boxOf(toast)
        near(box.x, GUTTER, 'the notice is 16 in')
        near(box.width, size.width - 2 * GUTTER, 'the width less 32')
        expect(box.height === 48 || box.height === 64, `48, or 64 with two lines: ${box.height}`).toBe(true)
        near(box.y + box.height, size.height - (16 + 56 + 16), 'above the create button')
        near(Number.parseFloat(await styleOf(toast, 'border-top-left-radius')), 10, 'radius 10')
        await expect(toast.getByRole('button', { name: 'Undo' })).toBeVisible()
        await expect(toast.getByRole('button', { name: 'Dismiss' })).toBeHidden()
        near(Number.parseFloat(await styleOf(toast.locator('.toast__text'), 'font-size')), 15, 'the text is 15')

        await openScene(page, 'notice-error', language)
        await expect(page.locator('.toast').getByRole('button', { name: 'Dismiss' })).toBeVisible()
        await expect(page.locator('.toast').getByRole('button', { name: 'Try again' })).toBeVisible()
      })
    }
  })
}

test.describe('pictures beside the mocks, at 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  const SHOTS = [
    ['list', ''],
    ['groups', ''],
    ['form', ''],
    ['window', '&chosen=video'],
    ['panel', ''],
    ['alert', ''],
    ['notice', ''],
  ] as const
  for (const language of LANGUAGES) {
    test(`${language}: every part`, async ({ page }, info) => {
      const dir = 'e2e-shots/p0'
      mkdirSync(dir, { recursive: true })
      const engine = info.project.name
      // A picture is taken once what it shows is in place and still.
      const shoot = async (name: string, shown?: Locator) => {
        if (shown) await expect(shown).toBeVisible()
        await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
        await page.screenshot({ path: `${dir}/${name}-${language}-${engine}.png` })
      }
      for (const [scene, extra] of SHOTS) {
        await openScene(page, scene, language, extra)
        await shoot(scene)
      }
      await openScene(page, 'list', language)
      await page.locator('.phone-bar').getByRole('button', { name: 'More' }).tap()
      await shoot('library-more', page.getByRole('menu'))
      await page.keyboard.press('Escape')
      await page.locator('.phone-more--row').first().tap()
      await shoot('row-menu', page.getByRole('menu'))
      await page.keyboard.press('Escape')
      await page.getByRole('button', { name: 'New project' }).tap()
      await shoot('new-menu', page.getByRole('menu'))
      await openScene(page, 'panel', language)
      await page.getByRole('button', { name: 'Hide properties' }).tap()
      await page.locator('.phone-bar').getByRole('button', { name: 'More' }).tap()
      await shoot('document-more', page.locator('.phone-menu-sheet').getByRole('menu'))
      await page.locator('.phone-menu-sheet').getByRole('menuitem', { name: 'View options' }).tap()
      await shoot('view-options', page.locator('.phone-menu-sheet').getByRole('menu', { name: 'View options' }))
      await openScene(page, 'groups', language)
      await page.locator('.phone-bar').getByRole('button', { name: 'More' }).tap()
      await shoot('project-more', page.getByRole('menu'))
    })
  }
})
